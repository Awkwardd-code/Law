import logging

from django.contrib.auth.backends import BaseBackend
from django.contrib.auth.hashers import check_password
from pymongo.errors import PyMongoError

from apps.common.database.connection import get_database

logger = logging.getLogger(__name__)


class MongoDBAuthenticationBackend(BaseBackend):
    """Authenticate users stored in MongoDB."""

    def authenticate(self, request=None, username=None, password=None, **kwargs):
        if not username or not password:
            return None

        try:
            users = get_database()['users']
            normalized_username = username.strip().lower()
            user_data = users.find_one({'email': normalized_username})
            if user_data is None:
                user_data = users.find_one({'username': normalized_username})
        except (PyMongoError, ValueError):
            logger.exception('Authentication repository lookup failed.')
            raise

        if user_data is None:
            return None

        stored_password = user_data.get('password')
        if not stored_password or not check_password(password, stored_password):
            logger.warning('Authentication failed for username=%s', username)
            return None

        if not user_data.get('is_active', True):
            logger.warning('Inactive user attempted login: %s', username)
            return None

        user = self.user_from_document(user_data)
        return user

    def get_user(self, user_id):
        try:
            from apps.common.database.objectid import to_object_id

            object_id = to_object_id(user_id)
        except ValueError:
            return None
        try:
            user_data = get_database()['users'].find_one({'_id': object_id})
        except (PyMongoError, ValueError):
            logger.exception('Authentication session user lookup failed.')
            raise
        if user_data is None:
            return None
        return self.user_from_document(user_data)

    @staticmethod
    def user_from_document(user_data):
        from apps.accounts.models import User

        user = User.__new__(User)
        user.id = str(user_data.get('_id'))
        user.pk = user.id
        user.email = user_data.get('email')
        user.username = user_data.get('username') or user_data.get('email')
        user.first_name = user_data.get('first_name', '')
        user.last_name = user_data.get('last_name', '')
        user.phone = user_data.get('phone', '')
        user.profile_image = user_data.get('profile_image', '')
        user.role = user_data.get('role', 'student')
        user.is_active = user_data.get('is_active', True)
        user.is_staff = user_data.get('is_staff', False)
        user.is_superuser = user_data.get('is_superuser', False)
        user.password = user_data.get('password', '')
        return user
