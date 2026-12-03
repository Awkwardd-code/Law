import logging
import json
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from django.conf import settings

logger = logging.getLogger(__name__)


def send_email(subject, message, recipient_list, *, html_message=None, from_email=None):
    payload = {
        'subject': subject,
        'to': list(recipient_list),
        'text': message,
    }
    if html_message:
        payload['html'] = html_message
    if from_email:
        payload['from'] = from_email

    headers = {'Content-Type': 'application/json'}
    if settings.NODEMAILER_SHARED_SECRET:
        headers['Authorization'] = f'Bearer {settings.NODEMAILER_SHARED_SECRET}'
    request = Request(
        settings.NODEMAILER_URL,
        data=json.dumps(payload).encode('utf-8'),
        headers=headers,
        method='POST',
    )
    try:
        with urlopen(request, timeout=settings.NODEMAILER_TIMEOUT) as response:
            result = json.loads(response.read().decode('utf-8'))
        if isinstance(result, dict) and result.get('sent') is True:
            return True
        logger.error('Nodemailer did not confirm email delivery.')
    except HTTPError as error:
        logger.error('Nodemailer returned HTTP status %s.', error.code)
    except (URLError, TimeoutError, OSError, UnicodeDecodeError, json.JSONDecodeError, ValueError):
        logger.exception('Nodemailer service request failed.')
        return False
    return False


def send_verification_email(user_email, verification_url):
    subject = 'Verify your Law Anweshon account'
    message = f'Click here to verify your email: {verification_url}'
    return send_email(subject, message, [user_email])


def send_password_reset_email(user_email, reset_url):
    subject = 'Reset your Law Anweshon password'
    message = f'Use this link to reset your password: {reset_url}'
    return send_email(subject, message, [user_email])


def send_contact_notification(user_email, message_text):
    subject = 'We received your message'
    message = f'Thank you for contacting Law Anweshon. We received: {message_text}'
    return send_email(subject, message, [user_email])
