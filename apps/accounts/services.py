import hashlib
import logging
import re
import secrets
import string
from datetime import timedelta, timezone as datetime_timezone

from django.contrib.auth.hashers import check_password, make_password
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.utils import timezone
from pymongo import ASCENDING, ReturnDocument
from pymongo.errors import DuplicateKeyError, PyMongoError

from apps.common.database.connection import get_database
from apps.common.email.service import send_email
from apps.common.email.templates import render_password_reset_email, render_verification_email

logger = logging.getLogger(__name__)

SIGNUP_CODE_TTL = timedelta(minutes=5)
SIGNUP_CODE_RESEND_DELAY = timedelta(seconds=60)
SIGNUP_CODE_MAX_ATTEMPTS = 5
PASSWORD_RESET_TTL = timedelta(minutes=30)
PASSWORD_RESET_TOKEN_LENGTH = 30
PASSWORD_RESET_TOKEN_PATTERN = re.compile(r'^[A-Za-z0-9_-]{30}$')


class AuthServiceError(Exception):
    """An expected authentication failure that can be shown to the user."""

    def __init__(self, message, status_code=400):
        super().__init__(message)
        self.status_code = status_code


def _database():
    try:
        return get_database()
    except (PyMongoError, ValueError):
        logger.exception('Authentication database is unavailable.')
        raise AuthServiceError(
            'Account storage is unavailable. Please try again later.',
            status_code=503,
        ) from None


def _ensure_indexes(database):
    database['users'].create_index([('email', ASCENDING)], unique=True, sparse=True)
    database['users'].create_index([('username', ASCENDING)], unique=True, sparse=True)
    database['signup_verifications'].create_index([('email', ASCENDING)], unique=True)
    database['signup_verifications'].create_index([('purge_at', ASCENDING)], expireAfterSeconds=0)
    database['password_resets'].create_index([('token_hash', ASCENDING)], unique=True)
    database['password_resets'].create_index([('expires_at', ASCENDING)], expireAfterSeconds=0)


def _aware(value):
    if timezone.is_naive(value):
        return timezone.make_aware(value, timezone=datetime_timezone.utc)
    return value


def _find_user_by_email(email):
    database = _database()
    try:
        return database['users'].find_one({'email': email.strip().lower()})
    except PyMongoError:
        logger.exception('Authentication user lookup failed.')
        raise AuthServiceError('Account storage is unavailable. Please try again later.') from None


def _send_code(email, code):
    sent = send_email(
        'Your Law Anweshon verification code',
        (
            f'Your verification code is {code}.\n\n'
            'Enter this code on the registration page within 5 minutes. '
            'If you did not request this, you can ignore this email.'
        ),
        [email],
        html_message=render_verification_email({'code': code}),
    )
    if not sent:
        raise AuthServiceError(
            'We could not send the verification email. Check the email settings and try again.',
            status_code=503,
        )


def begin_email_verification(data):
    email = data['email'].strip().lower()
    username = data['username'].strip().lower()
    database = _database()
    try:
        _ensure_indexes(database)
        if database['users'].find_one({'email': email}):
            raise AuthServiceError('An account already uses this email address. Sign in or reset your password.')
        if database['users'].find_one({'username': username}):
            raise AuthServiceError('That username is already in use. Choose another one.')

        now = timezone.now()
        existing = database['signup_verifications'].find_one({'email': email})
        if existing and now - _aware(existing['sent_at']) < SIGNUP_CODE_RESEND_DELAY:
            raise AuthServiceError(
                'A verification code was just sent. Please wait before requesting another.',
                status_code=429,
            )

        code = ''.join(secrets.choice(string.ascii_uppercase + string.digits) for _ in range(8))
        verification = {
            'email': email,
            'username': username,
            'first_name': data['full_name'].split(' ', 1)[0],
            'last_name': data['full_name'].split(' ', 1)[1] if ' ' in data['full_name'] else '',
            'profile_type': data.get('profile_type', ''),
            'role': 'student',
            'password': make_password(data['password']),
            'code_hash': make_password(code),
            'attempts': 0,
            'created_at': now,
            'sent_at': now,
            'expires_at': now + SIGNUP_CODE_TTL,
            'purge_at': now + timedelta(hours=24),
        }
        database['signup_verifications'].replace_one({'email': email}, verification, upsert=True)
        try:
            _send_code(email, code)
        except AuthServiceError:
            try:
                database['signup_verifications'].delete_one({
                    'email': email,
                    'code_hash': verification['code_hash'],
                })
            except PyMongoError:
                logger.exception('Could not remove pending signup after email delivery failed.')
            raise
        return verification['expires_at']
    except AuthServiceError:
        raise
    except DuplicateKeyError:
        raise AuthServiceError('An account already uses that email or username.') from None
    except PyMongoError:
        logger.exception('Unable to begin email verification.')
        raise AuthServiceError(
            'We could not start registration. Please try again later.',
            status_code=503,
        ) from None


