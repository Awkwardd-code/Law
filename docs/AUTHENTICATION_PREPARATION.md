# Authentication Preparation

## Status

Authentication is not ready for production use. This document records the
existing scaffold and a safe implementation sequence. It does not implement
login, registration, password reset, email verification, logout, roles, or
authorization.

## Existing code

- `apps/accounts/models.py` defines an `AbstractUser` compatibility model with
  `managed = False`, `email` and profile fields.
- `apps/accounts/backends.py` looks up account documents through
  `UserRepository`, checks Django password hashes, and constructs a user object.
- `config/settings/base.py` configures that backend and Django's
  `ModelBackend`, sets `AUTH_USER_MODEL`, and uses DRF SessionAuthentication
  and BasicAuthentication defaults.
- Account views are `TemplateView` classes. They render templates but do not
  handle POST submissions.
- Account form classes, service methods, and selectors are incomplete.
- `/login/`, `/register/`, `/forgot-password/`, `/reset-password/`, and
  `/logout/` have compatibility counterparts under `/accounts/`.
- Verification and change-password URL patterns currently use placeholder
  `lambda request: None` views.
- Browser JavaScript performs only local validation and displays clearly
  labeled demonstration states. No account is created, authenticated, updated,
  or emailed.

## Gaps and risks to resolve

1. **Persistence:** the backend expects MongoDB user documents, while Django
   also has an unmanaged user model and a configured SQLite database. Decide
   which store is authoritative before changing user persistence.
2. **User lifecycle:** define the actual account identifier, unique fields,
   password-hash storage, activation/verification status, disable/delete
   policy, and profile fields.
3. **Roles:** the registration UI offers reader/contributor-style profile
   types, while the compatibility model and Mongo backend still default to the
   legacy `student` role. That value was left unchanged to avoid changing
   authentication behavior during the EdTech removal. Define product roles
   before exposing them.
4. **Session strategy:** choose Django session auth, token auth for API clients,
   or a deliberate split. Do not treat DRF's current defaults as a finalized
   security decision.
5. **Failure behavior:** repository failures must be distinguishable from
   invalid credentials and unknown users without leaking account existence.
6. **Email and recovery:** the shared email helper exists but has no discovered
   application call sites; token storage, expiry, replay prevention, and
   delivery failures are undefined.
7. **Authorization:** dashboards currently render without an authentication
   gate. Preview role labels and client-side controls provide no security.

## Recommended implementation order (requires explicit authorization)

1. Confirm persistence and user/session strategy.
2. Define role/permission matrix and account lifecycle.
3. Define server-side forms/serializers and expected error responses.
4. Implement registration and login with password hashing, CSRF/session
   protections, throttling, and safe failure messages.
5. Add email verification and password reset with expiring, single-use tokens.
6. Protect member and administrative routes; enforce object ownership and
   staff/editor/moderator capabilities on the server.
7. Add tests for invalid input, inactive accounts, duplicate accounts,
   session lifecycle, reset token expiry/replay, and role boundaries.
8. Connect the existing UI one flow at a time; retain accessible pending,
   success, and error states.

## Required tests before release

- Anonymous users cannot access protected member or editorial actions.
- Users can access only their own profile and private workspace records unless
  an explicitly granted staff permission applies.
- Editors/moderators/admins receive only approved capabilities.
- Passwords are never stored or logged in plaintext.
- Password reset/verification links expire and cannot be reused.
- CSRF, session-cookie, redirect, throttling, and account-enumeration behavior
  is covered.
- Storage/email outages produce explicit safe failures and are observable in
  logs without leaking secrets or credentials.

No authentication behavior should be changed until the user explicitly
authorizes that implementation phase.
