import json
import azure.functions as func


def json_response(data, status: int = 200) -> func.HttpResponse:
    return func.HttpResponse(
        body=json.dumps(data, ensure_ascii=False, default=str),
        status_code=status,
        mimetype="application/json",
        charset="utf-8",
    )


def error_response(code: str, status: int, **extra) -> func.HttpResponse:
    """Errors always look like {"error": "<code>", ...}; the frontend shows a translated message."""
    return json_response({"error": code, **extra}, status)