def _get_verification(email):
    database = _database()
    try:
        return database['signup_verifications'].find_one({
            'email': email.strip().lower(),
            'expires_at': {'$gt': timezone.now()},
            'attempts': {'$lt': SIGNUP_CODE_MAX_ATTEMPTS},
        })
    except PyMongoError:
        logger.exception('Unable to retrieve signup verification.')
        raise AuthServiceError(
            'We could not verify the code right now. Please try again later.',
            status_code=503,
        ) from None


def get_signup_verification_state(email):
    database = _database()
    try:
        document = database['signup_verifications'].find_one({
            'email': email.strip().lower(),
            'purge_at': {'$gt': timezone.now()},
        })
    except PyMongoError:
        logger.exception('Unable to retrieve signup verification expiry.')
        raise AuthServiceError(
            'We could not load email verification. Please try again later.',
            status_code=503,
        ) from None
    if not document:
        return None
    expires_at = _aware(document['expires_at'])
    resend_at = _aware(document['sent_at']) + SIGNUP_CODE_RESEND_DELAY
    return {
        'expires_at': int(expires_at.timestamp()),
        'resend_at': int(resend_at.timestamp()),
    }


def resend_email_verification(email):
    database = _database()
    try:
        current = database['signup_verifications'].find_one({
            'email': email.strip().lower(),
            'purge_at': {'$gt': timezone.now()},
        })
        if not current:
            raise AuthServiceError('This verification request has expired. Please register again.')
        now = timezone.now()
        if now - _aware(current['sent_at']) < SIGNUP_CODE_RESEND_DELAY:
            remaining = int((SIGNUP_CODE_RESEND_DELAY - (now - _aware(current['sent_at']))).total_seconds())
            raise AuthServiceError(f'Please wait {max(1, remaining)} seconds before requesting another code.')

        code = ''.join(secrets.choice(string.ascii_uppercase + string.digits) for _ in range(8))
        updated = database['signup_verifications'].find_one_and_update(
            {'_id': current['_id'], 'sent_at': current['sent_at']},
            {'$set': {
                'code_hash': make_password(code),
                'attempts': 0,
                'sent_at': now,
                'expires_at': now + SIGNUP_CODE_TTL,
                'purge_at': now + timedelta(hours=24),
            }},
            return_document=ReturnDocument.AFTER,
        )
        if not updated:
            raise AuthServiceError('The verification request changed. Please try again.')
        try:
            _send_code(email, code)
        except AuthServiceError:
            try:
                database['signup_verifications'].find_one_and_update(
                    {'_id': current['_id'], 'code_hash': updated['code_hash']},
                    {'$set': {
                        'code_hash': current['code_hash'],
                        'attempts': current['attempts'],
                        'sent_at': current['sent_at'],
                        'expires_at': current['expires_at'],
                        'purge_at': current['purge_at'],
                    }},
                )
            except PyMongoError:
                logger.exception('Could not restore the pending signup after resend email failed.')
            raise
        return updated['expires_at']
    except AuthServiceError:
        raise
    except PyMongoError:
        logger.exception('Unable to resend signup verification.')
        raise AuthServiceError(
            'We could not resend the verification code. Please try again later.',
            status_code=503,
        ) from None


