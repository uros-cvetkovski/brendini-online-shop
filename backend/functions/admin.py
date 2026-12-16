"""Admin API used by the admin panel (/admin on the site). All routes start with /api/manage/.

(Azure Functions reserves routes that start with "admin" for its own host API, hence "manage".)
Every request must pass shared.auth.admin_error — for now the X-Admin-Key header, later Auth0.
"""
import logging
from functools import wraps

import azure.functions as func

from services import admin_service as svc
from shared.auth import admin_error
from shared.errors import NotFoundError, ValidationError
from shared.http import error_response, json_response

bp = func.Blueprint()
ANON = func.AuthLevel.ANONYMOUS  # protection is our own check (admin key / JWT), not a function key


def admin_endpoint(handler):
    """Checks the admin, then turns service errors into HTTP answers (400 / 404 / 500)."""

    @wraps(handler)
    def wrapper(req: func.HttpRequest) -> func.HttpResponse:
        denied = admin_error(req)
        if denied:
            return denied
        try:
            return handler(req)
        except ValidationError as e:
            return error_response("validation", 400, fields=e.fields)
        except NotFoundError:
            return error_response("notFound", 404)
        except Exception:
            logging.exception("%s %s failed", req.method, req.url)
            return error_response("server", 500)

    return wrapper


def _json(req: func.HttpRequest):
    try:
        return req.get_json()
    except ValueError:
        raise ValidationError({"body": "invalidJson"})


def _id(req: func.HttpRequest) -> int:
    return int(req.route_params["id"])


@bp.function_name("ManageCheck")
@bp.route(route="manage/check", methods=["GET"], auth_level=ANON)
@admin_endpoint
def check(req: func.HttpRequest) -> func.HttpResponse:
    """Used by the admin login: 200 if the key is right, 401 otherwise."""
    return json_response({"ok": True})


@bp.function_name("ManageMeta")
@bp.route(route="manage/meta", methods=["GET"], auth_level=ANON)
@admin_endpoint
def meta(req: func.HttpRequest) -> func.HttpResponse:
    return json_response(svc.get_meta())


@bp.function_name("ManageProducts")
@bp.route(route="manage/products", methods=["GET", "POST"], auth_level=ANON)
@admin_endpoint
def products(req: func.HttpRequest) -> func.HttpResponse:
    if req.method == "POST":
        return json_response(svc.create_product(_json(req)), 201)
    return json_response(svc.list_products())


@bp.function_name("ManageProduct")
@bp.route(route="manage/products/{id:int}", methods=["GET", "PUT", "DELETE"], auth_level=ANON)
@admin_endpoint
def product(req: func.HttpRequest) -> func.HttpResponse:
    if req.method == "PUT":
        return json_response(svc.update_product(_id(req), _json(req)))
    if req.method == "DELETE":
        svc.delete_product(_id(req))
        return func.HttpResponse(status_code=204)
    return json_response(svc.get_product(_id(req)))


@bp.function_name("ManageAddColor")
@bp.route(route="manage/products/{id:int}/colors", methods=["POST"], auth_level=ANON)
@admin_endpoint
def add_color(req: func.HttpRequest) -> func.HttpResponse:
    """Body: {"colorId": 3}"""
    return json_response(svc.add_color(_id(req), _json(req)), 201)


@bp.function_name("ManageProductColor")
@bp.route(route="manage/product-colors/{id:int}", methods=["DELETE"], auth_level=ANON)
@admin_endpoint
def remove_color(req: func.HttpRequest) -> func.HttpResponse:
    return json_response(svc.remove_color(_id(req)))


@bp.function_name("ManageVariants")
@bp.route(route="manage/product-colors/{id:int}/variants", methods=["PUT"], auth_level=ANON)
@admin_endpoint
def variants(req: func.HttpRequest) -> func.HttpResponse:
    """Body: {"variants": [{"size": "M", "stock": 4}, ...]}"""
    return json_response(svc.set_variants(_id(req), _json(req)))


@bp.function_name("ManageUploadImage")
@bp.route(route="manage/product-colors/{id:int}/images", methods=["POST"], auth_level=ANON)
@admin_endpoint
def upload_image(req: func.HttpRequest) -> func.HttpResponse:
    """Body: the image file itself (Content-Type image/jpeg, image/png or image/webp)."""
    return json_response(svc.add_image(_id(req), req.get_body(), req.headers.get("content-type", "")), 201)


@bp.function_name("ManageImage")
@bp.route(route="manage/images/{id:int}", methods=["DELETE"], auth_level=ANON)
@admin_endpoint
def delete_image(req: func.HttpRequest) -> func.HttpResponse:
    return json_response(svc.delete_image(_id(req)))


@bp.function_name("ManageImageFirst")
@bp.route(route="manage/images/{id:int}/first", methods=["POST"], auth_level=ANON)
@admin_endpoint
def image_first(req: func.HttpRequest) -> func.HttpResponse:
    return json_response(svc.make_image_first(_id(req)))


@bp.function_name("ManageOrders")
@bp.route(route="manage/orders", methods=["GET"], auth_level=ANON)
@admin_endpoint
def orders(req: func.HttpRequest) -> func.HttpResponse:
    """?status=new — details of one order come from the public GET /api/orders/{publicId}."""
    return json_response(svc.list_orders(req.params.get("status") or None))


@bp.function_name("ManageOrderStatus")
@bp.route(route="manage/orders/{id:int}", methods=["PUT"], auth_level=ANON)
@admin_endpoint
def order_status(req: func.HttpRequest) -> func.HttpResponse:
    """Body: {"status": "shipped"}"""
    return json_response(svc.set_order_status(_id(req), _json(req)))
