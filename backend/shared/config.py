# Shop rules — the same values as frontend/src/config/brand.js.
# The server always recalculates prices and shipping itself; it never trusts totals from the browser.
SHIPPING_RSD = 450
FREE_SHIPPING_FROM_RSD = 10000

MAX_ORDER_LINES = 50
MAX_QTY_PER_LINE = 20


def shipping_for(subtotal: int) -> int:
    if subtotal == 0 or subtotal >= FREE_SHIPPING_FROM_RSD:
        return 0
    return SHIPPING_RSD