def verify_email_code(email, code):
    email = email.strip().lower()
    code = code.upper()
    database = _database()
    try:
        verification = _get_verification(email)
        if not verification:
            raise AuthServiceError('The verification code expired or is no longer valid. Register again to get a new code.')
        if not check_password(code, verification['code_hash']):
            updated = database['signup_verifications'].find_one_and_update(
                {
                    '_id': verification['_id'],
                    'attempts': {'$lt': SIGNUP_CODE_MAX_ATTEMPTS},
                },
                {'$inc': {'attempts': 1}},
                return_document=ReturnDocument.AFTER,
            )
            if not updated:
                raise AuthServiceError('Too many incorrect codes. Register again to request a new code.')
            attempts_left = max(0, SIGNUP_CODE_MAX_ATTEMPTS - updated['attempts'])
            if not attempts_left:
                database['signup_verifications'].delete_one({'_id': verification['_id']})
                raise AuthServiceError('Too many incorrect codes. Register again to request a new code.')
            raise AuthServiceError(f'That code is incorrect. You have {attempts_left} attempts remaining.')

        now = timezone.now()
        user_document = {
            'email': verification['email'],
            'username': verification['username'],
            'first_name': verification.get('first_name', ''),
            'last_name': verification.get('last_name', ''),
            'profile_type': verification.get('profile_type', ''),
            'role': verification.get('role', 'student'),
            'password': verification['password'],
            'auth_provider': 'credentials',
            'email_verified': True,
            'is_active': True,
            'is_staff': False,
            'is_superuser': False,
            'created_at': now,
            'updated_at': now,
        }
        try:
            result = database['users'].insert_one(user_document)
            user_document['_id'] = result.inserted_id
        except DuplicateKeyError:
            existing_user = database['users'].find_one({'email': verification['email']})
            if not (
                existing_user
                and existing_user.get('username') == verification['username']
                and existing_user.get('auth_provider') == 'credentials'
                and existing_user.get('email_verified') is True
            ):
                raise AuthServiceError(
                    'An account already uses that email or username. Please sign in instead.'
                ) from None
            user_document = existing_user

        try:
            database['signup_verifications'].delete_one({
                '_id': verification['_id'],
                'code_hash': verification['code_hash'],
            })
        except PyMongoError:
            logger.exception('Could not remove a completed signup verification record.')
        return user_document
    except AuthServiceError:
        raise
    except DuplicateKeyError:
        raise AuthServiceError('An account already uses that email or username. Please sign in instead.') from None
    except PyMongoError:
        logger.exception('Unable to verify signup code or create account.')
        raise AuthServiceError(
            'We could not complete registration. Please try again later.',
            status_code=503,
        ) from None


def request_password_reset(email, reset_url_for_token):
    email = email.strip().lower()
    database = _database()
    try:
        _ensure_indexes(database)
        user = database['users'].find_one({'email': email, 'is_active': {'$ne': False}})
        if not user:
            return False

        token = secrets.token_urlsafe(24)[:PASSWORD_RESET_TOKEN_LENGTH]
        token_hash = hashlib.sha256(token.encode('ascii')).hexdigest()
        reset_url = reset_url_for_token(token)
        now = timezone.now()
        reset_collection = database['password_resets']
        reset_collection.insert_one({
            'user_id': user['_id'],
            'token_hash': token_hash,
            'created_at': now,
            'expires_at': now + PASSWORD_RESET_TTL,
        })
        sent = send_email(
            'Reset your Law Anweshon password',
            (
                f'Use this one-time link to reset your password within 30 minutes:\n\n'
                f'{reset_url}\n\nIf you did not request a reset, you can ignore this email.'
            ),
            [email],
            html_message=render_password_reset_email({'reset_url': reset_url}),
        )
        if not sent:
            reset_collection.delete_one({'token_hash': token_hash})
            raise AuthServiceError(
                'We could not send the reset email. Please try again later.',
                status_code=503,
            )
        reset_collection.delete_many({
            'user_id': user['_id'],
            'token_hash': {'$ne': token_hash},
        })
        return True
    except AuthServiceError:
        raise
    except PyMongoError:
        logger.exception('Unable to create password reset request.')
        raise AuthServiceError(
            'We could not process the reset request. Please try again later.',
            status_code=503,
        ) from None


def get_password_reset_user(token):
    if not token or not PASSWORD_RESET_TOKEN_PATTERN.fullmatch(token):
        return None
    token_hash = hashlib.sha256(token.encode('ascii')).hexdigest()
    database = _database()
    try:
        reset = database['password_resets'].find_one({
            'token_hash': token_hash,
            'expires_at': {'$gt': timezone.now()},
            'consumed_at': {'$exists': False},
        })
        if not reset:
            return None
        user = database['users'].find_one({'_id': reset['user_id'], 'is_active': {'$ne': False}})
        if not user:
            return None
        password_changed_at = user.get('password_changed_at')
        if password_changed_at and _aware(password_changed_at) >= _aware(reset['created_at']):
            return None
        return user
    except PyMongoError:
        logger.exception('Unable to validate password reset token.')
        raise AuthServiceError(
            'We could not validate the reset link. Please try again later.',
            status_code=503,
        ) from None


