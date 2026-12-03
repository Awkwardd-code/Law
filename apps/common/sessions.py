import logging
from threading import Lock

from django.contrib.sessions.backends.base import CreateError, SessionBase, UpdateError
from django.utils import timezone
from pymongo.errors import DuplicateKeyError, PyMongoError

from .database.connection import get_database

logger = logging.getLogger(__name__)
_index_lock = Lock()
_index_initialized = False


class SessionStore(SessionBase):
    collection_name = 'django_sessions'

    def _collection(self):
        global _index_initialized
        collection = get_database()[self.collection_name]
        if not _index_initialized:
            with _index_lock:
                if not _index_initialized:
                    collection.create_index('expire_date', expireAfterSeconds=0)
                    _index_initialized = True
        return collection

    def load(self):
        if self.session_key is None:
            return {}
        try:
            document = self._collection().find_one({
                '_id': self.session_key,
                'expire_date': {'$gt': timezone.now()},
            })
        except PyMongoError:
            logger.exception('MongoDB session load failed.')
            raise
        if not document:
            self._session_key = None
            return {}
        return self.decode(document['session_data'])

    def exists(self, session_key):
        if not session_key:
            return False
        try:
            return self._collection().find_one(
                {'_id': session_key, 'expire_date': {'$gt': timezone.now()}},
                {'_id': 1},
            ) is not None
        except PyMongoError:
            logger.exception('MongoDB session lookup failed.')
            raise

    def create(self):
        while True:
            self._session_key = self._get_new_session_key()
            try:
                self.save(must_create=True)
            except CreateError:
                continue
            return

    def save(self, must_create=False):
        if self.session_key is None:
            self.create()
            return
        document = {
            '_id': self.session_key,
            'session_data': self.encode(self._get_session(no_load=must_create)),
            'expire_date': self.get_expiry_date(),
        }
        try:
            if must_create:
                self._collection().insert_one(document)
            else:
                self._collection().replace_one({'_id': self.session_key}, document, upsert=True)
        except DuplicateKeyError as error:
            if must_create:
                raise CreateError from error
            raise UpdateError from error
        except PyMongoError:
            logger.exception('MongoDB session save failed.')
            raise

    def delete(self, session_key=None):
        key = session_key or self.session_key
        if not key:
            return
        try:
            self._collection().delete_one({'_id': key})
        except PyMongoError:
            logger.exception('MongoDB session delete failed.')
            raise

    @classmethod
    def clear_expired(cls):
        try:
            get_database()[cls.collection_name].delete_many({'expire_date': {'$lte': timezone.now()}})
        except PyMongoError:
            logger.exception('MongoDB expired-session cleanup failed.')
            raise
