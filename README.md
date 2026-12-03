# Law Anweshon

Law Anweshon is a legal publishing and community website for accessible articles,
contributor perspectives, and global discussion. The repository contains a
Django-rendered frontend, a MongoDB-backed account system, and preview member/admin
dashboards. Publishing, community, and contact workflows are not connected to
persistent application data.

## Run the local site

Create a local environment file and install the development dependencies:

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
python -m pip install -r requirements/development.txt
python manage.py check
python manage.py test
npm install
```

All Django entry points load `.env.local` first, then `.env`, without
overriding variables already in the process environment. Put local settings
and credentials in your ignored `.env`; keep the example file as a template.
The development settings are selected by default. To use another settings
profile, set `DJANGO_SETTINGS_MODULE` in `.env` or the process environment.
Public pages, account workflows, preview dashboards, Django admin, and the `/api/`
URL tree share this Django server. Run `npm run mailer:dev` in one terminal and
`python manage.py runserver 127.0.0.1:8010` in another; both processes read the
same SMTP values from `.env`.

## Authentication setup

Credential registration and login, email verification, password recovery, and
Google sign-in are implemented under `/register`, `/login`, `/forgot-password`,
and `/auth/google`. Users and one-time auth challenges are stored in MongoDB.
Set the `MONGODB_URI` and `MONGODB_DATABASE` environment variables before using
these flows.

Verification and password-reset mail is sent by Nodemailer through SMTP. For
Gmail, use a Gmail app password (not the normal account password) and configure
`EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD`, `EMAIL_HOST=smtp.gmail.com`,
`EMAIL_PORT=587`, `EMAIL_USE_TLS=True`, and `DEFAULT_FROM_EMAIL`. The sender must
be the authenticated Gmail address or an alias authorized by that account.
Run `npm run mailer:verify` to test SMTP authentication without sending an
email. The local Nodemailer listener accepts requests only from loopback.
The protected Vercel function uses Django's strong `SECRET_KEY` to authorize
internal mail requests unless `NODEMAILER_SHARED_SECRET` is explicitly set.
`NODEMAILER_URL` is inferred from `VERCEL_URL` or the configured Vercel domain
there and defaults to the local listener during development.
Registration codes expire after five minutes; password-reset links are single-use
and expire after thirty minutes.

Google sign-in stays hidden until both `GOOGLE_OAUTH_CLIENT_ID` and
`GOOGLE_OAUTH_CLIENT_SECRET` are set. Create a Google OAuth web client and add
the exact callback URL `/auth/google/callback` for each hostname you use. When
Google requires one fixed callback, set `GOOGLE_OAUTH_REDIRECT_URI` to that URL
and ensure the application is accessed at the same hostname during the flow.
OAuth uses state validation and PKCE. The credentials belong only in the ignored
local `.env` or the deployment platform's secret settings.

Successful web and API sessions expire after seven days. Local development uses
Django's SQLite session backend; run `python manage.py migrate` locally. Production
uses the MongoDB session store so Vercel's ephemeral filesystem is not used for
login sessions. Protect the MongoDB session collection as production data.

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
- `apps/accounts/` contains the credential and Google OAuth flows, MongoDB
  authentication services, and account templates.
- `apps/dashboard/` contains a member workspace preview and a separate custom
  admin-dashboard preview. Their demo content is stored in browser storage.
- `api/v1/` contains versioned API routes; authentication endpoints are active,
  while other API groups remain scaffolding.
- `apps/common/` contains shared MongoDB, email-client, Cloudinary, and utility
  helpers. Django delegates outbound mail to the protected Nodemailer function.
  MongoDB Atlas stores authentication users and one-time auth tokens;
  other feature-area persistence workflows remain incomplete.
- The legacy EdTech feature set (courses, instructors, students, assignments,
  payments, and course reviews) has been removed from the active project.

The publishing, community, and dashboard data workflows remain previews;
deploying the presentation does not make those features persistent.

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