def reset_user_password(token, password):
    user = get_password_reset_user(token)
    if not user:
        raise AuthServiceError('This reset link is invalid, expired, or already used. Request a new link.')
    try:
        validate_password(password, _user_from_document(user))
    except ValidationError as error:
        raise AuthServiceError(' '.join(error.messages)) from None

    token_hash = hashlib.sha256(token.encode('ascii')).hexdigest()
    database = _database()
    try:
        now = timezone.now()
        reset = database['password_resets'].find_one_and_update({
            'token_hash': token_hash,
            'expires_at': {'$gt': now},
            'consumed_at': {'$exists': False},
        }, {'$set': {'consumed_at': now}}, return_document=ReturnDocument.BEFORE)
        if not reset:
            raise AuthServiceError('This reset link is invalid, expired, or already used. Request a new link.')
        result = database['users'].update_one(
            {'_id': user['_id'], 'is_active': {'$ne': False}},
            {'$set': {
                'password': make_password(password),
                'password_changed_at': now,
                'updated_at': timezone.now(),
            }},
        )
        if result.matched_count != 1:
            database['password_resets'].update_one(
                {'token_hash': token_hash, 'consumed_at': now},
                {'$unset': {'consumed_at': ''}},
            )
            raise AuthServiceError('We could not update that account. Request a new reset link.')
        try:
            database['password_resets'].delete_many({'user_id': user['_id']})
        except PyMongoError:
            logger.exception('Could not remove stale password reset records after password update.')
    except AuthServiceError:
        raise
    except PyMongoError:
        try:
            database['password_resets'].update_one(
                {'token_hash': token_hash, 'consumed_at': now},
                {'$unset': {'consumed_at': ''}},
            )
        except PyMongoError:
            logger.exception('Could not restore a reset token after password update failed.')
        logger.exception('Unable to reset account password.')
        raise AuthServiceError(
            'We could not update your password. Please request a new reset link.',
            status_code=503,
        ) from None


def change_user_password(user_id, password, user):
    try:
        validate_password(password, user)
    except ValidationError as error:
        raise AuthServiceError(' '.join(error.messages)) from None

    database = _database()
    try:
        result = database['users'].update_one(
            {'_id': to_object_id(user_id), 'is_active': {'$ne': False}},
            {'$set': {
                'password': make_password(password),
                'password_changed_at': timezone.now(),
                'updated_at': timezone.now(),
            }},
        )
        if result.matched_count != 1:
            raise AuthServiceError('We could not update that account. Please sign in again.')
        database['password_resets'].delete_many({'user_id': to_object_id(user_id)})
    except AuthServiceError:
        raise
    except (PyMongoError, ValueError):
        logger.exception('Unable to change account password.')
        raise AuthServiceError('We could not update your password. Please try again later.') from None


def _user_from_document(document):
    from .backends import MongoDBAuthenticationBackend

    return MongoDBAuthenticationBackend.user_from_document(document)


def create_google_user(user_info):
    email = user_info['email'].strip().lower()
    database = _database()
    try:
        _ensure_indexes(database)
        existing = database['users'].find_one({'email': email})
        if existing:
            if not existing.get('is_active', True):
                raise AuthServiceError('This account is disabled. Contact support for help.')
            return existing

        username_suffix = hashlib.sha256(email.encode('utf-8')).hexdigest()[:10]
        username = f'google_{username_suffix}'
        now = timezone.now()
        user_document = {
            'email': email,
            'username': username,
            'first_name': user_info.get('given_name', ''),
            'last_name': user_info.get('family_name', ''),
            'profile_image': user_info.get('picture', ''),
            'role': 'student',
            'password': make_password(None),
            'auth_provider': 'google',
            'google_id': user_info['id'],
            'email_verified': True,
            'is_active': True,
            'is_staff': False,
            'is_superuser': False,
            'created_at': now,
            'updated_at': now,
        }
        result = database['users'].insert_one(user_document)
        user_document['_id'] = result.inserted_id
        return user_document
    except AuthServiceError:
        raise
    except DuplicateKeyError:
        existing = _find_user_by_email(email)
        if existing and existing.get('is_active', True):
            return existing
        raise AuthServiceError('We could not create a Google account for that email.') from None
    except PyMongoError:
        logger.exception('Unable to create or locate Google account.')
        raise AuthServiceError('We could not complete Google sign-in. Please try again later.') from None
