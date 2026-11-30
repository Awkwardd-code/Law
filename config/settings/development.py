from .base import *

DEBUG = True
SECRET_KEY = SECRET_KEY or 'django-insecure-local-development-only-change-before-production'
ALLOWED_HOSTS = list(
    dict.fromkeys(ALLOWED_HOSTS + ['localhost', '127.0.0.1', '[::1]'])
)

# TODO: Add local development database setup and debugging config.
