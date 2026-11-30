# Frontend / Backend Mapping

## Current state

The public pages are Django templates, but much of the displayed content is
sample markup. The member dashboard is generated from
`static/js/dashboard-data.js` and persisted in browser `localStorage`; the
custom admin preview uses `static/js/admin-data.js` and browser `sessionStorage`.
These records are not application data and must not be used as initial
production data.

The routes shown below identify current navigation and possible future
contracts. Candidate API paths are proposals only; current API URL handlers are
placeholders.

## Page and data mapping

| Frontend area | Current route and behavior | Backend data/workflow needed |
|---|---|---|
| Home and featured content | `/`; static featured article/topic cards. | Published article/topic selectors and editorial feature configuration. |
| Article directory | `/articles/`; static sample cards with client-side filtering. | Published article query, topic/jurisdiction filters, sort, pagination, and search. |
| Article detail | `/articles/<slug>/`; template currently renders the same sample detail. | Published article lookup by slug, author/topic relations, citations, and not-found handling. |
| Authors and topics | `/authors/`, `/topics/`; presentation pages and client-side search. | Public author and topic listings, profiles, counts, and visibility rules. |
| Community | `/community/`; frontend content and interactions. | Approved discussion/comment, follow, report, moderation, and notification workflows. |
| Member workspace | `/dashboard/...`; static sample state; no authentication gate. | Authenticated member queries and writes for articles, profile, bookmarks, history, follows, settings, and notifications. |
| Admin preview | `/admin-dashboard/...`; mock article/member/editorial data. | Protected editorial, moderation, members, newsletter, settings, and audit workflows. |
| Django admin | `/admin/`; framework admin. | Register approved, persistent models only after the data strategy is resolved. |

## Form and interaction mapping

| UI | Current input / interaction | Current behavior | Future backend contract (not implemented) |
|---|---|---|---|
| Home search | `q` query on `/articles/`. | GET navigation works; article list view ignores `q`. | Search published article title, excerpt, body, author, and topic; validate and paginate query. |
| Article directory search/filter | Search, topic, jurisdiction, sort controls. | Browser filters the sample article cards. | GET `/api/v1/legal-resources/` or an approved article endpoint with `q`, `topic`, `jurisdiction`, `sort`, and pagination. |
| Newsletter | Email input; no `name`, form action, or method. | `data-demo-form` prevents submission and displays a preview message. | A consent-aware subscription endpoint and confirmation flow; route/schema require approval. |
| Contact | `name`, `email`, `subject`, `inquiry_type`, `message`, `privacy`. | JavaScript validates fields and simulates success; no request is sent or saved. | Existing API route placeholder is `/api/v1/contact/`; validate, rate-limit, persist/send, and return explicit success/error. |
| Login | `email`, `password`, `remember`. | JavaScript validates then displays a demo response; no login/session. | Existing candidate route `/api/v1/auth/login/` or approved Django session form. |
| Registration | `full_name`, `email`, `username`, `profile_type`, `password`, `confirm_password`, `terms`. | JavaScript-only validation and demo response; no account created. | Existing candidate route `/api/v1/auth/register/`; server validation, account creation, and verification only after auth approval. |
| Forgot password | `email`. | Shows a simulated confirmation; no email is sent. | Existing candidate `/api/v1/auth/forgot-password/`; non-enumerating response and expiring token workflow. |
| Reset password | `password`, `confirm_password`. | Shows a simulated success; password is unchanged. | Existing candidate `/api/v1/auth/reset-password/`; validate token, update hash, revoke relevant sessions. |
| Article editor | Title, excerpt, category, jurisdiction, publication type, tags, rich content, cover image. | Generated in dashboard JS. Draft/save/submit actions are demo-only; selected cover image is preview-only and not uploaded. | Authenticated draft create/update, status transition, file upload, and editorial review contracts. |
| Member profile/settings | Profile fields, visibility, notification, and security controls. | Browser state only. | Authenticated profile and preference APIs with field-level authorization. |
| Bookmarks/following/history | Save, follow, and history actions. | Local state only. | Idempotent member-owned relation endpoints and privacy-aware history operations. |
| Admin editor/settings | Article, topic, author, member, editorial, community, campaign, role, and settings actions. | Preview state only; roles are descriptive and not enforced. | Staff-only actions, validation, audit policy, and server-side authorization. |

## Current URL compatibility

- Public articles use `/articles/` and `/articles/<slug>/`.
- Account pages are available under both top-level paths (for example,
  `/login/`) and `/accounts/` aliases.
- API URL groups are under `/api/v1/`.
- Member workspace routes are under `/dashboard/`; the custom admin preview is
  under `/admin-dashboard/`; Django admin is `/admin/`.

Preserve these paths and existing template reverse names while backend
contracts are developed. Avoid changing form actions or switching a demo form
to a real request until the endpoint, error display, CSRF behavior, and
authorization are ready together.

## Integration checklist for each future form

1. Define one request/response contract and an explicit endpoint owner.
2. Validate on the server even when client-side validation exists.
3. Use Django CSRF protection for cookie-authenticated browser writes.
4. Return field errors in a stable shape and preserve entered values.
5. Disable duplicate submissions and expose pending, success, and failure
   states accessibly.
6. Confirm the data is persisted and authorized; do not report success for a
   browser-only preview.
7. Cover valid, invalid, unauthenticated, forbidden, unavailable-storage, and
   duplicate-submit cases in tests.
