# Saeed AI Studio authentication setup

## Architecture

Saeed Media Hub's Supabase project is the canonical identity provider for the Hub and Saeed AI Studio. The Studio web client uses `@supabase/ssr` with the PKCE flow. Its FastAPI API accepts a Supabase access token as a Bearer token and validates it against Supabase Auth before resolving the Studio workspace account.

The current M1.5 Studio workspace still stores project rows in its existing API PostgreSQL database. As a compatibility bridge, the Studio API validates Supabase access tokens and maps a verified Supabase identity to a local workspace account. The local user UUID is retained, so project rows already owned by that account keep their ownership. A new local workspace account is created only when no matching account exists. Unclaimed projects remain unclaimed; do not attach them to the first user who signs in.\n\nThis is an interim identity migration, not the final shared-data architecture. The platform target remains a dedicated AI Studio schema/data boundary inside the existing Saeed Media Hub Supabase project, with explicit RLS policies and private Storage. Do not connect the current SQLAlchemy models to the Hub's existing public business tables or deploy the Studio-local migration into the Hub database.

## Required environment

### Vercel web project

Set these for the integration preview branch:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_API_BASE_URL` (only after the FastAPI service has a deployed HTTPS URL)

The Supabase URL and publishable key have been added to the Vercel Preview environment for `integration/saeed-media-hub-platform`. The API URL is intentionally unset because the FastAPI service is not yet deployed.

### FastAPI service

Set these in the API hosting environment:

- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`
- `DATABASE_URL` (persistent Studio workspace database)
- `CORS_ORIGINS` (exact Studio preview and production origins)

Do not place a Supabase secret/service-role key in the browser. The API currently validates user access tokens through the Supabase Auth `/auth/v1/user` endpoint using the publishable key.

## Enable Google sign-in

1. In Google Cloud Console, create an OAuth client of type **Web application**.
2. Add the Saeed AI Studio preview host to **Authorized JavaScript origins**:
   `https://saeed-ai-studio-git-int-d12757-saiduhassannuhu94-langs-projects.vercel.app`
3. Add this exact **Authorized redirect URI** to the Google OAuth client:
   `https://xzdpeejdgeiqgptvchlh.supabase.co/auth/v1/callback`
4. In Supabase Dashboard, open **Authentication → Sign In / Providers → Google**, enable Google, and enter the Google OAuth Client ID and Client Secret.
5. In Supabase **Authentication → URL Configuration → Redirect URLs**, allow:
   `https://saeed-ai-studio-git-int-d12757-saiduhassannuhu94-langs-projects.vercel.app/auth/callback`
6. Add the final production Studio callback URL after the production domain is confirmed. Do not use an unbounded wildcard for production redirects.
7. Keep the Google OAuth client secret only in Google/Supabase provider configuration. Never add it to GitHub or a `NEXT_PUBLIC_` variable.

## Database migration and API release gate

The migration `20261230_0003` adds a nullable Supabase Auth UUID mapping and makes the old local password hash nullable. It must be applied to the Studio API's persistent workspace database before the updated API code is deployed.

Do not apply this migration to the Saeed Media Hub business schema. The migration belongs to the Studio workspace database only. It does not modify Hub enquiries, quotes, projects, payments, expenses, staff profiles or other business records.

## Verification checklist

- [ ] Web preview builds successfully.
- [ ] Email sign-up sends a verification email.
- [ ] Verified email sign-in creates a Supabase session.
- [ ] Google OAuth returns through `/auth/callback`.
- [ ] FastAPI validates expired, invalid and valid access tokens.
- [ ] Existing matching workspace account keeps its local user UUID and project ownership.
- [ ] A second user cannot read or mutate another user's projects.
- [ ] Sign-out revokes the Supabase session.
- [ ] Production domains and redirect URLs are configured before release.

Until the API is deployed and the Google provider is configured, the preview can demonstrate the public landing page and Supabase authentication UI, but the existing Studio project API is not yet connected. This interim mapping does not complete the final shared-Supabase data migration.
