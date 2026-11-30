import os

from django.core.asgi import get_asgi_application

from config.env import load_environment

load_environment()

if os.environ.get('VERCEL'):
    os.environ['DJANGO_SETTINGS_MODULE'] = 'config.settings.production'
else:
    os.environ.setdefault(
        'DJANGO_SETTINGS_MODULE', 'config.settings.production'
    )

application = get_asgi_application()
