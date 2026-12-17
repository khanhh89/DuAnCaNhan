# Intake, Repair Workflow, and PayOS Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make intake, repair workflow, and single-payment PayOS collection/refund use persisted API-backed data end-to-end.

**Architecture:** Keep React/TypeScript and Spring Boot layering. Add a compact board-summary API, replace Kanban/demo finance data with backend contracts, and integrate PayOS server-side for checkout, verified webhook, link replacement, and full refunds. Reuse the current ticket detail and intake workflows where they already call real APIs.

**Tech Stack:** React 18, TypeScript 5.7, Vite 6, Vitest/Testing Library; Java 21, Spring Boot 3.4.5, Spring Data JPA, Flyway, Spring Security, PostgreSQL; PayOS API through backend HTTP client.

**Spec:** `docs/superpowers/specs/2026-12-17-intake-repair-payos-design.md`

## Global Constraints

- Frontend: React + TypeScript; every request goes through `frontend/src/api/client.ts`; UI copy is Vietnamese; reuse existing CSS/components.
- Backend: Java 21/Spring Boot; keep Controller → Service → Repository layering, boundary DTO validation, authorization and branch scope.
- Database schema changes use a new Flyway migration; never edit applied migrations.
- Never expose PayOS Client ID, API key or checksum key through `VITE_*`, frontend code, chat, logs or committed source.
- Use PayOS sandbox/test mode only for implementation verification; never trigger real transactions.
- Preserve all pre-existing worktree changes; stage/commit only paths belonging to this feature if committing is explicitly desired.
- Redirect/return URL is not proof of payment; only a valid provider event can mark the transaction paid.

## Review Focus

- Duplicate/expired links or repeated provider callbacks must not create duplicate charges or payment records — pin with `PaymentServiceTest` idempotency and replacement cases (Task 3).
- Forged, malformed, wrong-order, or wrong-amount webhook payloads must not mark a ticket paid — pin with `PaymentServiceTest` signature and reconciliation cases (Task 3).
- User access to another branch or a ticket outside their assignment must not leak ticket/payment details — pin with service/controller authorization tests (Tasks 1 and 4).
- A create/upload API failure must preserve intake fields and must not show a successful ticket — pin with `IntakePage.test.tsx` (Task 2).
- Failed mutations must not move a Kanban ticket optimistically, and terminal/paused states must not be misrepresented as active workflow stages — pin with `WorkflowKanbanPage.test.tsx` (Task 2).

---

## File Structure

- `backend/src/main/java/com/repairhub/backend/common/TicketBoardItem.java` — safe, enriched fields required for board cards.
- `backend/src/main/java/com/repairhub/backend/service/TicketService.java` — branch-visible board projection.
- `backend/src/main/java/com/repairhub/backend/controller/TicketController.java` — board endpoint.
- `backend/src/main/java/com/repairhub/backend/config/PayOsProperties.java` — environment-bound PayOS credentials and URLs.
- `backend/src/main/java/com/repairhub/backend/service/PayOsGateway.java` and `PayOsRestClient.java` — provider contract and HTTP integration, using only the official PayOS API verified during implementation.
- `backend/src/main/java/com/repairhub/backend/common/Payment*` — validated payment-link, webhook, refund request/response DTOs.
- `backend/src/main/java/com/repairhub/backend/domain/Payment.java` and `backend/src/main/resources/db/migration/V4__payos_payment_lifecycle.sql` — persisted order/link/expiry/refund lifecycle fields.
- `backend/src/main/java/com/repairhub/backend/service/PaymentService.java` — payment link, callback, listing and refund business rules.
- `backend/src/main/java/com/repairhub/backend/controller/PaymentController.java` and `PaymentWebhookController.java` — authenticated staff endpoints and public provider callback.
- `backend/src/main/java/com/repairhub/backend/repository/PaymentRepository.java` — active-payment and scoped payment queries.
- `frontend/src/api/types.ts`, `tickets.ts`, and new `payments.ts` — typed response and requests routed through the shared client.
- `frontend/src/pages/staff/WorkflowKanbanPage.tsx` — real board list, filters, loading/error, selected detail and navigation to intake.
- `frontend/src/pages/staff/TicketDetailPanel.tsx` — add PayOS checkout/refund controls and render payment states; retain existing API-backed repair actions.
- `frontend/src/pages/staff/FinanceReconciliationPage.tsx` — replace hard-coded transaction/branch figures and fake reconciliation actions with backend payment data and allowed actions.
- `frontend/src/pages/staff/IntakePage.test.tsx`, `WorkflowKanbanPage.test.tsx`, and `FinanceReconciliationPage.test.tsx` — focused UI/API behavior tests.
- `backend/src/test/java/com/repairhub/backend/service/PaymentServiceTest.java` and controller tests — provider/payment security and contract tests.
- `docker-compose.yml`, `backend/src/main/resources/application.yml`, `.env.example`, and `README.md` — safe PayOS configuration names and sandbox/webhook setup guidance only; never real secrets.

