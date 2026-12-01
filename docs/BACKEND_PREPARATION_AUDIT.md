# Backend Preparation Audit

## Scope and guardrails

This audit covers the current Django project structure, settings, URL routing,
MongoDB helpers, account flows, frontend forms, dependency manifests, deployment
notes, and existing tests. The contents of `.env` were not read or exposed; only
the names of configured variables were inspected. No dependency was installed,
no database was initialized, and no authentication or business behavior was
changed.

## Executive summary

Law Anweshon has a substantial Django-template frontend for legal articles,
contributors, and a global community, plus member and admin dashboard previews.
Those dashboards and most forms are explicitly demonstrations backed by static
JavaScript data and browser storage. The project is not yet a functional
publishing backend.

The project already has feature-oriented Django apps, API URL modules, MongoDB
helpers, and service/selector/repository module names. Their implementation is
uneven: many are TODO stubs, API routes point at placeholder callables, and
there is no agreed end-to-end persistence path for articles or community data.
The most important preparation task is to document and resolve the persistence
boundary before implementing models, migrations, or collections.

## Current runtime and baseline

- The inspected environment is Python 3.14.5, Django 5.2.17, Django REST
  Framework 3.18.1, and PyMongo 4.18.1.
- `python manage.py check` passes with no reported issues.
- `python manage.py test` passes all 22 tests.
- During the test run, an account-backend test attempted an unmocked MongoDB
  username lookup after its email lookup returned no result. MongoDB was not
  listening on the default local address, so PyMongo logged a connection
  failure; the test still passed. The suite therefore does not demonstrate a
  live MongoDB integration.
- The project routes its public pages, Django admin, member dashboard,
  admin-preview dashboard, feature-app URLs, and `/api/` under one Django URL
  configuration. A local server can serve these routes together on
  `127.0.0.1:8010`.
- At audit time, port 8010 was free. Existing runserver processes were present
  on ports 8000 and 8016; they were not stopped because their ownership was not
  established by this audit.

## Architecture and product alignment

- The active product direction is a legal publishing and community website.
  `apps/pages` and `apps/legal_resources` provide the closest matching public
  page boundaries.
- `apps/courses`, `apps/assignments`, `apps/instructors`, `apps/students`,
  `apps/payments`, and course-review code are EdTech-oriented legacy/product
  areas. They remain installed and routed. Do not remove or repurpose them
  without an explicit product decision.
- `apps/dashboard` contains the member workspace preview. The separate
  `/admin-dashboard/` is a custom mock admin preview; `/admin/` remains Django's
  built-in admin.
- `setup_anweshon.py` is a legacy generator, not the current source of truth.
  It contains stale generated settings/routes and writes a custom
  `templates/admin/base.html`, which can collide with Django admin templates.
  Do not rerun it as part of normal development.

## Backend readiness findings

### Routing and APIs

- `config/urls.py` exposes public pages, duplicate-compatible top-level and
  `/accounts/` authentication page routes, feature-app routes, both dashboard
  experiences, and `/api/`.
- `/api/v1/` has URL groups for auth, dashboard, courses, instructors,
  students, assignments, legal resources, notifications, payments, reviews,
  contact, and schema. These groups are scaffolding, not working API views.
- Numerous API and feature-app URL patterns use `lambda request: None`.
  Django requires an `HttpResponse`; requesting such a route can fail at
  runtime. These are not functioning endpoints and must not be presented as
  implemented APIs.
- DRF defaults are configured, but the placeholder callables do not pass
  through DRF views, serializers, authentication, or permission checks.

### Authentication and forms

- `apps/accounts` contains an unmanaged Django `User` compatibility model and a
  MongoDB authentication backend. Account views are `TemplateView` pages;
  login, registration, password reset, logout, email verification, and
  profile mutations are not implemented.
- The login/register/forgot/reset HTML forms are intercepted by JavaScript and
  show demo messages. They do not authenticate, create accounts, send email,
  or change passwords. Several account routes are duplicated for compatibility.
- `ContactForm` and several other Django form classes are empty stubs. The
  contact page validates and simulates success in the browser; it has no
  backend action. The newsletter form is also a frontend-only demonstration.
