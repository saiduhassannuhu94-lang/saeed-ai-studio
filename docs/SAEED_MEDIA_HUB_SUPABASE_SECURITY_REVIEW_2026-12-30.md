# Saeed Media Hub Supabase — Initial Security Review

**Review date:** 2026-12-30  
**Project:** Saeed Media Hub (xzdpeejdgeiqgptvchlh)  
**Scope:** Read-only inspection of public-schema table metadata, RLS policies, migration history and Supabase security advisor output.

This is an initial configuration review, not a penetration test or a complete application security assessment.

## Confirmed baseline

- The Supabase project is currently reported as active and healthy.
- The public schema contains the existing business operations model, including staff profiles, customer enquiries, quotes, projects, communication logs, project payments and project expenses.
- RLS is enabled on the inspected public tables.
- The database already has a migration history for customer operations, enquiry rate limiting, follow-up tracking and payment verification.
- The staff profile table references auth.users, so the existing Hub already uses Supabase Auth identities for staff records.

## Findings requiring review

### 1. SECURITY DEFINER helper functions are executable by public API roles

The Supabase security advisor reported that the following functions are executable by both anon and authenticated:

- public.current_staff_role()
- public.is_staff_manager()

Both are SECURITY DEFINER functions owned by postgres. Their inspected definitions use a fixed search_path of public, pg_temp and derive the staff role using auth.uid() against public.staff_profiles.

**Assessment:** The function bodies appear to scope role lookup to the caller's authenticated user ID, which is a positive sign. However, public execution of privileged helper functions should be intentional and justified. Review whether they need to be callable directly through the Data API. If not, revoke unnecessary direct execution while preserving the permissions required for RLS policy evaluation, or move the helpers to a non-exposed schema and adjust policies carefully. Do not blindly change grants before testing all staff access paths.

### 2. Leaked-password protection is disabled

The advisor reports that Supabase Auth leaked-password protection is disabled.

**Action:** Enable the protection in Auth settings when the owner is ready, then verify signup and password-change behavior. This is an Auth configuration change and should be checked against current project settings before applying.

### 3. RLS-enabled rate-limit table has no policies

The advisor reports that public.public_enquiry_rate_limits has RLS enabled but no policies.

**Assessment:** This may be intentional if only trusted server-side code using a privileged role accesses the table. Do not add broad client policies to silence the warning. Confirm the enquiry-intake implementation and service-role usage, then keep the table inaccessible to browser roles.

## Integration implications

1. The existing Hub is already using Supabase Auth for staff profile references. This supports investigating Supabase Auth as the shared platform identity system.
2. Do not assume all AI Studio users should be staff. Customer accounts, internal staff roles and AI Studio workspace memberships must be separate authorization concepts.
3. Keep staff role data in a protected table. Never trust user-editable metadata for authorization.
4. Do not modify existing business RLS policies during the initial AI Studio integration.
5. Add AI Studio tables with explicit ownership policies and test cross-user isolation.
6. Before production migration, back up the project, test the migration in a safe environment and prepare a rollback path.

## Next verification steps

- Inspect the current Storage buckets and object policies.
- Inspect Auth configuration, redirect URLs, email settings and password controls.
- Review the public enquiry endpoint and its rate-limit implementation.
- Test manager, staff, anonymous and signed-in access paths against the current RLS policies.
- Create an explicit access matrix before introducing customer-facing AI Studio accounts.

## Change log

No database schema, policy, function, Auth setting, Storage bucket or production deployment was changed as part of this read-only review.
