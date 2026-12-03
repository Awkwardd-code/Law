from django.test import SimpleTestCase
from unittest.mock import patch

from apps.common.database.objectid import to_object_id, serialize_document
from apps.accounts.backends import MongoDBAuthenticationBackend


class MongoArchitectureTests(SimpleTestCase):
    def test_objectid_conversion_accepts_valid_values(self):
        value = '507f1f77bcf86cd799439011'
        result = to_object_id(value)
        self.assertEqual(str(result), value)

    def test_serialize_document_handles_objectid(self):
        document = {'_id': to_object_id('507f1f77bcf86cd799439011'), 'name': 'Demo'}
        serialized = serialize_document(document)
        self.assertEqual(serialized['_id'], '507f1f77bcf86cd799439011')
        self.assertEqual(serialized['name'], 'Demo')

    @patch('apps.accounts.backends.get_database')
    def test_authentication_backend_rejects_missing_user(self, mock_database):
        mock_database.return_value.__getitem__.return_value.find_one.return_value = None
        backend = MongoDBAuthenticationBackend()
        self.assertIsNone(backend.authenticate(username='user@example.com', password='secret'))

    @patch('apps.accounts.backends.get_database')
    def test_authentication_backend_uses_hashed_password(self, mock_database):
        from django.contrib.auth.hashers import make_password

        password_hash = make_password('secret')
        mock_database.return_value.__getitem__.return_value.find_one.return_value = {
            '_id': '507f1f77bcf86cd799439011',
            'email': 'user@example.com',
            'username': 'user@example.com',
            'first_name': 'Jane',
            'last_name': 'Doe',
            'password': password_hash,
            'is_active': True,
            'role': 'student',
        }
        backend = MongoDBAuthenticationBackend()
        user = backend.authenticate(username='user@example.com', password='secret')
        self.assertIsNotNone(user)
        self.assertEqual(user.email, 'user@example.com')
        self.assertEqual(user.password, password_hash)
