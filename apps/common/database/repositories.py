from __future__ import annotations

import logging
from typing import Any, Dict, List, Optional

from bson import ObjectId
from pymongo.errors import PyMongoError

from .connection import get_database
from .objectid import serialize_document, to_object_id

logger = logging.getLogger(__name__)


class BaseRepository:
    collection_name = None

    @classmethod
    def get_collection(cls):
        if cls.collection_name is None:
            raise ValueError('Repository collection_name is not set.')
        return get_database()[cls.collection_name]

    @classmethod
    def get_by_id(cls, document_id: Any) -> Optional[Dict[str, Any]]:
        try:
            doc = cls.get_collection().find_one({'_id': to_object_id(document_id)})
            return serialize_document(doc) if doc else None
        except PyMongoError:
            logger.exception('MongoDB read failed in %s.get_by_id', cls.__name__)
            return None

    @classmethod
    def create(cls, data: Dict[str, Any]) -> Dict[str, Any]:
        try:
            payload = dict(data)
            payload.setdefault('created_at', __import__('datetime').datetime.utcnow())
            payload.setdefault('updated_at', payload['created_at'])
            result = cls.get_collection().insert_one(payload)
            document = cls.get_collection().find_one({'_id': result.inserted_id})
            return serialize_document(document)
        except PyMongoError:
            logger.exception('MongoDB write failed in %s.create', cls.__name__)
            return None

    @classmethod
    def get_all(cls, query: Optional[Dict[str, Any]] = None, sort=None, limit: Optional[int] = None):
        try:
            query = query or {}
            cursor = cls.get_collection().find(query)
            if sort:
                cursor = cursor.sort(sort)
            if limit is not None:
                cursor = cursor.limit(limit)
            return [serialize_document(doc) for doc in cursor]
        except PyMongoError:
            logger.exception('MongoDB query failed in %s.get_all', cls.__name__)
            return []

    @classmethod
    def update_by_id(cls, document_id: Any, data: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        try:
            payload = dict(data)
            payload['updated_at'] = __import__('datetime').datetime.utcnow()
            result = cls.get_collection().find_one_and_update(
                {'_id': to_object_id(document_id)},
                {'$set': payload},
                return_document=True,
            )
            return serialize_document(result) if result else None
        except PyMongoError:
            logger.exception('MongoDB update failed in %s.update_by_id', cls.__name__)
            return None

    @classmethod
    def delete_by_id(cls, document_id: Any) -> bool:
        try:
            result = cls.get_collection().delete_one({'_id': to_object_id(document_id)})
            return result.deleted_count > 0
        except PyMongoError:
            logger.exception('MongoDB delete failed in %s.delete_by_id', cls.__name__)
            return False


class UserRepository(BaseRepository):
    collection_name = 'users'

    @classmethod
    def get_by_email(cls, email: str):
        try:
            doc = cls.get_collection().find_one({'email': email})
            return serialize_document(doc) if doc else None
        except PyMongoError:
            logger.exception('MongoDB lookup failed for user email=%s', email)
            return None

    @classmethod
    def get_by_username(cls, username: str):
        try:
            doc = cls.get_collection().find_one({'username': username})
            return serialize_document(doc) if doc else None
        except PyMongoError:
            logger.exception('MongoDB lookup failed for username=%s', username)
            return None


class LegalResourceRepository(BaseRepository):
    collection_name = 'legal_resources'


class NotificationRepository(BaseRepository):
    collection_name = 'notifications'