## Task 1: Add a branch-scoped board projection

**Files:**
- Create: `backend/src/main/java/com/repairhub/backend/common/TicketBoardItem.java`
- Modify: `backend/src/main/java/com/repairhub/backend/service/TicketService.java`
- Modify: `backend/src/main/java/com/repairhub/backend/controller/TicketController.java`
- Test: `backend/src/test/java/com/repairhub/backend/service/TicketServiceTest.java`

**Interfaces:**
- Produces `GET /api/v1/tickets/board`, returning `ApiResponse<List<TicketBoardItem>>`.
- `TicketBoardItem` fields: `id`, `ticketCode`, `status`, `priority`, `customerId`, `customerName`, `customerPhone`, `deviceId`, `deviceModel`, `identifier`, `branchId`, `branchName`, `technicianId`, `technicianName`, `issueDescription`, `receivedAt`, and `slaDueAt`.
- `TicketService.listBoard(UUID actorId): List<TicketBoardItem>` uses existing `listVisible(actorId)` scope, and resolves display data from customer/device/branch/user repositories without exposing device passwords, tokens, or evidence object keys.

- [ ] **Step 1: Write failing service tests** for an authorized ticket with resolved customer/device/branch/technician display values, a missing optional technician, and a ticket outside the actor's visibility.
- [ ] **Step 2: Run `mvn -f backend/pom.xml -Dtest=TicketServiceTest test`** and confirm the new method/projection tests fail before implementation.
- [ ] **Step 3: Implement `TicketBoardItem` and `TicketService.listBoard(UUID actorId)`**, then add the authenticated `GET /tickets/board` mapping without changing the existing `GET /tickets` contract.
- [ ] **Step 4: Run `mvn -f backend/pom.xml -Dtest=TicketServiceTest test`** and confirm all board projection and branch-visibility assertions pass.
- [ ] **Step 5: Commit only Task 1 paths** if the user has authorized commits; otherwise leave changes uncommitted.

## Task 2: Replace mock intake/repair board behavior with real API state

**Files:**
- Modify: `frontend/src/api/types.ts`
- Modify: `frontend/src/api/tickets.ts`
- Modify: `frontend/src/pages/staff/WorkflowKanbanPage.tsx`
- Create: `frontend/src/pages/staff/WorkflowKanbanPage.test.tsx`
- Create: `frontend/src/pages/staff/IntakePage.test.tsx`
- Reuse: `frontend/src/pages/staff/TicketDetailPanel.tsx`, `frontend/src/pages/staff/IntakePage.tsx`, `frontend/src/context/AuthContext.tsx`

**Interfaces:**
- Add `TicketBoardItem` matching Task 1 and `listTicketBoard(): Promise<TicketBoardItem[]>` calling `apiGet('/tickets/board')`.
- Group real statuses as: `RECEIVED`/`INSPECTING` → intake/diagnosis; `QUOTED`/`WAITING_CONFIRMATION` → quote; `REPAIRING`/`ON_HOLD` → repair; `QA_CHECKING`/`COMPLETED` → QC/handover. Exclude terminal `DELIVERED` and `CANCELLED` from active columns while retaining their ticket details only where an explicit history view needs them.
- Opening a card uses the existing `TicketDetailPanel`; after a confirmed API mutation, refresh `listTicketBoard`. The board's intake action navigates to `/staff/tiep-nhan`; remove the duplicate in-memory intake modal.

