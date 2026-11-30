# Database Preparation

## Current configuration

- The project README declares MongoDB via PyMongo as the intended business-data
  store.
- `config/settings/base.py` configures SQLite as Django's default database.
- `apps/common/database/` opens MongoDB connections directly and provides
  collection constants, ObjectId conversion/serialization, indexes, and
  generic repositories.
- `initialize_database()` pings MongoDB and creates indexes only when called;
  it is not called during project startup.
- `MIGRATION_MODULES` disables migrations for the project apps. The
  compatibility `accounts.User` model is also `managed = False`. Other app
  models are Django ORM model declarations, but no coherent ORM migration
  workflow is configured for them.
- No local MongoDB server was listening during the baseline tests. Existing
  tests mock parts of authentication and do not verify live database behavior.

This is an unresolved persistence boundary, not a reason to create a schema
now. Keep Django framework tables and business records clearly separated in
future work.

## Existing MongoDB helpers

`COLLECTIONS` now covers users, legal resources, resource categories/tags and
downloads, notifications/preferences, contact messages, and site/admin
settings. It does not yet define a complete publishing/community persistence
workflow.

`BaseRepository` and specialized repositories cover common CRUD operations.
The only application call sites found use `UserRepository` from the account
backend. Repository methods log PyMongo failures but often return an empty or
false-like value, which can conflate an unavailable database with a missing
record. `test_connection()` also returns a boolean. Decide on explicit
error/result semantics before relying on these helpers for user-facing
workflows.

## Domain coverage to decide before schema work

| Domain | Current representation | Preparation needed |
|---|---|---|
| Accounts and author profiles | Mongo user repository/backend scaffold; Django compatibility model. | Choose identity, profile ownership, roles, and persistence authority. |
| Articles | `LegalResource` ORM declaration and sample templates; Mongo collection constant/repository. | Define article content, author, topic, citations, status, slug, and editorial history. |
| Topics/categories/tags | ORM declarations and static frontend values. | Define canonical taxonomy and safe rename/archive behavior. |
| Editorial submissions | Dashboard sample states only. | Define permitted status transitions, reviewer assignment, and revision history. |
| Reader community | Browser demo state and static templates. | Define bookmarks, follows, comments/discussions, reports, moderation, and privacy. |
| Contact/newsletter | ORM contact-message stub and frontend-only forms. | Define consent, retention, abuse limits, and notification/delivery behavior. |
| Uploads | Django `ImageField`/`FileField` declarations and placeholder Cloudinary wrapper. | Choose storage provider, validation, access controls, cleanup, and metadata lifecycle. |
| Payments and legacy EdTech | Removed from the active project at the user's direction. | Do not recreate these domains without a new product decision. |

These are domain areas, not proposed schemas. No collection, table, migration,
index, or production data should be created during the preparation phase.

## Decisions required before implementation

1. Confirm MongoDB versus Django ORM for each business domain and document the
   boundary for Django auth, sessions, and admin.
2. Choose identifier formats and conversion rules; current Mongo helpers use
   ObjectId while several ORM route converters use integer IDs.
3. Define UTC timestamp, slug uniqueness, soft-delete/retention, and audit
   conventions.
4. Identify expected query patterns, pagination, indexes, and uniqueness
   constraints before implementing repository methods.
5. Define transactions and consistency needs for editorial status changes,
   user/account operations, and cross-domain relationships.
6. Establish deterministic test databases/collections and fixture policy.
   Test-only records must never be treated as production seed data.
7. Define backup, restore, migration, and rollback procedures before
   deployment.
8. Resolve environment loading: settings currently read process environment
   directly and do not load `.env`.

## Safe database implementation checklist

- Test connection/configuration independently from schema initialization.
- Never create or drop production collections/tables implicitly at app startup.
- Keep persistence access behind feature-owned repositories/selectors.
- Validate input before persistence and serialize ObjectId/date values at the
  boundary.
- Distinguish not-found, validation, conflict, and storage-unavailable results.
- Add integration tests against an isolated test database only after the
  persistence choice is approved.
- Redact connection strings and credentials from logs and diagnostics.
