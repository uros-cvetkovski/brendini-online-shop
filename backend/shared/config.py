# Shop rules — the same values as frontend/src/config/brand.js.
# The server always recalculates prices and shipping itself; it never trusts totals from the browser.
SHIPPING_RSD = 450
FREE_SHIPPING_FROM_RSD = 10000

MAX_ORDER_LINES = 50
MAX_QTY_PER_LINE = 20

# Sizes offered per category size type (categories.size_type). A new product colour gets all of them
# with stock 0; the admin then sets the stock or removes sizes the product does not come in.
SIZES_BY_TYPE = {
    "tops": ["S", "M", "L", "XL", "XXL"],
    "bottoms": ["30", "31", "32", "33", "34", "36", "38"],
    "belts": ["85", "90", "95", "100", "105"],
}

# Product photos uploaded from the admin panel (stored in Azure Blob Storage).
MAX_IMAGE_BYTES = 5 * 1024 * 1024
IMAGE_TYPES = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp"}

ORDER_STATUSES = ["new", "confirmed", "shipped", "delivered", "cancelled"]


def shipping_for(subtotal: int) -> int:
    if subtotal == 0 or subtotal >= FREE_SHIPPING_FROM_RSD:
        return 0
    return SHIPPING_RSD