- [ ] **Step 1: Add failing `WorkflowKanbanPage.test.tsx` cases** for loading real board items, grouping backend statuses, empty/error/retry states, and a failed transition/detail mutation not changing the displayed status.
- [ ] **Step 2: Run `npm run test -- src/pages/staff/WorkflowKanbanPage.test.tsx`** and confirm those assertions fail because the page uses `INITIAL_TICKETS` and local state.
- [ ] **Step 3: Replace `INITIAL_TICKETS`, local stage moves and fake intake creation** with `listTicketBoard`, board-derived metrics, real stage grouping, selected `TicketDetailPanel`, and navigation to the API-backed intake route.
- [ ] **Step 4: Add failing `IntakePage.test.tsx` cases** proving valid submit calls intake APIs and API failure retains entered form data without showing success; then run `npm run test -- src/pages/staff/IntakePage.test.tsx` and confirm failure before the assertions pass.
- [ ] **Step 5: Keep/fix intake behavior only as needed to satisfy those cases**, preserving `submitIntake` upload/create flow and its current validation; avoid changing unrelated intake fields.
- [ ] **Step 6: Run `npm run test -- src/pages/staff/WorkflowKanbanPage.test.tsx src/pages/staff/IntakePage.test.tsx`** and confirm both targeted suites pass.
- [ ] **Step 7: Commit only Task 2 paths** if authorized; otherwise leave changes uncommitted.

## Task 3: Implement secure PayOS lifecycle in the backend

**Files:**
- Create: `backend/src/main/java/com/repairhub/backend/config/PayOsProperties.java`
- Create: `backend/src/main/java/com/repairhub/backend/service/PayOsGateway.java`
- Create: `backend/src/main/java/com/repairhub/backend/service/PayOsRestClient.java`
- Create: payment request/response DTOs under `backend/src/main/java/com/repairhub/backend/common/`
- Modify: `backend/src/main/java/com/repairhub/backend/domain/Payment.java`
- Modify: `backend/src/main/java/com/repairhub/backend/repository/PaymentRepository.java`
- Modify: `backend/src/main/java/com/repairhub/backend/service/PaymentService.java`
- Create: `backend/src/main/resources/db/migration/V4__payos_payment_lifecycle.sql`
- Test: `backend/src/test/java/com/repairhub/backend/service/PaymentServiceTest.java`

**Interfaces:**
- `PayOsGateway.createPaymentLink(PayOsCreateRequest): PayOsCreateResponse`, `getPaymentLink(long orderCode): PayOsPaymentStatus`, and `refundPayment(PayOsRefundRequest): PayOsRefundResponse`; provider field/signature mapping must match verified current PayOS documentation, not the existing custom HMAC contract.
- `PaymentService.createPayOsLink(UUID ticketId, UUID actorId): PaymentLinkView` validates ticket access and latest approved quote, charges the full quote once, creates one unique order, returns an existing pending link when still valid, and safely replaces expired/failed/cancelled links.
- `PaymentService.processPayOsWebhook(PayOsWebhookRequest): WebhookResult` verifies official provider signature and reconciles unique order code, reference, ticket, exact amount, and provider status before persisting; repeated event/order deliveries are idempotent.
- `PaymentService.refund(UUID paymentId, String reason, UUID actorId): PaymentView` is restricted to authorized staff, requests a full refund for a paid transaction, and persists provider refund state/reference; only provider-confirmed results become refunded.

