import os
import tempfile
from pathlib import Path
from unittest.mock import patch

from django.test import TestCase

from config import env


class CommonTests(TestCase):
    """TODO: Add shared tests."""

    def test_placeholder(self):
        self.assertTrue(True)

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
