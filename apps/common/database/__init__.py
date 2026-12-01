"""MongoDB access layer for the Law Anweshon application."""

from .connection import get_client, get_database, initialize_database, test_connection
from .objectid import serialize_document, serialize_documents, to_object_id

__all__ = [
    'get_client',
    'get_database',
    'initialize_database',
    'test_connection',
    'serialize_document',
    'serialize_documents',
    'to_object_id',
]
