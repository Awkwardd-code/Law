from __future__ import annotations

from datetime import datetime
from typing import Any, Dict, Iterable, List

from bson import ObjectId
from bson.errors import InvalidId


def to_object_id(value: Any) -> ObjectId:
    if isinstance(value, ObjectId):
        return value
    if value is None:
        raise ValueError('ObjectId value cannot be None.')
    try:
        return ObjectId(str(value))
    except (InvalidId, TypeError, ValueError) as exc:
        raise ValueError(f'Invalid MongoDB ObjectId: {value!r}') from exc


def is_valid_object_id(value: Any) -> bool:
    try:
        to_object_id(value)
        return True
    except ValueError:
        return False


def serialize_document(document: Dict[str, Any]) -> Dict[str, Any]:
    if document is None:
        return None
    serialized = dict(document)
    if '_id' in serialized:
        serialized['_id'] = str(serialized['_id'])
    for key, value in list(serialized.items()):
        if isinstance(value, ObjectId):
            serialized[key] = str(value)
        elif isinstance(value, datetime):
            serialized[key] = value.isoformat()
        elif isinstance(value, dict):
            serialized[key] = serialize_document(value)
        elif isinstance(value, list):
            serialized[key] = [serialize_document(item) if isinstance(item, dict) else item for item in value]
    return serialized


def serialize_documents(documents: Iterable[Dict[str, Any]]) -> List[Dict[str, Any]]:
    return [serialize_document(document) for document in documents]
