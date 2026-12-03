# Deploy to Vercel

## Vercel setup

1. Import the project into Vercel from its Git repository, or use the Vercel
   CLI from the project root. Vercel detects `manage.py` and the Django
   application in `config/asgi.py`/`config/wsgi.py`.
2. Keep the project root at the repository root. Vercel installs the runtime
   packages from root `requirements.txt` and automatically runs
   `collectstatic`, then serves collected files from its CDN. Production uses
   WhiteNoise's compressed manifest storage, which generates
   `staticfiles/staticfiles.json` from the separate `STATIC_ROOT` directory.
   Do not add a separate `collectstatic` build command or enable
   `WHITENOISE_USE_FINDERS`; Vercel must collect the manifest with the project's
   configured storage backend.
3. Configure these environment variables for Preview and Production:

   | Variable | Required value |
   |---|---|
   | `DJANGO_SETTINGS_MODULE` | `config.settings.production` |
   | `SECRET_KEY` | A unique random value of at least 50 characters. Generate one with `python -c "import secrets; print(secrets.token_urlsafe(64))"`. |
   | `VERCEL_PRIMARY_DOMAIN` | Optional primary production hostname, if required. |
   | `ALLOWED_HOSTS` | Comma-separated exact production/custom hostnames, e.g. `law.example.com,other.example.net`. Include every attached domain and any `www` alias you intend to serve; do not include schemes. The exact Vercel deployment host is added automatically when available. |
   | `CSRF_TRUSTED_ORIGINS` | Optional comma-separated HTTPS origins for custom domains, e.g. `https://law.example.com,https://other.example.net`. HTTPS origins for all `ALLOWED_HOSTS` entries are added automatically; any extra origins must also appear in `ALLOWED_HOSTS`. |
   | `MONGODB_URI` | Private MongoDB Atlas URI using a newly rotated database-user password. Required only for workflows using MongoDB. |
   | `MONGODB_DATABASE` | `anweshon` unless using a different database name. |
   | `EMAIL_HOST` | `smtp.gmail.com` |
   | `EMAIL_PORT` | `587` |
   | `EMAIL_USE_TLS` | `True` |
   | `EMAIL_HOST_USER` | Gmail account used for SMTP, if email is enabled. |
   | `EMAIL_HOST_PASSWORD` | Gmail app password, if email is enabled; store as a Vercel secret. |
   | `DEFAULT_FROM_EMAIL` | The sender address configured for the mail account. |
   | `NODEMAILER_SHARED_SECRET` | Random secret shared by Django and `/api/nodemailer`; required to authorize internal mail requests. Store as a Vercel secret. |
   | `NODEMAILER_URL` | Optional HTTPS endpoint override. Otherwise Django uses `https://$VERCEL_URL/api/nodemailer`. |
   | `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name, if uploads are enabled. |
   | `CLOUDINARY_API_KEY` | Cloudinary API key, if uploads are enabled. |
   | `CLOUDINARY_API_SECRET` | Cloudinary API secret, if uploads are enabled; store as a Vercel secret. |

   Never commit deployment secrets or put them in a public Vercel variable.
   The Nodemailer function is a Node.js Vercel Function at
   `/api/nodemailer`; it sends mail through the SMTP values above and rejects
   unauthenticated requests. Generate `NODEMAILER_SHARED_SECRET` with
   `python -c "import secrets; print(secrets.token_urlsafe(48))"` and set the
   same value in the Vercel project environment.
   The environment templates contain placeholders only. Do not copy their
   development `DEBUG` or local `ALLOWED_HOSTS` values into Production;
   production settings force `DEBUG=False` and validate production hosts.
   Django production settings keep `DEBUG=False`, enforce secure cookies and
   HTTPS, reject a missing/weak secret, and reject wildcard host entries.
   Vercel's exact `VERCEL_URL` is accepted only when its `.vercel.app`
   hostname equals or begins with Vercel's `VERCEL_PROJECT_NAME` slug
   (automatically provided when Vercel system environment variables are
   enabled). If `VERCEL_PROJECT_NAME` is unavailable, the configured primary
   domain's first label is used. It is not configured as a broad wildcard.
   All configured domains serve the same Django application without a
   canonical-host redirect. Session and CSRF cookies are host-only, so the
   browser keeps their cookie state scoped to the domain that issued them.
4. Deploy a Preview first. Verify the home page, article list/detail, static
   assets, and expected responsive layouts. Attach both
   `law.anweshon.com` and `law-nine-bice.vercel.app` to this Vercel project,
   then deploy Production.

The root `.env.example` is a local-development template. Django loads `.env`
and `.env.local` for local commands and WSGI/ASGI starts, with existing process
variables taking precedence. Production settings must be selected explicitly
with `DJANGO_SETTINGS_MODULE`; the `VERCEL` platform variable does not override
the configured settings profile. Vercel does not deploy your local `.env`; add
required production values in the Vercel project's Environment Variables settings.
Email, Cloudinary, and MongoDB credentials are optional until those
integrations are enabled. Nodemailer SMTP credentials and
`NODEMAILER_SHARED_SECRET` are required for email verification and password
recovery. See `deployment/.env.production.example` for the
complete production variable names, but replace every sample value privately
and never commit a filled-in copy.

Vercel's Django guide: <https://vercel.com/docs/frameworks/full-stack/django>.

## Local production-mode checks

For an actual Vercel-compatible local preview, use the Vercel CLI (version
50.38.0 or newer) after linking the project:

```powershell
vercel env pull .env.local
vercel dev
```

For Django's production configuration check, populate the production values in
the current PowerShell process (or use a non-production test secret and host),
then run:

```powershell
$env:DJANGO_SETTINGS_MODULE = "config.settings.production"
$env:SECRET_KEY = "a-unique-random-secret-with-at-least-50-characters"
$env:ALLOWED_HOSTS = "localhost,127.0.0.1"
python manage.py check --deploy
```

The security check may warn that HSTS is not enabled for all subdomains or
preloaded. Enable those options only after confirming every affected
subdomain is HTTPS-only; production settings intentionally avoid forcing HSTS
policy on unverified subdomains.

## Current functionality and persistence limits

Credential sign-up/login, email verification, password recovery, Google OAuth,
and seven-day login sessions use MongoDB in production. Configure MongoDB,
Gmail SMTP, and Google OAuth secrets before enabling these routes. The
publishing, community, contact, and member-dashboard workflows remain previews
and are not durable shared records.

Vercel function storage is ephemeral. Production auth sessions use MongoDB;
do not use the project SQLite file or local `media/` directory for production
records/uploads. Django's built-in `/admin/` still needs a deliberately
configured persistent framework database and user model before operational
use; the custom `/admin-dashboard/` is only a preview.
