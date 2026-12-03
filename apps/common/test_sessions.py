from datetime import timedelta
from unittest.mock import patch

from django.test import SimpleTestCase
from django.utils import timezone

from .sessions import SessionStore


class MemoryCollection:
    def __init__(self):
        self.documents = {}

    def create_index(self, *args, **kwargs):
        return 'expire_date_1'

    def insert_one(self, document):
        self.documents[document['_id']] = dict(document)

    def find_one(self, query, projection=None):
        document = self.documents.get(query['_id'])
        if not document:
            return None
        expires_after = query.get('expire_date', {}).get('$gt')
        if expires_after and document['expire_date'] <= expires_after:
            return None
        if projection:
            return {'_id': document['_id']}
        return dict(document)

    def replace_one(self, query, document, upsert=False):
        self.documents[query['_id']] = dict(document)

    def delete_one(self, query):
        self.documents.pop(query['_id'], None)

    def delete_many(self, query):
        expires_before = query.get('expire_date', {}).get('$lte')
        expired = [
            key for key, document in self.documents.items()
            if document['expire_date'] <= expires_before
        ]
        for key in expired:
            del self.documents[key]


class MemoryDatabase:
    def __init__(self):
        self.collection = MemoryCollection()

    def __getitem__(self, name):
        return self.collection


class MongoSessionStoreTests(SimpleTestCase):
    def test_session_data_persists_and_expired_sessions_are_not_loaded(self):
        database = MemoryDatabase()
        with patch('apps.common.sessions.get_database', return_value=database):
            session = SessionStore()
            session['user_id'] = '507f1f77bcf86cd799439011'
            session.set_expiry(7 * 24 * 60 * 60)
            session.create()
            key = session.session_key

            restored = SessionStore(key)
            self.assertEqual(restored['user_id'], '507f1f77bcf86cd799439011')
            self.assertTrue(restored.exists(key))

            database.collection.documents[key]['expire_date'] = timezone.now() - timedelta(seconds=1)
            expired = SessionStore(key)
            self.assertEqual(expired.load(), {})
            self.assertIsNone(expired.session_key)
