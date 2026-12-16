class ValidationError(Exception):
    """Invalid input. `fields` maps a field name to an error code, e.g. {"email": "email"} -> HTTP 400."""

    def __init__(self, fields: dict):
        super().__init__("invalid input")
        self.fields = fields


class NotFoundError(Exception):
    """The requested row does not exist -> HTTP 404."""
