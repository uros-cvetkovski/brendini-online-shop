import logging
import azure.functions as func

from services.order_service import StockError, ValidationError, create_order, get_order
from shared.http import error_response, json_response

bp = func.Blueprint()


@bp.function_name("CreateOrder")
@bp.route(route="orders", methods=["POST"], auth_level=func.AuthLevel.ANONYMOUS)
def create(req: func.HttpRequest) -> func.HttpResponse:
    """Cash-on-delivery order from the checkout. Saves the order and lowers the stock."""
    try:
        payload = req.get_json()
    except ValueError:
        return error_response("invalidJson", 400)

    try:
        order = create_order(payload)
    except ValidationError as e:
        return error_response("validation", 400, fields=e.fields)
    except StockError as e:
        return error_response("stock", 409, items=e.items)
    except Exception:
        logging.exception("POST /orders failed")
        return error_response("server", 500)

    logging.info("Order %s created, total %s RSD", order["number"], order["total"])
    return json_response(order, 201)


@bp.function_name("GetOrder")
@bp.route(route="orders/{id}", methods=["GET"], auth_level=func.AuthLevel.ANONYMOUS)
def read(req: func.HttpRequest) -> func.HttpResponse:
    order_id = req.route_params.get("id")
    try:
        order = get_order(order_id)
    except Exception:
        logging.exception("GET /orders/%s failed", order_id)
        return error_response("server", 500)
    if not order:
        return error_response("notFound", 404)
    return json_response(order)
