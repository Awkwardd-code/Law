# Dependency Policy

## Current manifests and environment

- `requirements.txt` includes `requirements/base.txt`.
- `requirements/base.txt` declares Django, django-environ, Django REST
  Framework, PyMongo, Pillow, django-cors-headers, python-dotenv, and Gunicorn.
- `requirements/development.txt` includes base requirements plus pytest,
  pytest-django, coverage, flake8, black, and isort.
- `requirements/production.txt` includes base requirements plus Gunicorn and
  WhiteNoise. Gunicorn is therefore declared twice across the requirement
  chain.
- The inspected environment is Python 3.14.5, Django 5.2.17, DRF 3.18.1, and
  PyMongo 4.18.1. It also contains `mysqlclient`, which is not declared in the
  project requirement files.
- The project has no Node package manifest or frontend dependency tree.

This is an inventory of the current environment, not a recommendation to
freeze or upgrade it. No package was installed, removed, or changed during
preparation.

## Rules for future changes

1. Reuse Django, DRF, PyMongo, Pillow, and Python's standard library where they
   meet the requirement.
2. Add a dependency only when an approved feature cannot be implemented safely
   with the existing stack. Record purpose, alternatives considered, license,
   maintenance status, compatibility, and security update plan.
3. Ask before adding an external service SDK, payment package, rich-text
   editor, schema generator, or frontend build system.
4. Change the appropriate requirement file only; keep `requirements.txt` as
   the compatibility entry point unless the project explicitly replaces it.
5. Avoid silently adding dependencies merely because a package is present in
   the current developer environment.
6. Install/restore dependencies only after a manifest change or a confirmed
   missing-dependency failure.
7. Run focused tests and Django checks after a dependency change. Review
   transitive dependencies and licensing before production use.
8. Do not place credentials or private package sources in requirement files,
   examples, test fixtures, or logs.

## Existing follow-up items

- Remove or justify the duplicate Gunicorn declaration in a separately
  approved dependency cleanup.
- Confirm whether WhiteNoise is intended; it is declared for production but
  is not currently configured in Django middleware.
- Do not assume MySQL support from `mysqlclient` in the environment. The
  project manifests and settings currently describe SQLite plus MongoDB.
- Decide whether a lock/constraints file is required for deployment
  reproducibility before adding one.
- Avoid adding dependencies while the backend/auth requirements remain under
  review.
