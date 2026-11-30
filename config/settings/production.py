import os
from urllib.parse import urlsplit

from django.core.exceptions import ImproperlyConfigured

from .base import *

DEBUG = False
SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
SECURE_SSL_REDIRECT = True
SECURE_HSTS_SECONDS = int(os.environ.get('SECURE_HSTS_SECONDS', '31536000'))
SECURE_HSTS_INCLUDE_SUBDOMAINS = False
SECURE_CONTENT_TYPE_NOSNIFF = True
SECURE_REFERRER_POLICY = 'strict-origin-when-cross-origin'

if (
    len(SECRET_KEY) < 50
    or len(set(SECRET_KEY)) < 5
    or SECRET_KEY.startswith('django-insecure-')
):
    raise ImproperlyConfigured(
        'Production requires a strong SECRET_KEY of at least 50 characters.'
    )

vercel_url = os.environ.get('VERCEL_URL', '').strip()
vercel_host = ''
if vercel_url:
    vercel_host = urlsplit(
        vercel_url if '://' in vercel_url else f'https://{vercel_url}'
    ).hostname or ''

ALLOWED_HOSTS = list(dict.fromkeys(ALLOWED_HOSTS + ([vercel_host] if vercel_host else [])))
if not ALLOWED_HOSTS:
    raise ImproperlyConfigured(
        'Production requires ALLOWED_HOSTS or the Vercel-provided VERCEL_URL.'
    )

CSRF_TRUSTED_ORIGINS = [
    origin.strip().rstrip('/')
    for origin in os.environ.get('CSRF_TRUSTED_ORIGINS', '').split(',')
    if origin.strip()
]
if vercel_host:
    CSRF_TRUSTED_ORIGINS.append(f'https://{vercel_host}')

MIDDLEWARE.insert(1, 'whitenoise.middleware.WhiteNoiseMiddleware')
STORAGES = {
    'default': {
        'BACKEND': 'django.core.files.storage.FileSystemStorage',
    },
    'staticfiles': {
        'BACKEND': 'whitenoise.storage.CompressedManifestStaticFilesStorage',
    },
}
