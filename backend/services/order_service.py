"""Orders: validation, stock check and saving to the database in one transaction."""
import re
import uuid

from shared.config import MAX_ORDER_LINES, MAX_QTY_PER_LINE, shipping_for
from shared.db import get_connection, rows_as_dicts


class ValidationError(Exception):
    def __init__(self, fields: dict):
        super().__init__("invalid order")
        self.fields = fields  # {"email": "email", "phone": "required", ...}


class StockError(Exception):
    def __init__(self, items: list):
        super().__init__("not enough stock")
        self.items = items  # [{"slug", "colorKey", "size", "requested", "available"}]


CUSTOMER_FIELDS = {
    # field: (required, max length)
    "fullName": (True, 150),
    "email": (True, 200),
    "phone": (True, 40),
    "address": (True, 200),
    "city": (True, 100),
    "postalCode": (True, 10),
    "note": (False, 500),
}
EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")
PHONE_RE = re.compile(r"^[+\d\s()/-]+$")


def _validate(payload) -> tuple[dict, list]:
    if not isinstance(payload, dict):
        raise ValidationError({"body": "invalid"})

    raw = payload.get("customer") if isinstance(payload.get("customer"), dict) else {}
    customer, errors = {}, {}
    for field, (required, max_len) in CUSTOMER_FIELDS.items():
        value = raw.get(field, "")
        value = value.strip() if isinstance(value, str) else ""
        if required and not value:
            errors[field] = "required"
        elif len(value) > max_len:
            errors[field] = "tooLong"
        customer[field] = value

    if "email" not in errors and not EMAIL_RE.match(customer["email"]):
        errors["email"] = "email"
    if "phone" not in errors and (
        not PHONE_RE.match(customer["phone"]) or len(re.sub(r"\D", "", customer["phone"])) < 8
    ):
        errors["phone"] = "phone"
    if "postalCode" not in errors and not re.fullmatch(r"\d{5}", customer["postalCode"]):
        errors["postalCode"] = "postalCode"
    if payload.get("paymentMethod", "cod") != "cod":
        errors["paymentMethod"] = "invalid"

    # Only slug / colour / size / quantity are taken from the browser — prices come from the database.
    items = payload.get("items")
    merged: dict[tuple, int] = {}
    if not isinstance(items, list) or not items or len(items) > MAX_ORDER_LINES:
        errors["items"] = "invalid"
    else:
        for item in items:
            if not isinstance(item, dict):
                errors["items"] = "invalid"
                break
            key = (item.get("slug"), item.get("colorKey"), item.get("size"))
            qty = item.get("qty")
            if not all(isinstance(k, str) and k for k in key) or not isinstance(qty, int) or isinstance(qty, bool):
                errors["items"] = "invalid"
                break
            merged[key] = merged.get(key, 0) + qty
        if "items" not in errors and any(q < 1 or q > MAX_QTY_PER_LINE for q in merged.values()):
            errors["items"] = "quantity"

    if errors:
        raise ValidationError(errors)
    lines = [{"slug": k[0], "colorKey": k[1], "size": k[2], "qty": q} for k, q in merged.items()]
    return customer, lines


