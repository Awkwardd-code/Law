# Project documentation

## Backend preparation

- [Backend preparation audit](BACKEND_PREPARATION_AUDIT.md): current-state
  findings, test baseline, and readiness risks.
- [Project architecture](PROJECT_ARCHITECTURE.md): current modules, URL layout,
  and the intended modular dependency direction.
- [Backend development roadmap](BACKEND_DEVELOPMENT_ROADMAP.md): gated,
  incremental implementation phases and acceptance checks.
- [Frontend/backend mapping](FRONTEND_BACKEND_MAPPING.md): existing forms,
  browser interactions, routes, and candidate backend contracts.
- [Authentication preparation](AUTHENTICATION_PREPARATION.md): current auth
  scaffolding and decisions required before implementation.
- [Database preparation](DATABASE_PREPARATION.md): current SQLite/MongoDB
  split, existing persistence helpers, and decisions required before schema
  work.
- [Dependency policy](DEPENDENCY_POLICY.md): current manifests and rules for
  keeping the environment dependency-light.

These documents describe preparation and current behavior. They do not mean
that authentication, API endpoints, persistence, uploads, or deployment are
implemented.
