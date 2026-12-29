# Saeed AI Studio architecture

## Product principle
Own the workflow, user experience, project data model, orchestration and customer relationship. Treat model vendors as replaceable infrastructure, not as the product.

## System context

```text
Browser / Mobile Web
        |
        v
Next.js Web Application
        |
        v
FastAPI Application API
   |         |          |
   v         v          v
PostgreSQL  Redis    Object Storage
   |         |
   |         v
   |      Render Queue
   |         |
   |         v
   |      Worker (planned)
   |         |
   |    +----+-------------------+
   |    |          |             |
   v    v          v             v
Projects       Video Model   Image Model   Voice Model
               Adapter       Adapter       Adapter
                    |
                    v
              Media outputs
```

## Service responsibilities

### Web
- Studio dashboard and project creation.
- Prompt and asset intake.
- Job status, previews and exports.
- Never stores provider credentials.

### API
- Authentication and authorization (to be added before public user data).
- Project, asset and generation-job APIs.
- Validates prompts and user quotas.
- Creates jobs; does not perform long video generation inside request handlers.

### Worker (planned)
- Pulls jobs from Redis.
- Calls provider adapters.
- Retries transient errors with bounded backoff.
- Writes outputs to object storage.
- Emits progress and terminal job states.

### Provider adapters
Define a stable internal contract for `submit`, `get_status`, `cancel` and `normalize_output`. Each vendor gets a separate adapter. This prevents vendor-specific request formats from leaking into product code.

## Initial data model
- User: identity and account state.
- Project: owner, title, description, timestamps.
- Asset: owner, project, type, storage key, metadata.
- GenerationJob: owner, project, provider, model, input, state, progress, output asset, error code.
- UsageLedger: user, job, units, provider cost estimate, timestamp.

## Non-functional requirements
- Authorization checks on every project, asset and job read/write.
- Provider secrets only in server-side environment/secret manager.
- Signed, short-lived media URLs.
- Upload type and size validation.
- Idempotency keys for job submission.
- Explicit quotas and spend caps before enabling generation.
- Audit trail for job status changes.
- No promise of unlimited free generation: model inference has real marginal cost.

## First production slice
A single authenticated user can create a project, upload an asset, submit one generation job through one provider adapter, watch job status, preview output and export it.
