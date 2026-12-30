# Saeed Media Hub Platform Integration Architecture

**Status:** Proposed architecture baseline — implementation must proceed through reviewed migrations and pull requests.

## 1. Product direction

Saeed Media Hub is the parent platform and company brand. Saeed AI Studio is a flagship product within that ecosystem, not a separate company.

The platform follows a **unified ecosystem with independently deployable modules** model:

- Saeed Media Hub: company website, customer relationships, service catalogue and business operations.
- Saeed AI Studio: AI-assisted video, image, audio and creative production workflows.
- Future products: additional creative and digital products can join through the same platform contracts.

A shared brand and account experience do not require one giant codebase or one unrestricted database schema.

## 2. Architecture principles

1. Preserve existing Saeed Media Hub business records.
2. Reuse identity only after a deliberate migration to one canonical identity provider.
3. Keep product data separated by domain, access policy and ownership.
4. Prefer explicit APIs and events over direct cross-module table coupling.
5. Keep expensive and long-running AI generation outside request/response web handlers.
6. Keep provider credentials server-side and make AI providers replaceable.
7. Do not promise unlimited free generation; apply quotas, metering and abuse controls.
8. Make every infrastructure change reproducible, reviewed and reversible.

## 3. Target system

```text
                         SAEED MEDIA HUB
                     Parent brand / platform
                               |
             +-----------------+-----------------+
             |                 |                 |
       Main website       Saeed AI Studio   Future products
       and business       creative workspace   and services
       operations              |
             |                 |
             +-------- Platform API -----------+
                               |
               +---------------+----------------+
               |               |                |
          Identity &       Product APIs      AI orchestration
          access control   and domain logic   and job control
               |               |                |
               +---------------+----------------+
                               |
             Supabase PostgreSQL / Auth / Storage
                  with explicit RLS boundaries
                               |
                 Queue and background workers
                               |
               AI providers / FFmpeg / exports
```

## 4. Repository and deployment strategy

### Recommended near-term strategy

Keep the existing Saeed Media Hub and Saeed AI Studio repositories while integration is being built and validated. Treat them as modules of one platform.

This avoids a risky immediate repository merge while allowing independent CI, deployments and rollback. A future monorepo can be considered only when shared code and release coordination justify the migration.

- Saeed Media Hub repository remains the owner of the existing public company website and business workflows.
- Saeed AI Studio repository remains the owner of the AI studio application and generation services.
- Vercel projects may deploy the relevant frontends independently under one company domain strategy.
- Long-running API and rendering workers must be deployed separately from the frontend. Do not assume Vercel request handlers are suitable for long video renders.

## 5. Supabase data and identity strategy

The existing Saeed Media Hub Supabase project is active and already contains business-domain tables such as staff profiles, customer enquiries, quotes, projects, communication logs, project payments and project expenses. These records are business data and must not be overwritten, dropped or casually reshaped for the AI Studio.

### Target direction

Use the existing Saeed Media Hub Supabase project as the shared platform foundation only after a security and compatibility audit confirms it is suitable.

- Supabase Auth should become the single canonical identity system.
- Existing staff profiles and business records must retain their current meaning and relationships.
- AI Studio tables should live in a clearly separated product schema or other explicitly isolated data boundary.
- Keep internal product tables out of exposed Data API schemas unless access is intentionally granted.
- Enable and test RLS on every exposed table.
- Never use user-editable metadata as an authorization source.
- Use private Storage buckets and narrowly scoped access policies for user media.
- Never expose service-role or secret keys to browser code.

### Authentication migration gate

The current AI Studio M1.5 branch implements custom email/password accounts and server-managed sessions. Do not operate this system alongside Supabase Auth as two competing identity systems.

Before M1.5 is merged or released, decide and implement the migration to Supabase Auth, including:

1. Map AI Studio account ownership to Supabase Auth user UUIDs.
2. Replace custom login/session issuance with the supported Supabase Auth flow.
3. Validate JWTs server-side in FastAPI.
4. Add ownership policies and tests for all AI Studio data.
5. Define how existing unclaimed projects are handled.
6. Verify logout, token expiry, account recovery and email verification.
7. Remove obsolete custom-session code only after the replacement is verified.

No production user data should be migrated until a backup, rollback plan and test migration are available.

## 6. AI Studio service boundaries

The AI Studio should expose product capabilities through domain services:

- Workspace and project management
- Media upload and asset library
- Prompt and creative brief management
- Provider adapters for video, image, speech and language models
- Generation job orchestration and queue
- Render and post-production pipeline using FFmpeg
- Export, delivery and project history
- Usage metering, quotas and abuse controls

A provider adapter must isolate vendor-specific request formats and credentials from product workflows. A provider outage or vendor change should not require rewriting the workspace.

## 7. Integration phases and release gates

### Phase A — Foundation and audit
- Keep the current branches intact.
- Review the existing Hub database schema, RLS policies, Auth configuration and Storage buckets.
- Review both repositories' environment variables and API contracts.
- Produce a mapping of current AI Studio models to the platform identity and data model.
- Confirm backup and rollback options.

**Exit gate:** reviewed data map, access matrix and migration design.

### Phase B — Canonical identity
- Adopt Supabase Auth as the one identity provider.
- Migrate AI Studio account handling.
- Add and test RLS for AI Studio-owned data.
- Preserve Hub staff roles and business permissions.

**Exit gate:** cross-user isolation and staff/customer access tests pass.

### Phase C — Shared platform experience
- Establish common navigation, branding and account entry points.
- Connect AI Studio as a first-class product area.
- Define shared customer and project references through APIs rather than unsafe table coupling.

**Exit gate:** end-to-end user flows work in preview without breaking existing Hub workflows.

### Phase D — Production AI pipeline
- Add private media storage.
- Add queue-backed provider generation.
- Add FFmpeg workers and progress reporting.
- Add quotas, metering, observability and operational controls.

**Exit gate:** tested generation, retries, cancellation, cost tracking and secure asset access.

### Phase E — Consolidation decision
Only after the modules are stable, decide whether a monorepo or further service consolidation provides measurable benefits.

## 8. Non-goals and safety constraints

- No destructive changes to the existing Saeed Media Hub database.
- No automatic migration of production records.
- No merging PR #2 before the authentication strategy is resolved.
- No public production deployment of unfinished authentication or generation flows.
- No provider secrets in Git, client bundles or public environment variables.
- No assumption that free hosting means free or unlimited AI inference.

## 9. Immediate engineering tasks

1. Inspect existing Hub RLS policies, Auth settings, Storage buckets and database migrations.
2. Inspect the full AI Studio M1.5 diff and tests.
3. Design the Supabase Auth migration against the actual current schemas.
4. Add an integration test plan and rollback checklist.
5. Implement the identity migration on a dedicated branch and validate it in preview before any merge.