- Member dashboard actions and content use mock data in `static/js/` and
  browser `localStorage`. Admin-preview actions use mock data and
  `sessionStorage`. Neither dashboard enforces authorization or persists to
  the application database.
- The public article directory and article detail page render sample content.
  The article search/filter UI is client-side. The home search submits a `q`
  query to `/articles/`, but the list view does not currently use that query.

### Persistence and integrations

- The README declares MongoDB via PyMongo as the intended business-data store.
  Actual Django `DATABASES['default']` is SQLite, while MongoDB is accessed
  directly through `apps/common/database/`.
- Most feature apps declare Django ORM models, while `MIGRATION_MODULES`
  disables migrations for the project apps. The user model is additionally
  `managed = False`. This leaves the boundary between ORM-managed framework
  data and MongoDB business data unclear; no schemas or collections were
  created during this audit.
- MongoDB collection constants and indexes are primarily EdTech-oriented.
  Article-author publishing, categories/topics, subscriptions, community
  interactions, and moderation do not have a complete persistence workflow.
- `BaseRepository` provides generic MongoDB operations and repositories for
  user/course/assignment/resource/enrollment/notification/review/payment data.
  Only `UserRepository` is used by application code found in this audit.
  Repository methods often log database errors and return `None`, `[]`, or
  `False`, which can make a database failure look like a normal empty result.
- `initialize_database()` is not called by project startup. The existing
  MongoDB architecture tests cover ObjectId serialization and mocked auth
  behavior, not a live database.
- The Cloudinary wrapper currently returns example placeholder URLs rather
  than uploading or deleting assets, and no call sites were found. The email
  service uses Django email, but no application call sites were found.

## Configuration and dependencies

- Settings read `os.environ` directly. Neither `django-environ` nor
  `python-dotenv` is used to load a local `.env` file.
- `.env` is ignored by Git. A root `.env.example` is absent, despite being
  referenced by the README; an old copy exists only inside the legacy
  generator.
- The base settings contain a placeholder fallback secret key. Production
  settings enable HTTPS redirect and secure session/CSRF cookies, but still
  inherit host and secret defaults and do not finish production hardening.
- `deployment/.env.production.example` describes MySQL variables, while the
  current settings and deployment notes describe MongoDB. Deployment docs are
  TODOs, and the production setup has not been validated.
- Python dependencies are declared in `requirements/base.txt`,
  `requirements/development.txt`, and `requirements/production.txt`. Gunicorn
  is duplicated between base and production requirements. The inspected
  environment also has `mysqlclient`, which is not declared in these manifests
  and is not evidence that MySQL is supported.
- No dependencies were installed or changed during this task.

## Priority risks and decisions

1. **Persistence boundary:** confirm whether MongoDB remains the business store
   and which data Django's SQLite database owns before designing schemas.
2. **API behavior:** replace or remove placeholder `None`-returning callables
   only when API contracts are approved; keep current URLs documented meanwhile.
3. **Authentication scope:** do not implement account behavior until the user
   explicitly authorizes it. Decide session/authentication and contributor
   roles first.
4. **Publishing domain:** define article, author, topic, review, and community
   workflows before adding database structures.
5. **Configuration and deployment:** decide how local environment variables
   are loaded and reconcile the MongoDB/MySQL deployment examples before
   production setup.
6. **Legacy EdTech scope:** retain its code until an explicit keep, migrate, or
   remove decision is made.

## Preparation conclusion

The safest next step is documentation and incremental, testable preparation.
Keep the existing frontend and route compatibility; do not create migrations,
MongoDB collections, seed data, real auth, or production integrations during
this preparation phase. See the architecture, roadmap, frontend mapping,
authentication, database, and dependency documents alongside this report.

## Follow-up: EdTech scope decision

On 2026-11-29, the user confirmed removal of the full legacy EdTech feature
set. The course, instructor, student, assignment, payment, and course-review
apps and their routes, API groups, templates, media placeholders, and
EdTech-only email helpers were removed. The shared `student` role default in
the account compatibility code was deliberately left unchanged because
authentication behavior remains out of scope.