- [ ] **Step 1: Verify current official PayOS sandbox API documentation** for create/retrieve/cancel/refund, callback signature canonicalization, event fields, order/reference semantics and expiry behavior; record exact field mapping in code-level DTO names and tests (no credential values).
- [ ] **Step 2: Write failing `PaymentServiceTest` cases** for exact full-quote amount, invalid/non-approved quote, duplicate pending-link reuse, expired-link replacement, wrong/forged signature, wrong order/amount, duplicate callback, full-refund eligibility, and refund retry/idempotency.
- [ ] **Step 3: Run `mvn -f backend/pom.xml -Dtest=PaymentServiceTest test`** and confirm tests fail before service/provider implementation.
- [ ] **Step 4: Add `V4__payos_payment_lifecycle.sql` and entity/repository fields** for PayOS order code, payment-link identifier/URL/expiry, and refund identifier/status/timestamps; enforce uniqueness for provider order/reference in migration where applicable.
- [ ] **Step 5: Implement `PayOsProperties`, `PayOsGateway`, and `PayOsRestClient`** with configuration validation, bounded HTTP timeouts, no secret logging, and requests/responses matching the official documentation verified in Step 1.
- [ ] **Step 6: Implement the link, webhook and refund service methods**; persist idempotency/event records transactionally and retain only provider-confirmed payment/refund state.
- [ ] **Step 7: Run `mvn -f backend/pom.xml -Dtest=PaymentServiceTest test`** and confirm all amount/signature/idempotency/refund assertions pass.
- [ ] **Step 8: Commit only Task 3 paths** if authorized; otherwise leave changes uncommitted.

## Task 4: Expose authorized payment and webhook endpoints

**Files:**
- Create: `backend/src/main/java/com/repairhub/backend/controller/PaymentController.java`
- Modify: `backend/src/main/java/com/repairhub/backend/controller/PaymentWebhookController.java`
- Modify: `backend/src/main/java/com/repairhub/backend/service/PaymentService.java`
- Modify: `backend/src/main/java/com/repairhub/backend/repository/PaymentRepository.java`
- Modify: `backend/src/main/java/com/repairhub/backend/config/SecurityConfig.java`
- Test: `backend/src/test/java/com/repairhub/backend/controller/PaymentControllerTest.java`
- Test: `backend/src/test/java/com/repairhub/backend/controller/PaymentWebhookControllerTest.java`

**Interfaces:**
- `POST /api/v1/tickets/{ticketId}/payments/payos` — authenticated staff creates/reuses a full approved-quote link; returns `PaymentLinkView`.
- `GET /api/v1/payments` — returns typed payment summary rows scoped to current staff role/branch.
- `POST /api/v1/payments/{paymentId}/refund` — authorized staff requests a full refund with required reason.
- `POST /api/v1/payments/webhook` — public PayOS callback using the verified provider body/signature; remove acceptance of the internal custom `X-Webhook-Signature` payload as proof of PayOS payment.

- [ ] **Step 1: Write failing controller tests** for permitted staff payment link/list/refund, forbidden roles and out-of-branch tickets, missing refund reason, and webhook acceptance/rejection using real PayOS verification logic through a mocked gateway/service boundary.
- [ ] **Step 2: Run `mvn -f backend/pom.xml -Dtest=PaymentControllerTest,PaymentWebhookControllerTest test`** and confirm failure before adding mappings/policy.
- [ ] **Step 3: Implement controller DTO validation, method authorization and service calls**, keeping the webhook endpoint public but requiring verified provider signature in the service; ensure no client-controlled status updates exist.
- [ ] **Step 4: Run the targeted controller tests and `mvn -f backend/pom.xml test`**; confirm authorization, webhook contract and repository tests pass.
- [ ] **Step 5: Commit only Task 4 paths** if authorized; otherwise leave changes uncommitted.

## Task 5: Add PayOS payment and refund actions to staff UI

**Files:**
- Modify: `frontend/src/api/types.ts`
- Create: `frontend/src/api/payments.ts`
- Modify: `frontend/src/api/tickets.ts`
- Modify: `frontend/src/pages/staff/TicketDetailPanel.tsx`
- Modify: `frontend/src/pages/staff/FinanceReconciliationPage.tsx`
- Create: `frontend/src/pages/staff/FinanceReconciliationPage.test.tsx`
- Modify: `frontend/src/pages/staff/TicketDetailPanel.test.tsx`

