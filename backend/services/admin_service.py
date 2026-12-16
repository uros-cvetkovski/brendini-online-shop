"""Admin panel: products, product colours, sizes/stock, photos (Blob Storage) and orders.

Every change is written straight to Azure SQL, so the shop shows it on the next page load.
"""
import re
import uuid

from shared import blob
from shared.config import IMAGE_TYPES, MAX_IMAGE_BYTES, ORDER_STATUSES, SIZES_BY_TYPE
from shared.db import get_connection, rows_as_dicts
from shared.errors import NotFoundError, ValidationError

SLUG_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
ALL_SIZES = [s for sizes in SIZES_BY_TYPE.values() for s in sizes]


def _size_order(size: str) -> int:
    return ALL_SIZES.index(size) if size in ALL_SIZES else len(ALL_SIZES)


# --------------------------------------------------------------------------- lists for the forms

def get_meta() -> dict:
    """Categories and the colour palette for the admin forms, plus the sizes per size type."""
    conn = get_connection()
    try:
        cur = conn.cursor()
        cur.execute(
            "SELECT id, slug, name_sr, name_en, size_type FROM dbo.categories ORDER BY sort_order, id"
        )
        categories = [
            {"id": r["id"], "slug": r["slug"], "name_sr": r["name_sr"], "name_en": r["name_en"],
             "sizeType": r["size_type"]}
            for r in rows_as_dicts(cur)
        ]
        cur.execute("SELECT id, color_key, name_sr, name_en, hex FROM dbo.colors ORDER BY sort_order, id")
        colors = [
            {"id": r["id"], "key": r["color_key"], "name_sr": r["name_sr"], "name_en": r["name_en"], "hex": r["hex"]}
            for r in rows_as_dicts(cur)
        ]
    finally:
        conn.close()
    return {"categories": categories, "colors": colors, "sizes": SIZES_BY_TYPE, "statuses": ORDER_STATUSES}


# --------------------------------------------------------------------------- products

def _load_products(cur, product_id: int | None = None) -> list[dict]:
    """All products (also hidden ones and ones without colours) with colours, photos and stock."""
    where, params = ("WHERE p.id = ?", [product_id]) if product_id else ("", [])
    cur.execute(
        "SELECT p.id, p.slug, p.category_id, c.slug AS category_slug, c.size_type, p.name_sr, p.name_en, "
        "       p.description_sr, p.description_en, p.price_rsd, p.is_active, p.is_featured, p.is_new "
        "FROM dbo.products p JOIN dbo.categories c ON c.id = p.category_id "
        f"{where} ORDER BY c.sort_order, p.sort_order, p.id",
        params,
    )
    products = {}
    for r in rows_as_dicts(cur):
        products[r["id"]] = {
            "id": r["id"],
            "slug": r["slug"],
            "categoryId": r["category_id"],
            "categorySlug": r["category_slug"],
            "sizeType": r["size_type"],
            "name_sr": r["name_sr"],
            "name_en": r["name_en"],
            "description_sr": r["description_sr"],
            "description_en": r["description_en"],
            "price_rsd": r["price_rsd"],
            "active": bool(r["is_active"]),
            "featured": bool(r["is_featured"]),
            "isNew": bool(r["is_new"]),
            "colors": [],
        }
    if not products:
        return []

    cur.execute(
        "SELECT pc.id, pc.product_id, c.id AS color_id, c.color_key, c.name_sr, c.name_en, c.hex "
        "FROM dbo.product_colors pc JOIN dbo.colors c ON c.id = pc.color_id "
        f"{where.replace('p.id', 'pc.product_id')} ORDER BY pc.product_id, pc.sort_order, pc.id",
        params,
    )
    colors = {}
    for r in rows_as_dicts(cur):
        color = {
            "id": r["id"],  # product_colors.id
            "colorId": r["color_id"],
            "key": r["color_key"],
            "name_sr": r["name_sr"],
            "name_en": r["name_en"],
            "hex": r["hex"],
            "images": [],
            "variants": [],
        }
        products[r["product_id"]]["colors"].append(color)
        colors[r["id"]] = color

    if colors:
        cur.execute("SELECT id, product_color_id, url FROM dbo.product_images ORDER BY sort_order, id")
        for r in rows_as_dicts(cur):
            if r["product_color_id"] in colors:
                colors[r["product_color_id"]]["images"].append({"id": r["id"], "url": r["url"]})
        cur.execute("SELECT id, product_color_id, size, stock FROM dbo.product_variants ORDER BY sort_order, id")
        for r in rows_as_dicts(cur):
            if r["product_color_id"] in colors:
                colors[r["product_color_id"]]["variants"].append(
                    {"id": r["id"], "size": r["size"], "stock": r["stock"]}
                )
    return list(products.values())


