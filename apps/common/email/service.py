import logging
from email.utils import formataddr

from django.conf import settings
from django.core.mail import EmailMessage

logger = logging.getLogger(__name__)


def send_email(subject, message, recipient_list, *, html_message=None, from_email=None):
    try:
        email = EmailMessage(
            subject=subject,
            body=message,
            from_email=from_email or settings.DEFAULT_FROM_EMAIL,
            to=recipient_list,
        )
        if html_message:
            email.content_subtype = 'html'
            email.body = html_message
        email.send(fail_silently=False)
        return True
    except Exception:
        logger.exception('SMTP email sending failed for recipients=%s', recipient_list)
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