**Interfaces:**
- `createPayOsPaymentLink(ticketId: EntityId): Promise<PaymentLinkView>`, `listPayments(): Promise<PaymentView[]>`, and `refundPayment(paymentId: EntityId, reason: string): Promise<PaymentView>` use `apiPost`/`apiGet` from `frontend/src/api/types.ts`.
- Payment DTOs expose only approved display fields: internal ID, ticket code, provider/reference, amount, status, created/paid/refunded timestamps, expiry, checkout URL, and branch/customer display fields for finance; never credentials or provider signing material.

- [ ] **Step 1: Add failing UI tests** for creating a checkout from a ticket's approved quote, displaying pending/paid/expired/refunded server states, requiring a refund reason, and rejecting local success on API error.
- [ ] **Step 2: Add failing finance tests** proving transaction totals/table derive only from `listPayments`, backend errors show a retry state, and no local reconciliation button mutates a payment to paid.
- [ ] **Step 3: Run the two targeted Vitest files** and confirm the expected assertions fail before API/UI implementation.
- [ ] **Step 4: Add typed payment API methods and render PayOS link/QR/checkout URL and server state in `TicketDetailPanel`**; expose refund only for authorized roles and eligible paid payments; refresh server state after success.
- [ ] **Step 5: Replace `INITIAL_TRANSACTIONS`, `BRANCH_FINANCE`, and simulated reconcile/sync handlers** in `FinanceReconciliationPage` with real payment rows and branch totals derived from API results; show loading/error/empty state without pretending to reconcile provider state locally.
- [ ] **Step 6: Run `npm run test -- src/pages/staff/FinanceReconciliationPage.test.tsx src/pages/staff/TicketDetailPanel.test.tsx`** and confirm the targeted tests pass.
- [ ] **Step 7: Run `npm run build` in `frontend/`** and confirm TypeScript and Vite build pass.
- [ ] **Step 8: Commit only Task 5 paths** if authorized; otherwise leave changes uncommitted.

## Task 6: Wire sandbox configuration and verify the full slice

**Files:**
- Modify: `backend/src/main/resources/application.yml`
- Modify: `docker-compose.yml`
- Modify: `.env.example`
- Modify: `README.md`
- Test: relevant backend and frontend suites

- [ ] **Step 1: Add only non-secret PayOS environment variable names and sandbox/base URL defaults** to Spring configuration, Compose and `.env.example`; keep actual credential values blank and describe secure secret-store configuration in README.
- [ ] **Step 2: Add a test-only PayOS client configuration using mocked HTTP responses**; never make real-money requests or require live credential values for CI.
- [ ] **Step 3: Run `mvn -f backend/pom.xml test`** and confirm backend unit/controller tests and migration validation pass.
- [ ] **Step 4: Run `npm run test` and `npm run build` in `frontend/`** and confirm UI tests/build pass.
- [ ] **Step 5: Verify the complete sandbox flow**: staff creates a test payment link for an approved quote; forged/wrong amount callback is rejected; valid signed callback marks paid once; duplicate callback is idempotent; an expired link can be replaced; a full refund requires staff authorization and provider confirmation; refresh shows persisted state.
- [ ] **Step 6: Inspect `git status --short` and `git diff --check`; confirm no secrets/generated files and no unrelated pre-existing changes were staged or overwritten. Commit only feature files if explicitly authorized.**

## Self-review

- Spec coverage: intake validation/persistence (Task 2); API-backed board and repair/quote/parts/QC/evidence behavior (Tasks 1-2); PayOS create, verify, idempotency, expiry/replacement, full refund, staff roles and finance data (Tasks 3-5); config/docs (Task 6); sandbox/test/build verification (Task 6).
- Interface consistency: backend board route and DTO are fixed in Task 1 and consumed as `TicketBoardItem` in Task 2. Payment service DTOs/methods are fixed in Task 3 and exposed in Task 4, then consumed by frontend methods in Task 5.
- Review focus input classes have owning tests in Tasks 1-4.
- No scope includes migrations edits to V1-V3, exposing provider secrets, client-side paid state, or production payment execution.