def list_products() -> list[dict]:
    conn = get_connection()
    try:
        return _load_products(conn.cursor())
    finally:
        conn.close()


def get_product(product_id: int) -> dict:
    conn = get_connection()
    try:
        found = _load_products(conn.cursor(), product_id)
    finally:
        conn.close()
    if not found:
        raise NotFoundError()
    return found[0]


PRODUCT_TEXT_FIELDS = {
    # field: (required, max length)
    "name_sr": (True, 150),
    "name_en": (True, 150),
    "description_sr": (False, 1000),
    "description_en": (False, 1000),
}
PRODUCT_FLAGS = {"active": "is_active", "featured": "is_featured", "isNew": "is_new"}


def _validate_product(data, cur, product_id: int | None) -> dict:
    """Checks the product form. On update (product_id given) only the fields that were sent are checked."""
    if not isinstance(data, dict):
        raise ValidationError({"body": "invalid"})
    creating = product_id is None
    values, errors = {}, {}

    for field, (required, max_len) in PRODUCT_TEXT_FIELDS.items():
        if field not in data and not creating:
            continue
        value = data.get(field, "")
        value = value.strip() if isinstance(value, str) else ""
        if required and not value:
            errors[field] = "required"
        elif len(value) > max_len:
            errors[field] = "tooLong"
        values[field] = value

    if "slug" in data or creating:
        slug = data.get("slug", "")
        slug = slug.strip() if isinstance(slug, str) else ""
        if not slug or len(slug) > 80 or not SLUG_RE.match(slug):
            errors["slug"] = "slug"  # lower-case letters, digits and single dashes
        else:
            cur.execute("SELECT id FROM dbo.products WHERE slug = ? AND id <> ?", (slug, product_id or 0))
            if cur.fetchone():
                errors["slug"] = "taken"
        values["slug"] = slug

    if "price_rsd" in data or creating:
        price = data.get("price_rsd")
        if not isinstance(price, int) or isinstance(price, bool) or not 1 <= price <= 10_000_000:
            errors["price_rsd"] = "price"
        values["price_rsd"] = price

    if "categoryId" in data or creating:
        category_id = data.get("categoryId")
        valid = isinstance(category_id, int) and not isinstance(category_id, bool)
        if valid:
            cur.execute("SELECT id FROM dbo.categories WHERE id = ?", (category_id,))
            valid = cur.fetchone() is not None
        if not valid:
            errors["categoryId"] = "required"
        values["category_id"] = category_id

    for field, column in PRODUCT_FLAGS.items():
        if field in data:
            if not isinstance(data[field], bool):
                errors[field] = "invalid"
            values[column] = int(bool(data[field]))
        elif creating:
            values[column] = 1 if field == "active" else 0

    if errors:
        raise ValidationError(errors)
    return values


def create_product(data) -> dict:
    conn = get_connection()
    try:
        cur = conn.cursor()
        values = _validate_product(data, cur, None)
        columns = list(values)
        cur.execute(
            f"INSERT INTO dbo.products ({', '.join(columns)}) OUTPUT INSERTED.id "
            f"VALUES ({', '.join('?' for _ in columns)})",
            [values[c] for c in columns],
        )
        product_id = cur.fetchone()[0]
    finally:
        conn.close()
    return get_product(product_id)


