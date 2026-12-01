"""Email service utilities for Law Anweshon."""

from .service import (
    send_contact_notification,
    send_email,
    send_password_reset_email,
    send_verification_email,
)

__all__ = [
    'send_email',
    'send_verification_email',
    'send_password_reset_email',
    'send_contact_notification',
]
