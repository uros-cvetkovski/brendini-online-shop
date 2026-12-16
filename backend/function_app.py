import azure.functions as func

from functions.admin import bp as admin_bp
from functions.catalog import bp as catalog_bp
from functions.orders import bp as orders_bp

# Public shop API (all routes start with /api):
#   GET  /api/catalog          categories + colours + products (used by the shop)
#   GET  /api/categories
#   GET  /api/products         ?category=<slug>
#   GET  /api/products/{slug}
#   POST /api/orders           cash-on-delivery order from the checkout
#   GET  /api/orders/{id}      order confirmation
#
# Admin API (/api/manage/..., protected — see functions/admin.py):
#   products, product colours, sizes/stock, photos in Blob Storage, order status
app = func.FunctionApp()
app.register_functions(catalog_bp)
app.register_functions(orders_bp)
app.register_functions(admin_bp)
