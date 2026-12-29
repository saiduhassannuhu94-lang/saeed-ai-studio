# Provider adapters

Add one module per provider. Keep vendor-specific payloads inside that adapter.

Recommended protocol:
- `submit(job_input) -> provider_job_id`
- `get_status(provider_job_id) -> normalized_status`
- `cancel(provider_job_id) -> bool`
- `normalize_output(provider_response) -> output_asset_metadata`

Do not add API keys to source control. Read them from server-side environment variables or a secret manager.