def update_product(product_id: int, data) -> dict:
    conn = get_connection()
    try:
        cur = conn.cursor()
        cur.execute("SELECT id FROM dbo.products WHERE id = ?", (product_id,))
        if not cur.fetchone():
            raise NotFoundError()
        values = _validate_product(data, cur, product_id)
        if values:
            # Column names come from the fixed lists above, never from the request.
            assignments = ", ".join(f"{c} = ?" for c in values)
            cur.execute(f"UPDATE dbo.products SET {assignments} WHERE id = ?", [*values.values(), product_id])
    finally:
        conn.close()
    return get_product(product_id)


def _image_urls(cur, where: str, param: int) -> list[str]:
    """URLs of photos that can be deleted from Blob Storage together with their rows.

    A photo that an order points to (order_items.image_url) stays in storage, so old orders keep their picture.
    """
    cur.execute(
        "SELECT i.url FROM dbo.product_images i "
        "JOIN dbo.product_colors pc ON pc.id = i.product_color_id "
        f"{where} AND NOT EXISTS (SELECT 1 FROM dbo.order_items oi WHERE oi.image_url = i.url)",
        (param,),
    )
    return [r[0] for r in cur.fetchall()]


def delete_product(product_id: int) -> None:
    """Deletes the product with its colours, sizes and photos (old orders keep their copy of the data)."""
    conn = get_connection()
    try:
        cur = conn.cursor()
        urls = _image_urls(cur, "WHERE pc.product_id = ?", product_id)
        cur.execute("DELETE FROM dbo.products WHERE id = ?", (product_id,))  # colours/images/sizes cascade
        if cur.rowcount == 0:
            raise NotFoundError()
    finally:
        conn.close()
    for url in urls:
        blob.delete_image(url)


# --------------------------------------------------------------------------- colours and sizes

def add_color(product_id: int, data) -> dict:
    """Adds a colour from the palette to a product, with all sizes of its category at stock 0."""
    color_id = data.get("colorId") if isinstance(data, dict) else None
    if not isinstance(color_id, int) or isinstance(color_id, bool):
        raise ValidationError({"colorId": "required"})

    conn = get_connection(autocommit=False)
    try:
        cur = conn.cursor()
        cur.execute(
            "SELECT c.size_type FROM dbo.products p JOIN dbo.categories c ON c.id = p.category_id WHERE p.id = ?",
            (product_id,),
        )
        row = cur.fetchone()
        if not row:
            raise NotFoundError()
        size_type = row[0]
        cur.execute("SELECT id FROM dbo.colors WHERE id = ?", (color_id,))
        if not cur.fetchone():
            raise ValidationError({"colorId": "required"})
        cur.execute("SELECT id FROM dbo.product_colors WHERE product_id = ? AND color_id = ?", (product_id, color_id))
        if cur.fetchone():
            raise ValidationError({"colorId": "taken"})

        cur.execute(
            "INSERT INTO dbo.product_colors (product_id, color_id, sort_order) OUTPUT INSERTED.id "
            "SELECT ?, ?, ISNULL(MAX(sort_order), 0) + 1 FROM dbo.product_colors WHERE product_id = ?",
            (product_id, color_id, product_id),
        )
        product_color_id = cur.fetchone()[0]
        for size in SIZES_BY_TYPE.get(size_type, []):
            cur.execute(
                "INSERT INTO dbo.product_variants (product_color_id, size, stock, sort_order) VALUES (?, ?, 0, ?)",
                (product_color_id, size, _size_order(size)),
            )
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()
    return get_product(product_id)


def _product_of_color(cur, product_color_id: int) -> int:
    cur.execute("SELECT product_id FROM dbo.product_colors WHERE id = ?", (product_color_id,))
    row = cur.fetchone()
    if not row:
        raise NotFoundError()
    return row[0]


def remove_color(product_color_id: int) -> dict:
    conn = get_connection()
    try:
        cur = conn.cursor()
        product_id = _product_of_color(cur, product_color_id)
        urls = _image_urls(cur, "WHERE pc.id = ?", product_color_id)
        cur.execute("DELETE FROM dbo.product_colors WHERE id = ?", (product_color_id,))
    finally:
        conn.close()
    for url in urls:
        blob.delete_image(url)
    return get_product(product_id)


