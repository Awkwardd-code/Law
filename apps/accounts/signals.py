"""Signals for user lifecycle events."""

import logging

from django.contrib.auth.signals import user_logged_in
from django.utils import timezone
from pymongo.errors import PyMongoError

from apps.common.database.connection import get_database
from apps.common.database.objectid import to_object_id

logger = logging.getLogger(__name__)


def update_mongodb_last_login(sender, user, **kwargs):
    try:
        get_database()['users'].update_one(
            {'_id': to_object_id(user.pk)},
            {'$set': {'last_login': timezone.now()}},
        )
    except (PyMongoError, ValueError):
        logger.exception('Could not update the MongoDB last-login timestamp.')


def connect_auth_signals(user_model):
    user_logged_in.disconnect(dispatch_uid='update_last_login')
    user_logged_in.connect(
        update_mongodb_last_login,
        sender=user_model,
        dispatch_uid='apps.accounts.update_mongodb_last_login',
    )
