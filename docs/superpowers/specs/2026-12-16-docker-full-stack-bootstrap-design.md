# Docker Full-Stack, Demo-Data Removal and Admin Bootstrap Design

## Intent

Make RepairHub usable as a persistent local Docker Compose system, connect its operational screens to backend APIs, remove fabricated business records, and provide a safe first-run administrator account.

The existing approved frontend/API integration design remains authoritative for the F01-F20 workflows. This document adds deployment, data-cleanup and bootstrap requirements chosen in the current conversation.

## Goals

- `docker compose up --build` starts the frontend, backend, PostgreSQL, Redis and MinIO; OCR AI service is available through an optional Compose profile.
- PostgreSQL, Redis, MinIO, Prometheus and Grafana data persist in named Docker volumes across container recreation.
- Browser-originated evidence uploads work against MinIO when the backend runs in a container.
- Operational screens call the existing typed backend APIs and do not show fabricated tickets, users, notifications, inventory transfers, device passports, warranty timelines or dashboard metrics.
- The backend creates only the initial admin account when configured; its password is supplied through an ignored `.env`, never embedded as a credential in source.
- Empty states remain useful and distinct from API/network errors.

## Non-goals

- Production orchestration (Kubernetes, Swarm, cloud secrets manager, TLS termination or backup automation).
- A fixed, public administrator password.
- Seeding sample customers, devices, tickets, quotes, notifications, reviews or stock.
- A fabricated inventory-transfer API where the backend has no corresponding contract.
- Deleting existing database volumes or existing user data.

## Anti-goals

- Shipping a hard-coded default password in Java, Compose or documentation.
- Running on an ephemeral database or object store without persistent volumes.
- Showing a success-shaped empty screen after an API request fails.
- Treating the bootstrap branch or operator-configured SLA settings as sample customer/business data.

## Approaches

1. **Full application stack in Compose (selected).**
   - Add frontend, backend, and optional AI services to the existing PostgreSQL/Redis/MinIO Compose file.
   - Build the existing frontend and backend Dockerfiles; use named volumes already present for stateful services.
   - Provide the admin password through `.env`; keep the email defaulted to `admin@repairhub.vn`.
   - This matches the request to run and use the whole system from Docker.
2. **Keep Compose as infrastructure only.**
   - Retain Docker only for PostgreSQL, Redis and MinIO, and keep running frontend/backend from local development commands.
   - Smaller change, but does not deliver the requested one-command runnable system.
3. **Fixed development admin credentials.**
   - Convenient for a quick demo but risks deploying a known privileged credential.
   - Rejected in favor of a `.env`-provided password.

## Decisions

- Run frontend and backend as Compose services. Add AI as an opt-in profile (`--profile ai`) so core operations do not require OCR.
- Reuse and preserve named volumes for PostgreSQL, Redis, MinIO and observability; never delete existing volume contents as part of this work.
- Use `BOOTSTRAP_ADMIN_EMAIL` with default `admin@repairhub.vn` and require `BOOTSTRAP_ADMIN_PASSWORD` from the developer's ignored `.env`. Validate a strong password at bootstrap. Never provide a shared fallback password.
- If the configured bootstrap email already belongs to an ADMIN, do not overwrite or reset its password. If it belongs to a non-admin account, fail startup clearly instead of silently elevating it.
- Create the minimum default branch only when no active branch exists because the initial admin needs an operational branch context. Do not generate sample SLA policies; configure SLA through the application.
- Remove fabricated dashboard/landing metrics and example tickets. Retain descriptive product copy, role labels, enum options and real operational configuration; these are not user/business records.
- Backend MinIO endpoint remains internal to the Compose network; a separate public endpoint is used to sign upload/download URLs returned to browsers. Configure bucket CORS for the frontend origin and initialize the evidence bucket idempotently.
- Keep all frontend API calls on the shared Axios client. The Docker frontend must route SPA paths correctly and use a build-time API base URL pointing to the host-published backend port.
- Do not use `docker compose down -v`; README must explicitly warn that `-v` deletes persistent application data.

## Components and files expected

- `docker-compose.yml`: add backend/frontend/optional AI, health dependencies, env wiring and safe defaults for service discovery.
- `frontend/Dockerfile` plus a minimal web-server configuration: build Vite and serve the SPA with deep-link fallback.
- `backend/Dockerfile`: preserve the existing Java 21 multi-stage build and runtime security; expose configuration for internal/public MinIO endpoints.
- `backend/src/main/java/.../config/DataInitializer.java`: remove SLA/sample seeding; safely bootstrap the configured admin and minimum branch.
- `backend/src/main/java/.../config/MinioConfig.java` and evidence URL service: sign browser-facing URLs using the public endpoint without changing the backend's internal endpoint.
- `.env.example`: document required local configuration with placeholders only; no usable shared passwords.
- Frontend operational pages: remove static data and wire each screen to existing typed REST APIs, with explicit loading/error/empty states.
- `frontend/src/demoFreeData.ts`: remove after its normalization-only consumers are connected to real API state.
- `README.md`: document setup, bootstrap account, optional AI, persistence and safe reset/backup boundaries.

## Validation expectations

- Frontend production build succeeds and targeted frontend API/UI tests pass unless the user explicitly opts out of automated tests.
- Docker Compose configuration parses; images build; services report healthy; frontend can reach the backend API.
- With a new persistent volume, only the minimum branch/admin/system configuration exists; no fabricated business records appear.
- Admin can authenticate with configured env credentials; changing the password requires an explicit supported account-management flow, not a startup reset.
- Evidence upload uses a browser-reachable URL and a successful browser PUT can be persisted by the API.

