# Roadmap

## M0 — Foundation
- [x] Next.js application shell
- [x] FastAPI service shell
- [x] Local PostgreSQL and Redis services
- [x] Provider-independent architecture notes
- [x] Backend and frontend CI workflow

## M1 — Persistent workspace
- [x] PostgreSQL project model and initial Alembic migration
- [x] Project list, create, read, update and delete API
- [x] Dashboard connected to the project API
- [x] Backend CRUD tests
- [ ] Authentication and ownership checks
- [ ] Asset storage abstraction
- [ ] Live CI run and verified production build

**Security boundary:** project endpoints are currently a single-workspace development foundation. Do not expose them as a public multi-user service until authentication and per-user ownership checks are implemented.

## M2 — First AI workflow
- [ ] Provider adapter interface
- [ ] One video provider integration
- [ ] Queue-backed job execution
- [ ] Progress and failure states
- [ ] Output storage and preview

## M3 — Creator tools
- [ ] Image generation
- [ ] Voice-over and Hausa/English dubbing
- [ ] Timeline and FFmpeg rendering
- [ ] Captions and social aspect ratios

## M4 — Commercial readiness
- [ ] Usage ledger and per-user quotas
- [ ] Free allowance and paid credits
- [ ] Abuse prevention and spend limits
- [ ] Monitoring, backups and incident runbooks