def set_variants(product_color_id: int, data) -> dict:
    """Saves the sizes and stock of one product colour: [{"size": "M", "stock": 4}, ...].

    Sizes that are not in the list are removed; new sizes are added.
    """
    variants = data.get("variants") if isinstance(data, dict) else None
    if not isinstance(variants, list) or len(variants) > len(ALL_SIZES):
        raise ValidationError({"variants": "invalid"})
    wanted = {}
    for v in variants:
        size = v.get("size") if isinstance(v, dict) else None
        stock = v.get("stock") if isinstance(v, dict) else None
        if size not in ALL_SIZES or not isinstance(stock, int) or isinstance(stock, bool) or not 0 <= stock <= 100_000:
            raise ValidationError({"variants": "invalid"})
        wanted[size] = stock

    conn = get_connection(autocommit=False)
    try:
        cur = conn.cursor()
        product_id = _product_of_color(cur, product_color_id)
        cur.execute("SELECT id, size FROM dbo.product_variants WHERE product_color_id = ?", (product_color_id,))
        existing = {r[1]: r[0] for r in cur.fetchall()}
        for size, variant_id in existing.items():
            if size not in wanted:
                cur.execute("DELETE FROM dbo.product_variants WHERE id = ?", (variant_id,))
        for size, stock in wanted.items():
            if size in existing:
                cur.execute("UPDATE dbo.product_variants SET stock = ? WHERE id = ?", (stock, existing[size]))
            else:
                cur.execute(
                    "INSERT INTO dbo.product_variants (product_color_id, size, stock, sort_order) VALUES (?, ?, ?, ?)",
                    (product_color_id, size, stock, _size_order(size)),
                )
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()
    return get_product(product_id)


# --------------------------------------------------------------------------- photos (Blob Storage)

def _looks_like(content_type: str, data: bytes) -> bool:
    """Checks the first bytes of the file, so a renamed non-image is rejected."""
    if content_type == "image/jpeg":
        return data[:3] == b"\xff\xd8\xff"
    if content_type == "image/png":
        return data[:8] == b"\x89PNG\r\n\x1a\n"
    if content_type == "image/webp":
        return data[:4] == b"RIFF" and data[8:12] == b"WEBP"
    return False


def add_image(product_color_id: int, data: bytes, content_type: str) -> dict:
    """Uploads a photo of a product colour to Blob Storage and saves its URL in dbo.product_images."""
    content_type = (content_type or "").split(";")[0].strip().lower()
    if content_type not in IMAGE_TYPES:
        raise ValidationError({"image": "type"})
    if not data or len(data) > MAX_IMAGE_BYTES:
        raise ValidationError({"image": "size"})
    if not _looks_like(content_type, data):
        raise ValidationError({"image": "type"})

    conn = get_connection()
    try:
        cur = conn.cursor()
        cur.execute(
            "SELECT p.id, p.slug, c.color_key FROM dbo.product_colors pc "
            "JOIN dbo.products p ON p.id = pc.product_id JOIN dbo.colors c ON c.id = pc.color_id "
            "WHERE pc.id = ?",
            (product_color_id,),
        )
        row = cur.fetchone()
        if not row:
            raise NotFoundError()
        product_id, slug, color_key = row

        # e.g. products/oxford-shirt/navy-3f2a91c4.webp — a new name each time, so browsers never show an old copy
        name = f"products/{slug}/{color_key}-{uuid.uuid4().hex[:8]}.{IMAGE_TYPES[content_type]}"
        url = blob.upload_image(name, data, content_type)
        try:
            cur.execute(
                "INSERT INTO dbo.product_images (product_color_id, url, sort_order) "
                "SELECT ?, ?, ISNULL(MAX(sort_order), 0) + 1 FROM dbo.product_images WHERE product_color_id = ?",
                (product_color_id, url, product_color_id),
            )
        except Exception:
            blob.delete_image(url)  # do not leave a file nobody points to
            raise
    finally:
        conn.close()
    return get_product(product_id)


