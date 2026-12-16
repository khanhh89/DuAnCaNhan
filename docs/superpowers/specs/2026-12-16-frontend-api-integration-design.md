# Frontend-to-Backend API Integration Design

## Intent

Connect the RepairHub React frontend to the Spring Boot API so staff and customers can complete the ServiceDesk F01-F20 workflows with persisted backend data rather than static/demo content.

## Goals

- Use `frontend/src/api/client.ts` as the only HTTP client, with typed request/response contracts and consistent authentication.
- Make login, users/RBAC, customers/devices, intake/evidence, ticket workflow/assignment, quotations, parts, warranty, SLA, notifications, customer lookup/reviews, dashboard and device journey operational from the UI.
- Align frontend paths and payloads to the actual Spring controller routes and DTOs.
- Add a small backend DTO/endpoint change only where an existing contract cannot support the SRS user flow.
- Show loading, empty, success and actionable error states; never display fake success or fallback demo records.
- Keep Vietnamese UI copy and the existing React/TypeScript/Vite stack.

## Non-goals

- Rebuild the design system or change application architecture.
- Add a new API generator/OpenAPI dependency.
- Claim integrations with payment, SMS/email, OCR or cross-branch stock transfer work unless the corresponding backend contract is implemented.
- Change database schema unless a necessary workflow cannot be represented by the existing model; any schema change requires a new Flyway migration.

## Anti-goals

- Silent `.catch()` fallbacks that convert server failures into empty successful screens.
- Sending `FormData` fields whose names/types do not match backend DTOs.
- UI controls that appear actionable but do not call a real API.
- Exposing internal password/device secret fields or allowing roles to perform unauthorized actions from the UI.

## Approaches

1. **Wire screens to the existing REST contracts, making targeted contract/backend fixes where necessary (selected).**
   - Reuses existing controllers/services and business rules.
   - Requires endpoint-by-endpoint mapping and may add a small API DTO/route for data missing from current responses.
2. Generate a client from OpenAPI first.
   - Not selected: the repository does not currently have an OpenAPI contract to generate against, and creating one first would delay the requested workflows.
3. Keep the current UI and add frontend mocks.
   - Not selected: it cannot persist data or validate the actual API/backend behavior.

## Existing state and contract findings

- The frontend currently has direct API calls for login, ticket intake, ticket listing, portal lookup and dashboard; most controls/screens are still static.
- Portal currently calls `/portal/tickets/lookup`; backend exposes `POST /api/v1/portal/lookup`.
- Intake currently posts flat string form fields; `POST /tickets` expects UUID `customerId`, UUID `deviceId`, structured `evidences` and priority/status-compatible fields.
- `TicketController` exposes tickets, evidence upload URLs, quotations, timeline, journey, inventory parts, payment listing, commission, dashboard and warranty listing.
- Ticket list responses use `TicketView`, which currently omits issue description/customer/device presentation details used by the Kanban.
- `DirectoryController` exposes users, branches, customers, devices and ownership transfer; the current admin UI uses static records.
- Warranty claim/update APIs, SLA policy APIs, notifications and reviews exist but are not integrated into their frontend surfaces.
- Cross-branch stock transfer UI has no matching controller endpoint; it must not pretend to create such transfers.

## End-user flow design

```text
Staff login
  -> Customers/devices search or create
  -> Intake ticket + upload intake evidence
  -> Assign technician / update ticket state
  -> Create and send quotation
  -> Customer portal approves/rejects quotation
  -> Issue/return parts while repairing
  -> QA / complete / upload handover evidence / deliver
  -> Activate and query warranty, review service
  -> Monitor dashboard, SLA, notifications and device journey
```

### API-to-UI ownership

| UI area | API contract to use | Behavior |
|---|---|---|
| Auth | `/auth/login`, `/auth/refresh`, `/auth/logout` | Store tokens/profile; refresh once on 401; clear UI session when refresh is revoked/expired. |
| Admin/users | `/users`, `/branches`, `/users/{id}`, `/users/{id}/status` | Search/filter, create/edit, lock/unlock/delete; display role and status from response. |
| Customer/device intake | `/customers`, `/customers/{id}/devices`, `/devices`, `/devices/{id}/transfer`, `/tickets` | Search/create customer and device, select IDs, validate, then create ticket with required evidence. |
| Evidence | `/evidence/intake-upload-url`, `/tickets/{id}/evidence/upload-url`, `/tickets/{id}/evidence` | Request presigned URL, upload bytes to storage, then persist evidence metadata; show upload failures and retry. |
| Workflow | `/tickets`, `/tickets/{id}`, `/tickets/{id}/transition`, `/tickets/{id}/assignment`, `/tickets/{id}/timeline` | Show real columns and details; enable transitions/assignment allowed by role and state; refresh after mutation. |
| Quotes | `/tickets/{id}/quotations`, `/portal/quotation-response` or the supported ticket response route | Create/version quote, show items and totals, capture customer accept/reject with reason. |
| Parts | `/parts`, `/parts/{id}/stock`, `/tickets/{id}/parts`, `/part-usages/{id}/return` | Show stock, receive stock, issue against approved quote and return unused usage. |
| Warranty/journey | `/warranties?deviceId=...`, `/warranties/{id}`, `/warranties/{id}/claims`, `/warranties/claims/{claimId}/resolve`, `/devices/{id}/journey`, `/portal/warranty` | Lookup IMEI/serial, show status/claims, resolve authorized claims, show actual timeline/evidence/passport data. |
| Monitoring | `/sla-policies`, `/sla-policies/audit`, `/notifications`, `/notifications/{id}/read`, `/notifications/read-all` | Configure/inspect SLA, list and mark notifications read. |
| Customer portal/reviews | `/portal/lookup`, `/portal/review`, `/reviews` | Lookup with required proof, display backend timeline/quote/evidence fields, allow review only when eligible. |
| Dashboard | `/dashboard?from=&to=` | Render metrics returned by backend and explicit empty/error states. |

### Shared frontend implementation

- Add typed API modules grouped by domain under `frontend/src/api/` rather than duplicating endpoint strings in page components.
- Keep `client.ts` responsible for base URL, bearer authorization, refresh serialization and normalized error propagation.
- Add shared request state/error rendering only where needed; reuse existing CSS/components.
- Refresh a screen's query after successful mutation. Preserve form contents when the API fails.
- Hide or disable actions by role for usability, while backend remains the authorization authority.
- Do not silently convert API errors into empty lists; expose a retryable error state.

## Constraints

- All frontend requests go through `src/api/client.ts`.
- TypeScript remains strict; no unnecessary `any`.
- Backend remains Spring Boot layered architecture and validates DTOs at request boundaries.
- Role checks and branch scope remain enforced server-side.
- No migration edits to already-applied files.
- Do not overwrite or reset existing worktree changes.

## Remaining builder calls

- Use exact response/payload types from the Java request/response records and align frontend types when backend DTOs are corrected.
- Use a small focused backend response DTO where current entity responses omit fields needed by the UI; do not expose secrets.
- Replace unsupported branch-stock-transfer UI with actual part inventory/stock operations unless a backend transfer contract is added.
- Keep external service-dependent actions disabled with a clear configuration message until their real API/provider integration exists.
