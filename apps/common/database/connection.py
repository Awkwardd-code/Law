import logging
import os
from typing import Optional

from pymongo import MongoClient
from pymongo.database import Database
from pymongo.errors import PyMongoError

logger = logging.getLogger(__name__)

_client = None
_database_name = None


def get_mongo_uri() -> str:
    uri = os.environ.get('MONGODB_URI', 'mongodb://localhost:27017/')
    if '<' in uri or '>' in uri:
        raise ValueError(
            'MONGODB_URI contains unescaped angle brackets; replace placeholders '
            'and URL-encode credentials.'
        )
    return uri


def get_database_name() -> str:
    global _database_name
    if _database_name is None:
        _database_name = os.environ.get('MONGODB_DATABASE', 'anweshon')
    return _database_name


def get_client() -> MongoClient:
    global _client
    if _client is None:
        uri = get_mongo_uri()
        try:
            _client = MongoClient(uri, serverSelectionTimeoutMS=5000)
        except PyMongoError:
            logger.exception('Unable to initialize MongoDB client.')
            raise
    return _client


def get_database() -> Database:
    return get_client()[get_database_name()]


def test_connection() -> bool:
    try:
        get_database().command('ping')
        return True
    except Exception:
        logger.exception('MongoDB connection failed.')
        return False


def initialize_database() -> Database:
    database = get_database()
    try:
        database.command('ping')
        from .indexes import create_indexes

        create_indexes(database)
    except PyMongoError:
        logger.exception('MongoDB initialization failed.')
        raise
    return database
