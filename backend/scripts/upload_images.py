"""One-time move of the product photos from the site (frontend/public/images/products) to Blob Storage.

For every row in dbo.product_images whose url still starts with /images/products/ it uploads the file
to the `product-images` container as products/<slug>/<colour>.webp and writes the blob URL back to the
database. Running it again skips the photos that are already moved.

    cd backend
    source .venv/bin/activate
    python scripts/upload_images.py

The connection strings are read from local.settings.json (AZURE_SQL_CONNECTIONSTRING and
AZURE_STORAGE_CONNECTIONSTRING), the same as `func start` uses.
"""
import json
import mimetypes
import os
import sys
from pathlib import Path

BACKEND = Path(__file__).resolve().parent.parent
PUBLIC = BACKEND.parent / "frontend" / "public"
sys.path.insert(0, str(BACKEND))


def load_settings() -> None:
    settings = BACKEND / "local.settings.json"
    if settings.exists():
        for key, value in json.loads(settings.read_text()).get("Values", {}).items():
            os.environ.setdefault(key, value)


def main() -> None:
    load_settings()
    from azure.core.exceptions import ResourceExistsError
    from shared import blob
    from shared.db import get_connection

    container = blob.get_container()
    try:
        container.create_container(public_access="blob")  # on Azure it is usually created in the portal
        print(f"Created container {blob.CONTAINER}")
    except ResourceExistsError:
        pass

    conn = get_connection()
    try:
        cur = conn.cursor()
        cur.execute(
            "SELECT i.id, i.url, p.slug, c.color_key FROM dbo.product_images i "
            "JOIN dbo.product_colors pc ON pc.id = i.product_color_id "
            "JOIN dbo.products p ON p.id = pc.product_id JOIN dbo.colors c ON c.id = pc.color_id "
            "WHERE i.url LIKE '/images/products/%' ORDER BY i.id"
        )
        rows = cur.fetchall()
        if not rows:
            print("Nothing to move — all photos are already in Blob Storage.")
            return

        moved = 0
        for image_id, url, slug, color_key in rows:
            path = PUBLIC / url.lstrip("/")
            if not path.exists():
                print(f"  skipped (file missing): {url}")
                continue
            content_type = mimetypes.guess_type(path.name)[0] or "image/webp"
            name = f"products/{slug}/{color_key}{path.suffix}"
            new_url = blob.upload_image(name, path.read_bytes(), content_type)
            cur.execute("UPDATE dbo.product_images SET url = ? WHERE id = ?", (new_url, image_id))
            moved += 1
            print(f"  {url}  ->  {new_url}")
        print(f"Moved {moved} of {len(rows)} photos.")
    finally:
        conn.close()


if __name__ == "__main__":
    main()
