import azure.functions as func

from functions.catalog import bp as catalog_bp
from functions.orders import bp as orders_bp

# Public shop API (all routes start with /api):
#   GET  /api/catalog          categories + colours + products (used by the shop)
#   GET  /api/categories
#   GET  /api/products         ?category=<slug>
#   GET  /api/products/{slug}
#   POST /api/orders           cash-on-delivery order from the checkout
#   GET  /api/orders/{id}      order confirmation
app = func.FunctionApp()
app.register_functions(catalog_bp)
app.register_functions(orders_bp)
