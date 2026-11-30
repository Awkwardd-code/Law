# Project Architecture

## Purpose and current status

Anweshon is intended to be a legal publishing and global community platform.
The current implementation is a Django-template frontend with static demo
content, mock dashboards, and partial backend scaffolding. This document maps
the existing project and records a modular direction without moving files or
changing runtime behavior.

## Runtime shape

```text
Browser
  -> Django URL configuration (config/urls.py)
     -> public pages and article templates
     -> account page templates
     -> member workspace preview
     -> custom admin-dashboard preview
     -> Django built-in admin
     -> API v1 URL groups (scaffolding only)
```

All of these route groups can be served by one Django development server on
`127.0.0.1:8010`. There is no separate API server in the project.

## Existing module responsibilities

| Area | Existing location | Current responsibility and state |
|---|---|---|
| Project settings and root routes | `config/` | Django settings, WSGI/ASGI entry points, and all URL inclusion. |
| Shared helpers | `apps/common/` | MongoDB connection/repositories, email, Cloudinary, validators, permissions, and helpers; several are incomplete. |
| Public pages | `apps/pages/` | Home, contact, community, author/topic, FAQ, and policy page views/templates. Mostly presentation-only. |
| Article presentation | `apps/legal_resources/` | Article list/detail routes and ORM model declarations. The current pages display sample content. |
| Accounts | `apps/accounts/` | Account templates, unmanaged Django compatibility user model, and a MongoDB auth backend scaffold; workflows are not implemented. |
| Member workspace | `apps/dashboard/` | Member dashboard routes and mock admin-dashboard views. Most interactive data is client-side. |
| API | `api/v1/` | Versioned route groups. Current route handlers are placeholders, not API views. |
| Templates and assets | `templates/`, `static/` | Django templates, CSS, browser-side demo data, and UI interactions. |

## URL map

| Prefix | Owner | Notes |
|---|---|---|
| `/` | `apps/pages/` | Public landing and informational pages. |
| `/articles/` | `apps/legal_resources/` included by `apps/pages/urls.py` | Article directory/detail presentation; list query is not backed by a data selector. |
| `/login/`, `/register/`, etc. | `apps/accounts/` views | Compatibility aliases for account pages. |
| `/accounts/` | `apps/accounts/urls.py` | Existing account page aliases plus unfinished verify/change-password routes. |
| `/dashboard/` | `apps/dashboard/` | Member workspace mock. |
| `/admin-dashboard/` | `apps/dashboard/admin_urls.py` | Custom admin preview; not Django's admin and not an authorization boundary. |
| `/admin/` | Django admin | Framework admin site. |
| `/api/v1/` | `api/v1/` | URL grouping scaffold; route handlers are not functional endpoints. |

Preserve these paths unless a separately approved route migration includes
compatibility redirects and updated reverse lookups. Do not add URL namespaces
or rename routes casually: current templates and tests reverse unnamespaced
route names.

## Intended modular dependency direction

For future backend work, keep feature-specific behavior within its owning app:

```text
URL -> thin view -> form/serializer validation -> service/use case
    -> selector/repository -> approved persistence adapter
    -> external integration (only where needed)
```

- Views should translate HTTP input/output and must not contain business rules.
- Forms or serializers should validate untrusted input at the boundary.
- Services should coordinate writes and domain workflows.
- Selectors should express read queries; repositories/adapters should own
  persistence mechanics.
- Templates and static JavaScript should not access the database directly.
- Shared code belongs in `apps/common/` only when more than one feature needs
  the same stable behavior; avoid a new monolithic module.

This is a target boundary, not a claim that the current code follows it
consistently. Do not choose an ORM or MongoDB implementation in an app until
the persistence decision in [Database Preparation](DATABASE_PREPARATION.md)
has been confirmed.

## Product boundary

The active product direction is publishing and community, not an EdTech LMS.
The legacy course, student, instructor, assignment, payment, and course-review
apps, routes, API groups, and templates were removed after the user confirmed
that scope. Do not reintroduce those modules without a new product decision.

## Runtime and configuration ownership

- `manage.py` loads local `.env`/`.env.local` files and defaults to development
  settings; on Vercel it selects production settings unless explicitly
  configured otherwise.
- `config/wsgi.py` and `config/asgi.py` default to production settings.
- Production settings require a strong environment-provided secret and
  configured allowed hosts, enable HTTPS/security headers and secure cookies,
  and use WhiteNoise's manifest static storage for local production-mode
  serving. Vercel collects and serves static assets from its CDN.
- The default Django database is SQLite. MongoDB helpers connect directly via
  PyMongo. Neither SQLite nor Vercel's function filesystem is a production
  persistence option.
- `initialize_database()` is an explicit helper and is not part of startup.
- Vercel deployment instructions are in `deployment/README.md`. The public
  presentation can be deployed, but account, publishing, community, and
  dashboard workflows remain previews without durable persistence.

See the [audit](BACKEND_PREPARATION_AUDIT.md) for known gaps and the
[roadmap](BACKEND_DEVELOPMENT_ROADMAP.md) for gated next steps.
