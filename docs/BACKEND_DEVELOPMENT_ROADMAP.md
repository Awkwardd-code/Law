# Backend Development Roadmap

## Operating constraints

This roadmap is staged so each backend increment can be reviewed and verified.
It does not authorize implementation of authentication, database schemas,
production data, payment processing, or external integrations. Do not add
dependencies without explicit approval. Keep the existing UI and route paths
working while replacing demo behavior gradually.

## Phase 0: Resolve product and architecture decisions

Before creating persistent models or collections, confirm:

- Whether MongoDB is the business-data store and SQLite is only for Django
  framework tables, or whether the app should use the Django ORM for business
  data.
- The ownership and lifecycle of accounts, authors, editors, moderators, and
  community members.
- The publishing workflow and states: draft, submitted, revision requested,
  approved, scheduled, published, rejected, archived.
- Which deployment environment is supported and how secrets/environment
  variables are injected.

The legacy EdTech feature set has since been removed at the user's direction;
do not restore it without a new product decision.

**Exit check:** decisions are recorded in the architecture/database docs and
approved before schema work.

## Phase 1: Stabilize development and configuration

- Keep all routes under the existing Django project and use one local server:
  `python manage.py runserver 127.0.0.1:8010`.
- Choose a safe, explicit local environment-loading convention. Do not silently
  load or expose secrets.
- Remove placeholder production defaults only through an approved settings
  change; production must fail safely when required configuration is absent.
- Reconcile deployment examples with the selected database and static/media
  strategy.
- Establish explicit behavior for unimplemented routes (for example, an
  intentional not-implemented response) only after confirming compatibility
  expectations.

**Exit check:** Django system checks and tests pass from a documented clean
environment; missing integrations are explicit rather than disguised as
success.

## Phase 2: Define persistence boundaries

- Select one persistence path for business data and document the boundary
  between that store and Django's framework tables.
- Agree identifier formats, timestamps, slug uniqueness, deletion/retention,
  index/query expectations, pagination, and test-data policy.
- Draft domain records and relationships outside production first; do not
  generate migrations or initialize collections until explicitly authorized.
- Add repository/query tests using a controlled test store or mocks; avoid
  dependence on a developer's live database.

**Exit check:** the selected persistence approach has reviewed domain
definitions and deterministic tests.

## Phase 3: Authentication and authorization (approval required)

- Implement accounts only after explicit user instructions.
- Decide on Django sessions versus token/API authentication and keep browser
  forms, DRF defaults, CSRF, and session behavior consistent.
- Define roles and permissions for readers, contributors, editors, moderators,
  and administrators.
- Add server-side validation, secure password lifecycle flows, email
  verification/reset token handling, throttling, and tests.
- Keep authorization enforcement server-side; dashboard visibility is not
  access control.

**Exit check:** route-level and object-level tests prove unauthenticated,
member, contributor, editor, moderator, and admin access boundaries.

## Phase 4: Core publishing workflow

- Implement article, author, and topic read models and public listing/detail
  queries.
- Connect public article search and filters to server-side query parameters.
- Implement contributor draft creation/editing and editorial submission,
  review, revision, scheduling, and publication as separate service actions.
- Validate article content, references, slug, cover image metadata, and status
  transitions on the server.
- Keep the client editor preview, but replace local-only persistence only when
  API contracts and auth are approved.

**Exit check:** end-to-end tests cover a contributor draft through a published
article, including rejected or revision-requested transitions.

## Phase 5: Community and reader features

- Add approved persistence and endpoints for bookmarks, following, reading
  history, notifications, comments/discussions, reports, contact requests, and
  newsletter subscriptions.
- Define privacy, consent, moderation, retention, and abuse-report handling
  before collecting personal or sensitive data.
- Do not use sample dashboard records as production defaults.

**Exit check:** each feature has authorization, validation, and data-retention
tests plus explicit empty/error states.

## Phase 6: Administrative workflows

- Keep the custom `/admin-dashboard/` preview separate from Django `/admin/`.
- Replace mock admin state one workflow at a time with protected server-side
  views or APIs.
- Implement audit records for consequential editorial, moderation, and role
  changes only after actor/action/retention rules are defined.
- Do not imply that current preview roles enforce access.

**Exit check:** admin actions are permission-tested and auditable; preview
states are not mistaken for persisted records.

## Phase 7: External services and deployment

- Implement email and media integrations only after account, storage, and
  failure semantics are approved. Cloudinary currently returns placeholder
  results.
- Keep payments out of scope unless the product requires them; no gateway
  implementation or payment dependency is currently authorized.
- Complete deployment hardening, static asset serving, HTTPS, allowed hosts,
  secret management, backups, logging, and health checks for the chosen host.

**Exit check:** staging deployment is reproducible and verified without
production credentials or production data in tests.

## Per-change completion checklist

1. Keep the change limited to one domain capability.
2. Add focused tests for the introduced behavior and relevant failure paths.
3. Run `python manage.py check` and the relevant test selection; run the full
   suite before integrating cross-domain work.
4. Verify route compatibility, CSRF/auth behavior, and mobile frontend
   interactions where affected.
5. Update the frontend/backend map and architecture docs when contracts
   change.
6. Never silently convert a dependency, database, or external-service failure
   into an empty or successful result.
