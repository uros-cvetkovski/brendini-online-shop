"""Product photos in Azure Blob Storage (locally: Azurite in Docker).

The connection string comes from the AZURE_STORAGE_CONNECTIONSTRING setting
(local.settings.json locally, Function App -> Environment variables on Azure).
Photos go to the container `product-images`, which allows anonymous read of blobs,
so the shop shows them straight from the blob URL that is saved in dbo.product_images.url.
"""
import os
from urllib.parse import unquote

from azure.core.exceptions import ResourceNotFoundError
from azure.storage.blob import BlobServiceClient, ContainerClient, ContentSettings

CONTAINER = os.environ.get("BLOB_CONTAINER", "product-images")


def get_container() -> ContainerClient:
    conn_str = os.environ.get("AZURE_STORAGE_CONNECTIONSTRING")
    if not conn_str:
        raise RuntimeError("AZURE_STORAGE_CONNECTIONSTRING is not set (local.settings.json / App settings).")
    return BlobServiceClient.from_connection_string(conn_str).get_container_client(CONTAINER)


def upload_image(name: str, data: bytes, content_type: str) -> str:
    """Uploads a photo and returns its public URL."""
    blob = get_container().upload_blob(
        name,
        data,
        overwrite=True,
        content_settings=ContentSettings(content_type=content_type, cache_control="public, max-age=31536000"),
    )
    return blob.url


def delete_image(url: str) -> None:
    """Deletes the blob behind a URL. URLs outside our container (e.g. old /images/... paths) are skipped."""
    container = get_container()
    prefix = container.url.rstrip("/") + "/"
    if not url or not url.startswith(prefix):
        return
    try:
        container.delete_blob(unquote(url[len(prefix):]), delete_snapshots="include")
    except ResourceNotFoundError:
        pass
