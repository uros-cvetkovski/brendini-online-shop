import os
from mssql_python import connect


def get_connection(autocommit: bool = True):
    """Opens a connection to Azure SQL (locally: the same connection string in local.settings.json).

    The connection string comes from the AZURE_SQL_CONNECTIONSTRING setting
    (local.settings.json locally, Function App -> Environment variables on Azure).
    """
    conn_str = os.environ.get("AZURE_SQL_CONNECTIONSTRING")
    if not conn_str:
        raise RuntimeError("AZURE_SQL_CONNECTIONSTRING is not set (local.settings.json / App settings).")
    return connect(conn_str, autocommit=autocommit)


def rows_as_dicts(cursor) -> list[dict]:
    """Turns the result of the last query into a list of dicts (column name -> value)."""
    columns = [d[0] for d in cursor.description]
    return [dict(zip(columns, row)) for row in cursor.fetchall()]
