import os
import re
from urllib.parse import urlsplit

from django.core.exceptions import ImproperlyConfigured, ValidationError
from django.core.validators import validate_domain_name, validate_ipv46_address

from .base import *

DEBUG = False
SESSION_ENGINE = 'apps.common.sessions'
SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
# Keep browser sessions and CSRF cookies scoped to the hostname that issued them.
SESSION_COOKIE_DOMAIN = None
CSRF_COOKIE_DOMAIN = None
SECURE_SSL_REDIRECT = True
SECURE_HSTS_SECONDS = int(os.environ.get('SECURE_HSTS_SECONDS', '31536000'))
SECURE_HSTS_INCLUDE_SUBDOMAINS = False
SECURE_CONTENT_TYPE_NOSNIFF = True
SECURE_REFERRER_POLICY = 'strict-origin-when-cross-origin'


def _validated_host(value):
    host = value.strip().rstrip('.').lower()
    if not host or '*' in host or host.startswith('.'):
        raise ImproperlyConfigured(
            'Production ALLOWED_HOSTS entries must be exact hostnames or IP addresses.'
        )
    if host == 'localhost':
        return host
    try:
        validate_domain_name(host)
    except ValidationError:
        try:
            validate_ipv46_address(host)
        except ValidationError as exc:
            raise ImproperlyConfigured(
                'Production ALLOWED_HOSTS entries must be exact hostnames or IP addresses.'
            ) from exc
    return host


if (
    len(SECRET_KEY) < 50
    or len(set(SECRET_KEY)) < 5
    or SECRET_KEY.startswith('django-insecure-')
):
    raise ImproperlyConfigured(
        'Production requires a strong SECRET_KEY of at least 50 characters.'
    )

primary_domain = os.environ.get('VERCEL_PRIMARY_DOMAIN', '').strip()
primary_host = _validated_host(primary_domain) if primary_domain else ''
configured_hosts = [
    _validated_host(host)
    for host in os.environ.get('ALLOWED_HOSTS', '').split(',')
    if host.strip()
]

vercel_url = os.environ.get('VERCEL_URL', '').strip()
vercel_host = ''
if vercel_url:
    parsed_vercel_url = urlsplit(f'//{vercel_url}')
    if (
        parsed_vercel_url.netloc != vercel_url
        or parsed_vercel_url.path
        or parsed_vercel_url.query
        or parsed_vercel_url.fragment
    ):
        raise ImproperlyConfigured('VERCEL_URL must be a hostname, not a URL.')
    vercel_host = _validated_host(vercel_url)
    project_name = os.environ.get(
        'VERCEL_PROJECT_NAME', primary_host.split('.', 1)[0] if primary_host else ''
    ).strip().lower()
    project_slug = re.sub(r'[^a-z0-9]+', '-', project_name).strip('-')
    vercel_suffix = '.vercel.app'
    deployment_label = (
        vercel_host[: -len(vercel_suffix)]
        if vercel_host.endswith(vercel_suffix)
        else ''
    )
    if (
        not project_slug
        or not deployment_label
        or (
            deployment_label != project_slug
            and not deployment_label.startswith(f'{project_slug}-')
        )
    ):
        raise ImproperlyConfigured(
            'VERCEL_URL must be a Vercel deployment hostname for this project.'
        )

ALLOWED_HOSTS = list(
    dict.fromkeys(
        ([primary_host] if primary_host else [])
        + configured_hosts
        + ([vercel_host] if vercel_host else [])
    )
)
if not ALLOWED_HOSTS:
    raise ImproperlyConfigured(
        'Production requires at least one hostname in ALLOWED_HOSTS.'
    )

if os.environ.get('VERCEL') == '1':
    if not os.environ.get('NODEMAILER_URL'):
        mailer_host = vercel_host or primary_host or next(iter(configured_hosts), '')
        if mailer_host:
            NODEMAILER_URL = f'https://{mailer_host}/api/nodemailer'
    mailer_url = urlsplit(NODEMAILER_URL)
    if (
        mailer_url.scheme != 'https'
        or not mailer_url.hostname
        or mailer_url.username
        or mailer_url.password
        or mailer_url.query
        or mailer_url.fragment
    ):
        raise ImproperlyConfigured(
            'Vercel requires NODEMAILER_URL to be an HTTPS URL.'
        )

CSRF_TRUSTED_ORIGINS = [f'https://{host}' for host in ALLOWED_HOSTS]
for origin in os.environ.get('CSRF_TRUSTED_ORIGINS', '').split(','):
    origin = origin.strip().rstrip('/')
    if not origin:
        continue
    parsed_origin = urlsplit(origin)
    if (
        parsed_origin.scheme != 'https'
        or not parsed_origin.hostname
        or parsed_origin.path
        or parsed_origin.query
        or parsed_origin.fragment
        or parsed_origin.username
        or parsed_origin.password
    ):
        raise ImproperlyConfigured(
            'CSRF_TRUSTED_ORIGINS must contain HTTPS origins without paths or credentials.'
        )
    origin_host = _validated_host(parsed_origin.hostname)
    if origin_host not in ALLOWED_HOSTS:
        raise ImproperlyConfigured(
            'Each CSRF_TRUSTED_ORIGINS hostname must also be listed in ALLOWED_HOSTS.'
        )
    normalized_origin = f'https://{origin_host}'
    try:
        origin_port = parsed_origin.port
    except ValueError as exc:
        raise ImproperlyConfigured(
            'CSRF_TRUSTED_ORIGINS contains an invalid port.'
        ) from exc
    if origin_port:
        normalized_origin += f':{origin_port}'
    if normalized_origin not in CSRF_TRUSTED_ORIGINS:
        CSRF_TRUSTED_ORIGINS.append(normalized_origin)

MIDDLEWARE.insert(1, 'whitenoise.middleware.WhiteNoiseMiddleware')
STORAGES = {
    'default': {
        'BACKEND': 'django.core.files.storage.FileSystemStorage',
    },
    'staticfiles': {
        'BACKEND': 'whitenoise.storage.CompressedManifestStaticFilesStorage',
    },
}