def _image_row(cur, image_id: int) -> tuple:
    cur.execute(
        "SELECT i.url, i.product_color_id, pc.product_id FROM dbo.product_images i "
        "JOIN dbo.product_colors pc ON pc.id = i.product_color_id WHERE i.id = ?",
        (image_id,),
    )
    row = cur.fetchone()
    if not row:
        raise NotFoundError()
    return row


def delete_image(image_id: int) -> dict:
    conn = get_connection()
    try:
        cur = conn.cursor()
        _, _, product_id = _image_row(cur, image_id)
        urls = _image_urls(cur, "WHERE i.id = ?", image_id)
        cur.execute("DELETE FROM dbo.product_images WHERE id = ?", (image_id,))
    finally:
        conn.close()
    for url in urls:
        blob.delete_image(url)
    return get_product(product_id)


def make_image_first(image_id: int) -> dict:
    """The first photo of a colour is the one shown in the shop list."""
    conn = get_connection()
    try:
        cur = conn.cursor()
        _, product_color_id, product_id = _image_row(cur, image_id)
        cur.execute(
            "UPDATE dbo.product_images SET sort_order = "
            "(SELECT ISNULL(MIN(sort_order), 0) - 1 FROM dbo.product_images WHERE product_color_id = ?) "
            "WHERE id = ?",
            (product_color_id, image_id),
        )
    finally:
        conn.close()
    return get_product(product_id)


# --------------------------------------------------------------------------- orders

def list_orders(status: str | None = None) -> list[dict]:
    if status and status not in ORDER_STATUSES:
        raise ValidationError({"status": "invalid"})
    sql = (
        "SELECT o.id, o.public_id, o.customer_name, o.city, o.total_rsd, o.status, o.created_at, "
        "       (SELECT SUM(quantity) FROM dbo.order_items i WHERE i.order_id = o.id) AS pieces "
        "FROM dbo.orders o"
    )
    params = []
    if status:
        sql += " WHERE o.status = ?"
        params.append(status)
    sql += " ORDER BY o.id DESC"

    conn = get_connection()
    try:
        cur = conn.cursor()
        cur.execute(sql, params)
        rows = rows_as_dicts(cur)
    finally:
        conn.close()
    return [
        {
            "id": r["id"],
            "publicId": str(r["public_id"]).lower(),
            "number": f"BR-{r['id']:06d}",
            "customer": r["customer_name"],
            "city": r["city"],
            "total": r["total_rsd"],
            "pieces": r["pieces"] or 0,
            "status": r["status"],
            "createdAt": r["created_at"].isoformat() + "Z",
        }
        for r in rows
    ]


def set_order_status(order_id: int, data) -> dict:
    """Changes the status. Cancelling puts the pieces back in stock; a cancelled order stays cancelled."""
    status = data.get("status") if isinstance(data, dict) else None
    if status not in ORDER_STATUSES:
        raise ValidationError({"status": "invalid"})

    conn = get_connection(autocommit=False)
    try:
        cur = conn.cursor()
        cur.execute("SELECT status FROM dbo.orders WITH (UPDLOCK) WHERE id = ?", (order_id,))
        row = cur.fetchone()
        if not row:
            raise NotFoundError()
        current = row[0]
        if current == "cancelled" and status != "cancelled":
            raise ValidationError({"status": "cancelled"})
        if status == "cancelled" and current != "cancelled":
            # variant_id can be NULL/stale if the product was deleted meanwhile — then nothing is returned.
            cur.execute(
                "UPDATE v SET stock = v.stock + i.quantity "
                "FROM dbo.product_variants v JOIN dbo.order_items i ON i.variant_id = v.id "
                "WHERE i.order_id = ?",
                (order_id,),
            )
        cur.execute("UPDATE dbo.orders SET status = ? WHERE id = ?", (status, order_id))
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()
    return {"id": order_id, "status": status}
