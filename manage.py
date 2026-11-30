#!/usr/bin/env python
import os
import sys
from pathlib import Path


def main():
    if not os.environ.get('VERCEL'):
        from dotenv import load_dotenv

        project_root = Path(__file__).resolve().parent
        load_dotenv(project_root / '.env.local', override=False)
        load_dotenv(project_root / '.env', override=False)

    if os.environ.get('VERCEL'):
        os.environ['DJANGO_SETTINGS_MODULE'] = 'config.settings.production'
    else:
        os.environ.setdefault(
            'DJANGO_SETTINGS_MODULE',
            'config.settings.development',
        )
    try:
        from django.core.management import execute_from_command_line
    except ImportError as exc:
        raise ImportError(
            'Could not import Django. Are you sure it is installed and available on your PYTHONPATH environment variable?'
        ) from exc
    execute_from_command_line(sys.argv)


if __name__ == '__main__':
    main()
