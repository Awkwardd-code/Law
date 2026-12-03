import json
import os
import secrets
import subprocess
import sys
import tempfile
from pathlib import Path
from unittest.mock import MagicMock, patch

from django.test import TestCase, override_settings

from config import env


class CommonTests(TestCase):
    """TODO: Add shared tests."""

    def test_placeholder(self):
        self.assertTrue(True)

    @patch.dict(
        os.environ,
        {'MONGODB_URI': 'mongodb+srv://<db_username>:<db_password>@cluster.example.net/'},
    )
    def test_mongodb_uri_rejects_unfilled_credentials(self):
        from apps.common.database.connection import get_mongo_uri

        with self.assertRaisesRegex(ValueError, 'unescaped angle brackets'):
            get_mongo_uri()

    @patch('apps.common.database.connection.get_database')
    def test_mongodb_connection_check_pings_application_database(self, get_database):
        from apps.common.database.connection import test_connection

        self.assertTrue(test_connection())
        get_database.return_value.command.assert_called_once_with('ping')

    def test_environment_files_load_in_order_without_overriding_process_values(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / '.env.local').write_text(
                'ANWESHON_TEST_LOCAL=local\n'
                'ANWESHON_TEST_SHARED=local\n',
                encoding='utf-8',
            )
            (root / '.env').write_text(
                'ANWESHON_TEST_BASE=base\n'
                'ANWESHON_TEST_SHARED=base\n'
                'ANWESHON_TEST_PROCESS=file\n',
                encoding='utf-8',
            )
            with patch.object(env, 'BASE_DIR', root), patch.dict(
                os.environ, {'ANWESHON_TEST_PROCESS': 'process'}
            ):
                for key in (
                    'ANWESHON_TEST_LOCAL',
                    'ANWESHON_TEST_BASE',
                    'ANWESHON_TEST_SHARED',
                ):
                    os.environ.pop(key, None)

                env.load_environment()

                self.assertEqual(os.environ['ANWESHON_TEST_LOCAL'], 'local')
                self.assertEqual(os.environ['ANWESHON_TEST_BASE'], 'base')
                self.assertEqual(os.environ['ANWESHON_TEST_SHARED'], 'local')
                self.assertEqual(os.environ['ANWESHON_TEST_PROCESS'], 'process')

    def test_email_service_calls_internal_nodemailer_function(self):
        response = MagicMock()
        response.__enter__.return_value = response
        response.read.return_value = b'{"sent":true}'
        with (
            override_settings(
                NODEMAILER_URL='http://127.0.0.1:8011/api/nodemailer',
                NODEMAILER_SHARED_SECRET='local-test-secret',
                NODEMAILER_TIMEOUT=5,
            ),
            patch('apps.common.email.service.urlopen', return_value=response) as urlopen,
        ):
            from apps.common.email.service import send_email

            sent = send_email(
                'Verification code',
                'Your code is A1B2C3D4.',
                ['member@example.test'],
                html_message='<p>Your code is A1B2C3D4.</p>',
            )

        self.assertTrue(sent)
        request = urlopen.call_args.args[0]
        self.assertEqual(request.get_header('Authorization'), 'Bearer local-test-secret')
        self.assertEqual(json.loads(request.data), {
            'subject': 'Verification code',
            'to': ['member@example.test'],
            'text': 'Your code is A1B2C3D4.',
            'html': '<p>Your code is A1B2C3D4.</p>',
        })

    def test_email_service_reports_delivery_failure(self):
        response = MagicMock()
        response.__enter__.return_value = response
        response.read.return_value = b'{"sent":false}'
        with (
            override_settings(
                NODEMAILER_URL='http://127.0.0.1:8011/api/nodemailer',
                NODEMAILER_SHARED_SECRET='',
                NODEMAILER_TIMEOUT=5,
            ),
            patch('apps.common.email.service.urlopen', return_value=response),
        ):
            from apps.common.email.service import send_email

            sent = send_email('Subject', 'Message', ['member@example.test'])

        self.assertFalse(sent)

    def test_production_settings_accept_localhost_in_configured_hosts(self):
        project_root = Path(__file__).resolve().parents[2]
        environment = os.environ.copy()
        environment.update(
            {
                'DJANGO_SETTINGS_MODULE': 'config.settings.production',
                'SECRET_KEY': secrets.token_urlsafe(64),
                'VERCEL_PRIMARY_DOMAIN': '',
                'ALLOWED_HOSTS': 'localhost,127.0.0.1',
                'CSRF_TRUSTED_ORIGINS': '',
                'VERCEL_PROJECT_NAME': '',
                'VERCEL_URL': '',
            }
        )
        result = subprocess.run(
            [
                sys.executable,
                '-c',
                (
                    'import config.settings.production as settings; '
                    "assert 'localhost' in settings.ALLOWED_HOSTS; "
                    "assert '127.0.0.1' in settings.ALLOWED_HOSTS; "
                    'assert settings.DEBUG is False; '
                    "assert settings.STORAGES['staticfiles']['BACKEND'] == "
                    "'whitenoise.storage.CompressedManifestStaticFilesStorage'; "
                    "assert settings.STATIC_ROOT == settings.BASE_DIR / 'staticfiles'"
                ),
            ],
            cwd=project_root,
            env=environment,
            capture_output=True,
            text=True,
            timeout=30,
        )

        self.assertEqual(result.returncode, 0, result.stderr)

    def test_vercel_settings_do_not_require_a_separate_mailer_secret_at_build(self):
        project_root = Path(__file__).resolve().parents[2]
        environment = os.environ.copy()
        environment.update(
            {
                'DJANGO_SETTINGS_MODULE': 'config.settings.production',
                'SECRET_KEY': secrets.token_urlsafe(64),
                'VERCEL': '1',
                'VERCEL_PRIMARY_DOMAIN': 'law.example.com',
                'ALLOWED_HOSTS': 'law.example.com',
                'CSRF_TRUSTED_ORIGINS': '',
                'VERCEL_PROJECT_NAME': '',
                'VERCEL_URL': '',
            }
        )
        environment.pop('NODEMAILER_SHARED_SECRET', None)
        environment.pop('NODEMAILER_URL', None)
        result = subprocess.run(
            [
                sys.executable,
                '-c',
                (
                    'import config.settings.production as settings; '
                    'import os; '
                    'assert settings.NODEMAILER_SHARED_SECRET == settings.SECRET_KEY; '
                    "assert settings.NODEMAILER_URL == "
                    "'https://law.example.com/api/nodemailer'; "
                    "assert os.environ.get('NODEMAILER_SHARED_SECRET') is None"
                ),
            ],
            cwd=project_root,
            env=environment,
            capture_output=True,
            text=True,
            timeout=30,
        )

        self.assertEqual(result.returncode, 0, result.stderr)

    def test_production_settings_isolate_multiple_configured_domains(self):
        project_root = Path(__file__).resolve().parents[2]
        environment = os.environ.copy()
        environment.update(
            {
                'DJANGO_SETTINGS_MODULE': 'config.settings.production',
                'SECRET_KEY': secrets.token_urlsafe(64),
                'VERCEL_PRIMARY_DOMAIN': '',
                'ALLOWED_HOSTS': 'law.example.com,other.example.net',
                'CSRF_TRUSTED_ORIGINS': '',
                'VERCEL_PROJECT_NAME': '',
                'VERCEL_URL': '',
            }
        )
        result = subprocess.run(
            [
                sys.executable,
                '-c',
                (
                    'import config.settings.production as settings\n'
                    'from django.http import HttpRequest\n'
                    "assert settings.ALLOWED_HOSTS == "
                    "['law.example.com', 'other.example.net']\n"
                    "assert settings.CSRF_TRUSTED_ORIGINS == "
                    "['https://law.example.com', 'https://other.example.net']\n"
                    'assert settings.SESSION_COOKIE_DOMAIN is None\n'
                    'assert settings.CSRF_COOKIE_DOMAIN is None\n'
                    "for host in ('law.example.com', 'other.example.net'):\n"
                    '    request = HttpRequest()\n'
                    "    request.META['HTTP_HOST'] = host\n"
                    '    assert request.get_host() == host'
                ),
            ],
            cwd=project_root,
            env=environment,
            capture_output=True,
            text=True,
            timeout=30,
        )

        self.assertEqual(result.returncode, 0, result.stderr)

    def test_development_settings_read_debug_from_environment(self):
        project_root = Path(__file__).resolve().parents[2]
        environment = os.environ.copy()
        environment.update(
            {
                'DJANGO_SETTINGS_MODULE': 'config.settings.development',
                'SECRET_KEY': secrets.token_urlsafe(64),
                'DEBUG': 'False',
                'VERCEL': '1',
            }
        )
        result = subprocess.run(
            [
                sys.executable,
                '-c',
                (
                    'import config.wsgi; '
                    'import config.asgi; '
                    'from django.conf import settings; '
                    'assert settings.DEBUG is False'
                ),
            ],
            cwd=project_root,
            env=environment,
            capture_output=True,
            text=True,
            timeout=30,
        )

        self.assertEqual(result.returncode, 0, result.stderr)

    def test_production_settings_require_an_environment_host(self):
        project_root = Path(__file__).resolve().parents[2]
        environment = os.environ.copy()
        environment.update(
            {
                'DJANGO_SETTINGS_MODULE': 'config.settings.production',
                'SECRET_KEY': secrets.token_urlsafe(64),
                'ALLOWED_HOSTS': '',
                'VERCEL_PRIMARY_DOMAIN': '',
                'VERCEL_PROJECT_NAME': '',
                'VERCEL_URL': '',
            }
        )
        result = subprocess.run(
            [
                sys.executable,
                '-c',
                'import config.settings.production',
            ],
            cwd=project_root,
            env=environment,
            capture_output=True,
            text=True,
            timeout=30,
        )

        self.assertNotEqual(result.returncode, 0)
        self.assertIn('Production requires at least one hostname', result.stderr)
