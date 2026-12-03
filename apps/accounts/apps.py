from django.apps import AppConfig


class AccountsConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.accounts'

    def ready(self):
        from django.contrib.auth import get_user_model

        from .signals import connect_auth_signals

        connect_auth_signals(get_user_model())