def create_order(payload) -> dict:
    customer, lines = _validate(payload)

    conn = get_connection(autocommit=False)
    try:
        cur = conn.cursor()
        resolved, problems = [], []

        for line in lines:
            # UPDLOCK keeps two simultaneous orders from selling the same last piece.
            cur.execute(
                "SELECT v.id AS variant_id, v.stock, p.slug, p.price_rsd, p.name_sr, p.name_en, "
                "       c.color_key, c.name_sr AS color_sr, c.name_en AS color_en, "
                "       (SELECT TOP 1 i.url FROM dbo.product_images i "
                "        WHERE i.product_color_id = pc.id ORDER BY i.sort_order, i.id) AS image_url "
                "FROM dbo.product_variants v WITH (UPDLOCK, ROWLOCK) "
                "JOIN dbo.product_colors pc ON pc.id = v.product_color_id "
                "JOIN dbo.products p ON p.id = pc.product_id "
                "JOIN dbo.colors c ON c.id = pc.color_id "
                "WHERE p.slug = ? AND c.color_key = ? AND v.size = ? AND p.is_active = 1",
                (line["slug"], line["colorKey"], line["size"]),
            )
            found = rows_as_dicts(cur)
            row = found[0] if found else None
            available = row["stock"] if row else 0
            if available < line["qty"]:
                problems.append({**{k: line[k] for k in ("slug", "colorKey", "size")},
                                 "requested": line["qty"], "available": available})
                continue
            resolved.append((line, row))

        if problems:
            conn.rollback()
            raise StockError(problems)

        for line, row in resolved:
            cur.execute(
                "UPDATE dbo.product_variants SET stock = stock - ? WHERE id = ?",
                (line["qty"], row["variant_id"]),
            )

        subtotal = sum(row["price_rsd"] * line["qty"] for line, row in resolved)
        shipping = shipping_for(subtotal)
        total = subtotal + shipping

        cur.execute(
            "INSERT INTO dbo.orders (customer_name, email, phone, address, city, postal_code, note, "
            "                        payment_method, subtotal_rsd, shipping_rsd, total_rsd) "
            "OUTPUT INSERTED.id, INSERTED.public_id "
            "VALUES (?, ?, ?, ?, ?, ?, ?, N'cod', ?, ?, ?)",
            (customer["fullName"], customer["email"], customer["phone"], customer["address"],
             customer["city"], customer["postalCode"], customer["note"], subtotal, shipping, total),
        )
        order_id, public_id = cur.fetchone()

        for line, row in resolved:
            cur.execute(
                "INSERT INTO dbo.order_items (order_id, variant_id, product_slug, product_name_sr, product_name_en, "
                "                             color_key, color_name_sr, color_name_en, size, unit_price_rsd, "
                "                             quantity, image_url) "
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                (order_id, row["variant_id"], row["slug"], row["name_sr"], row["name_en"], row["color_key"],
                 row["color_sr"], row["color_en"], line["size"], row["price_rsd"], line["qty"], row["image_url"]),
            )

        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()

    return get_order(str(public_id))


def get_order(public_id: str) -> dict | None:
    """Looks an order up by its public id (a GUID, so order links cannot be guessed)."""
    try:
        uuid.UUID(public_id)
    except (ValueError, TypeError):
        return None

    conn = get_connection()
    try:
        cur = conn.cursor()
        cur.execute(
            "SELECT id, public_id, customer_name, email, phone, address, city, postal_code, note, "
            "       payment_method, subtotal_rsd, shipping_rsd, total_rsd, status, created_at "
            "FROM dbo.orders WHERE public_id = ?",
            (public_id,),
        )
        found = rows_as_dicts(cur)
        if not found:
            return None
        o = found[0]

        cur.execute(
            "SELECT product_slug, product_name_sr, product_name_en, color_key, color_name_sr, color_name_en, "
            "       size, unit_price_rsd, quantity, image_url "
            "FROM dbo.order_items WHERE order_id = ? ORDER BY id",
            (o["id"],),
        )
        items = [
            {
                "slug": r["product_slug"],
                "colorKey": r["color_key"],
                "size": r["size"],
                "qty": r["quantity"],
                "unitPrice": r["unit_price_rsd"],
                "name_sr": r["product_name_sr"],
                "name_en": r["product_name_en"],
                "color_sr": r["color_name_sr"],
                "color_en": r["color_name_en"],
                "image": r["image_url"],
            }
            for r in rows_as_dicts(cur)
        ]
    finally:
        conn.close()

    return {
        "id": str(o["public_id"]).lower(),
        "number": f"BR-{o['id']:06d}",
        "status": o["status"],
        "createdAt": o["created_at"].isoformat() + "Z",
        "customer": {
            "fullName": o["customer_name"],
            "email": o["email"],
            "phone": o["phone"],
            "address": o["address"],
            "city": o["city"],
            "postalCode": o["postal_code"],
            "note": o["note"],
        },
        "paymentMethod": o["payment_method"],
        "items": items,
        "subtotal": o["subtotal_rsd"],
        "shipping": o["shipping_rsd"],
        "total": o["total_rsd"],
    }
