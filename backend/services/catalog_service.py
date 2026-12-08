"""Reads the catalogue from the database in the shape the frontend uses.

Product -> colours -> images + sizes (variants with stock). Only active products
(is_active = 1) that have at least one colour are returned.
"""
from shared.db import get_connection, rows_as_dicts


def _category(row: dict) -> dict:
    return {
        "id": row["id"],
        "slug": row["slug"],
        "group": row["group_key"],
        "sizeType": row["size_type"],
        "garment": row["garment"],
        "name_sr": row["name_sr"],
        "name_en": row["name_en"],
    }


def get_catalog(category_slug: str | None = None, product_slug: str | None = None) -> dict:
    conn = get_connection()
    try:
        cur = conn.cursor()

        cur.execute(
            "SELECT id, slug, group_key, size_type, garment, name_sr, name_en "
            "FROM dbo.categories ORDER BY sort_order, id"
        )
        categories = [_category(r) for r in rows_as_dicts(cur)]
        category_by_id = {c["id"]: c for c in categories}

        cur.execute("SELECT color_key, name_sr, name_en, hex FROM dbo.colors ORDER BY sort_order, id")
        colors = [
            {"key": r["color_key"], "name_sr": r["name_sr"], "name_en": r["name_en"], "hex": r["hex"]}
            for r in rows_as_dicts(cur)
        ]

        sql = (
            "SELECT p.id, p.slug, p.category_id, p.name_sr, p.name_en, p.description_sr, p.description_en, "
            "       p.price_rsd, p.is_featured, p.is_new "
            "FROM dbo.products p JOIN dbo.categories c ON c.id = p.category_id "
            "WHERE p.is_active = 1"
        )
        params: list = []
        if category_slug:
            sql += " AND c.slug = ?"
            params.append(category_slug)
        if product_slug:
            sql += " AND p.slug = ?"
            params.append(product_slug)
        sql += " ORDER BY p.sort_order, p.id"
        cur.execute(sql, params)
        product_rows = rows_as_dicts(cur)

        products = {}
        for r in product_rows:
            category = category_by_id[r["category_id"]]
            products[r["id"]] = {
                "id": r["id"],
                "slug": r["slug"],
                "categorySlug": category["slug"],
                "sizeType": category["sizeType"],
                "name_sr": r["name_sr"],
                "name_en": r["name_en"],
                "description_sr": r["description_sr"],
                "description_en": r["description_en"],
                "price_rsd": r["price_rsd"],
                "featured": bool(r["is_featured"]),
                "isNew": bool(r["is_new"]),
                "colors": [],
            }

        if products:
            # Colours, images and sizes of the active products (three simple queries instead of one per product).
            cur.execute(
                "SELECT pc.id, pc.product_id, c.color_key, c.name_sr, c.name_en, c.hex "
                "FROM dbo.product_colors pc "
                "JOIN dbo.colors c ON c.id = pc.color_id "
                "JOIN dbo.products p ON p.id = pc.product_id "
                "WHERE p.is_active = 1 "
                "ORDER BY pc.product_id, pc.sort_order, pc.id"
            )
            colors_by_id = {}
            for r in rows_as_dicts(cur):
                product = products.get(r["product_id"])
                if not product:
                    continue
                color = {
                    "id": r["id"],
                    "key": r["color_key"],
                    "name_sr": r["name_sr"],
                    "name_en": r["name_en"],
                    "hex": r["hex"],
                    "images": [],
                    "variants": [],
                }
                product["colors"].append(color)
                colors_by_id[r["id"]] = color

            cur.execute(
                "SELECT product_color_id, url FROM dbo.product_images ORDER BY product_color_id, sort_order, id"
            )
            for r in rows_as_dicts(cur):
                color = colors_by_id.get(r["product_color_id"])
                if color:
                    color["images"].append(r["url"])

            cur.execute(
                "SELECT id, product_color_id, size, stock FROM dbo.product_variants "
                "ORDER BY product_color_id, sort_order, id"
            )
            for r in rows_as_dicts(cur):
                color = colors_by_id.get(r["product_color_id"])
                if color:
                    color["variants"].append({"id": r["id"], "size": r["size"], "stock": r["stock"]})

        return {
            "categories": categories,
            "colors": colors,
            # a product without colours cannot be shown or bought
            "products": [p for p in products.values() if p["colors"]],
        }
    finally:
        conn.close()


def get_product(slug: str) -> dict | None:
    products = get_catalog(product_slug=slug)["products"]
    return products[0] if products else None
