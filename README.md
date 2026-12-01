# Law Anweshon

Law Anweshon is a legal publishing and community website for accessible articles,
contributor perspectives, and global discussion. The repository currently
contains a Django-rendered frontend, mock member/admin dashboards, and an
incomplete backend scaffold. Account, publishing, community, and contact
workflows are not connected to persistent application data.

## Run the local site

Create a local environment file and install the development dependencies:

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
python -m pip install -r requirements/development.txt
python manage.py check
python manage.py test
python manage.py runserver 127.0.0.1:8010
```

All Django entry points load `.env.local` first, then `.env`, without
overriding variables already in the process environment. Put local settings
and credentials in your ignored `.env`; keep the example file as a template.
The development settings are selected by default. To use another settings
profile, set `DJANGO_SETTINGS_MODULE` in `.env` or the process environment.
Public pages, preview dashboards, Django admin, and the `/api/` URL tree share
this Django server. API paths are scaffolding, not implemented endpoints.

## Deploy to Vercel

The project is configured for Vercel's Django/Python runtime and CDN static
file collection. See [Vercel deployment instructions](deployment/README.md)
for the required environment variables, local preview, and deployment checks.
The optional production settings reject missing/weak secrets and require hosts
from environment configuration; no production domain is embedded in the code.

## Current architecture

- `config/` contains Django settings, WSGI/ASGI entry points, and the root URL
  configuration.
- `apps/pages/` and `apps/legal_resources/` contain the public publishing
  pages and article presentation boundaries.
- `apps/accounts/` contains the account page templates, a MongoDB authentication
  backend scaffold, and related stubs. Real account workflows are not enabled.
- `apps/dashboard/` contains a member workspace preview and a separate custom
  admin-dashboard preview. Their demo content is stored in browser storage.
- `api/v1/` contains versioned URL group scaffolding.
- `apps/common/` contains shared MongoDB, email, Cloudinary, and utility
  helpers. MongoDB Atlas is the selected future business-data backend, but
  the persistence workflows are not implemented end to end.
- The legacy EdTech feature set (courses, instructors, students, assignments,
  payments, and course reviews) has been removed from the active project.

The account, publishing, community, and dashboard data workflows remain
previews; deploying the presentation does not make those features persistent
or production-functional.

## Dependencies and data

Python dependencies are declared in `requirements/base.txt`,
`requirements/development.txt`, and `requirements/production.txt`. Do not add
packages without an explicit need and approval.

MongoDB Atlas is the selected future business-data backend. The actual Django
default database remains SQLite, while feature-app ORM models and MongoDB
repositories coexist. No end-to-end publishing/community database schema or
production seed data is implemented.

## Project preparation documents

- [Backend preparation audit](docs/BACKEND_PREPARATION_AUDIT.md)
- [Project architecture](docs/PROJECT_ARCHITECTURE.md)
- [Backend development roadmap](docs/BACKEND_DEVELOPMENT_ROADMAP.md)
- [Frontend/backend mapping](docs/FRONTEND_BACKEND_MAPPING.md)
- [Authentication preparation](docs/AUTHENTICATION_PREPARATION.md)
- [Database preparation](docs/DATABASE_PREPARATION.md)
- [Dependency policy](docs/DEPENDENCY_POLICY.md)

Production deployment still requires configuring the Vercel project secrets,
domain hosts, and any required external integrations. Do not treat demo data
or browser-storage interactions as persistent application records.
