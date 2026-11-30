from .base import *

ALLOWED_HOSTS = list(
    dict.fromkeys(ALLOWED_HOSTS + ['localhost', '127.0.0.1', '[::1]'])
)
