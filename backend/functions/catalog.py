import logging
import azure.functions as func

from services.catalog_service import get_catalog, get_product
from shared.http import error_response, json_response

bp = func.Blueprint()


@bp.function_name("GetCatalog")
@bp.route(route="catalog", methods=["GET"], auth_level=func.AuthLevel.ANONYMOUS)
def catalog(req: func.HttpRequest) -> func.HttpResponse:
    """Everything the shop needs in one call: categories, colours and products."""
    try:
        return json_response(get_catalog())
    except Exception:
        logging.exception("GET /catalog failed")
        return error_response("server", 500)


@bp.function_name("GetCategories")
@bp.route(route="categories", methods=["GET"], auth_level=func.AuthLevel.ANONYMOUS)
def categories(req: func.HttpRequest) -> func.HttpResponse:
    try:
        return json_response(get_catalog()["categories"])
    except Exception:
        logging.exception("GET /categories failed")
        return error_response("server", 500)


@bp.function_name("GetProducts")
@bp.route(route="products", methods=["GET"], auth_level=func.AuthLevel.ANONYMOUS)
def products(req: func.HttpRequest) -> func.HttpResponse:
    """GET /api/products  or  /api/products?category=t-shirts"""
    try:
        return json_response(get_catalog(category_slug=req.params.get("category"))["products"])
    except Exception:
        logging.exception("GET /products failed")
        return error_response("server", 500)


@bp.function_name("GetProduct")
@bp.route(route="products/{slug}", methods=["GET"], auth_level=func.AuthLevel.ANONYMOUS)
def product(req: func.HttpRequest) -> func.HttpResponse:
    slug = req.route_params.get("slug")
    try:
        found = get_product(slug)
    except Exception:
        logging.exception("GET /products/%s failed", slug)
        return error_response("server", 500)
    if not found:
        return error_response("notFound", 404)
    return json_response(found)
