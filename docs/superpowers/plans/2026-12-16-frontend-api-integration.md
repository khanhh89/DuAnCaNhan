# Frontend API Integration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Connect all RepairHub frontend workflows F01-F20 to the Spring Boot API with correct contracts, role-aware actions and truthful loading/error/empty states.

**Architecture:** Keep `api/client.ts` as the shared Axios/authenticated transport and add typed domain API modules. Screens consume those modules and refresh their state after mutations. Correct or add small backend response/endpoint contracts only where current routes cannot supply fields needed by the SRS workflows.

**Tech Stack:** React 18, TypeScript 5.7 strict mode, Vite 6, React Router 7, Axios, Vitest, Spring Boot 3.4, Java 21.

**Spec:** `docs/superpowers/specs/2026-12-16-frontend-api-integration-design.md`; deployment/data extension: `docs/superpowers/specs/2026-12-16-docker-full-stack-bootstrap-design.md`; business requirements: `docs/SRS_ServiceDesk_v1.0.docx.md`

## Global Constraints

- Frontend: sử dụng TypeScript chặt chẽ, tránh `any` không cần thiết.
- Giao diện người dùng sử dụng tiếng Việt nhất quán; tên file, component, biến, type dùng tiếng Anh.
- Mọi lời gọi API phải đi qua `src/api/client.ts`, không hardcode URL backend.
- Backend tuân thủ kiến trúc phân tầng: `Controller` → `Service` → `Repository`.
- Validate dữ liệu đầu vào tại boundary (DTO / Controller) và kiểm tra quyền (RBAC / branch scope) đầy đủ.
- Không sửa trực tiếp các file migration đã chạy; tạo migration mới khi thay đổi schema.
- Không hardcode API key, mật khẩu, token trong mã nguồn; không hiển thị device password/token trong response frontend.
- Không dùng dữ liệu demo để giả lập thành công API; lỗi máy chủ phải có thông báo và cách thử lại.
- Theo yêu cầu người dùng, bỏ qua chạy automated test suites; chỉ chạy build, Docker Compose validation/build và kiểm tra vận hành thủ công.
- Không xóa database/object-storage volumes hiện có; không dùng `docker compose down -v`.

## Review Focus

- API 401 đồng thời từ nhiều request: kiểm tra thủ công một lần refresh, retry mỗi request tối đa một lần, refresh thất bại xóa session.
- Intake/upload lỗi: kiểm tra thủ công không tạo ticket/evidence thành công giả khi upload bytes thất bại.
- API trả danh sách rỗng so với lỗi mạng/403: xác nhận UI hiển thị đúng empty/error state và có retry.
- Vai trò không được phép hoặc transition lỗi: xác nhận UI giữ nguyên lỗi 403/409, không hiện thông báo thành công.
- Docker storage: xác nhận PostgreSQL và MinIO dữ liệu còn sau khi container được tạo lại, không xóa volumes.

---

### Task 1: Create typed domain API modules and align shared client behavior

**Files:**
- Create: `frontend/src/api/types.ts`
- Create: `frontend/src/api/auth.ts`
- Create: `frontend/src/api/directory.ts`
- Create: `frontend/src/api/tickets.ts`
- Create: `frontend/src/api/evidence.ts`
- Create: `frontend/src/api/inventory.ts`
- Create: `frontend/src/api/portal.ts`
- Create: `frontend/src/api/warranty.ts`
- Create: `frontend/src/api/monitoring.ts`
- Create: `frontend/src/api/dashboard.ts`
- Modify: `frontend/src/api/client.ts`
- Modify: `frontend/package.json`
- Modify: `frontend/package-lock.json`
- Create: `frontend/vitest.config.ts`
- Create: `frontend/src/test/setup.ts`
- Test: `frontend/src/api/client.test.ts`
- Test: `frontend/src/api/contracts.test.ts`

**Interfaces:**
- Produces `ApiResponse<T> = { success: boolean; data: T; message: string | null }`.
- Produces typed functions: `login`, `refresh`, `logout`, `listUsers`, `createUser`, `updateUser`, `setUserActive`, `deleteUser`, `listCustomers`, `createCustomer`, `updateCustomer`, `deleteCustomer`, `listCustomerDevices`, `createDevice`, `transferDevice`, `createTicket`, `listTickets`, `getTicket`, `transitionTicket`, `assignTicket`, `requestEvidenceUpload`, `persistEvidence`, `listParts`, `receiveStock`, `usePart`, `returnPart`, `lookupPortalTicket`, `submitPortalReview`, `respondPortalQuote`, `listWarranties`, `updateWarranty`, `createWarrantyClaim`, `listWarrantyClaims`, `resolveWarrantyClaim`, `listNotifications`, `markNotificationRead`, `markAllNotificationsRead`, `listSlaPolicies`, `saveSlaPolicy`, and `getSlaAudit`.
- Also produces `getTicketTimeline`, `listTicketEvidence`, `listTicketQuotes`, `createQuotation`, `getDeviceJourney`, `getDashboardMetrics`, `listReviews`, and `listBranches`.
- Consumes: exact path, verb, DTO and response fields from `backend/src/main/java/com/repairhub/backend/controller/*Controller.java` and `common/Requests.java`.

- [ ] **Step 1: Configure jsdom and React Testing Library for screen tests, then write tests for the actual HTTP boundary contracts.**

Use the real Axios instance with a test adapter (no production-network calls). Assert requests use the configured base URL, bearer token, `/portal/lookup`, `/portal/review`, `/portal/quotation-response`, and correct HTTP verbs/query/body fields for customer, ticket, evidence and inventory functions.
Add dev dependencies `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`, and `jsdom`; configure Vitest in `frontend/vitest.config.ts`.
Name refresh tests `concurrentUnauthorizedRequestsShareOneRefresh` and `failedRefreshClearsSession`; assert each original request retries once at most.

- [ ] **Step 2: Run `npm test -- src/api/client.test.ts src/api/contracts.test.ts` and verify the missing modules/contracts fail.**

Expected: FAIL because the typed domain functions are not implemented or existing client behavior violates the contract.

- [ ] **Step 3: Implement typed domain request/response functions and fix serialized 401 refresh behavior in `client.ts`.**

Refresh concurrent expired requests through one in-flight request; retry a failed request at most once; on refresh failure clear all three stored auth keys and dispatch `repairhub:unauthorized`; preserve explicit errors for callers.

- [ ] **Step 4: Re-run the targeted API tests and verify requests and refresh behavior pass.**

Run: `npm test -- src/api/client.test.ts src/api/contracts.test.ts`
Expected: all assertions pass; no API test reaches an external host.

### Task 2: Connect authentication, user administration and notifications (F01-F02, F16)

**Files:**
- Modify: `frontend/src/context/AuthContext.tsx`
- Modify: `frontend/src/pages/public/LoginPage.tsx`
- Modify: `frontend/src/pages/staff/AdminRbacPage.tsx`
- Modify: `frontend/src/layouts/StaffLayout.tsx`
- Modify: `frontend/src/App.tsx`
- Modify: `backend/src/main/java/com/repairhub/backend/common/UserProfile.java`
- Test: `frontend/src/api/auth.test.ts`
- Test: `frontend/src/api/adminNotifications.test.ts`
- Test: `frontend/src/pages/staff/AdminRbacPage.test.tsx`
- Test: `frontend/src/context/AuthContext.integration.test.tsx`
- Test: `frontend/src/layouts/StaffLayout.test.tsx`

**Interfaces:**
- Consumes: Task 1 `auth.ts`, `directory.ts`, `monitoring.ts` and shared `ApiResponse<T>`.
- Produces: staff route session from returned `UserProfile`; live user and notification states.

- [ ] **Step 1: Add API tests for login/logout and notification list/read/read-all contracts, plus AuthContext and StaffLayout integration tests.**

Assert successful login stores access token, refresh token and returned user; logout removes session even if API logout returns an error; notifications display backend unread count/items.

- [ ] **Step 2: Add tests for user search/filter/create/edit/lock/unlock/delete API payloads and server error presentation.**

- [ ] **Step 3: Replace static user rows and notification drawer items with API-backed state; populate the branch selector from `/branches`.**

Expose create/edit/status/soft-delete actions only for ADMIN; MANAGER may read users; refresh rows after successful mutation.
Test empty user/notification lists separately from rejected requests, and verify an API error presents a retryable message.

- [ ] **Step 4: Run API/UI tests and `npm run build`.**

Expected: tests pass and build exits 0.

### Task 3: Connect customer/device directory, intake and evidence upload (F03-F06)

**Files:**
- Modify: `frontend/src/pages/staff/IntakePage.tsx`
- Create: `frontend/src/pages/staff/CustomerDirectoryPage.tsx`
- Modify: `frontend/src/App.tsx`
- Modify: `frontend/src/layouts/StaffLayout.tsx`
- Create: `frontend/src/api/intake.ts`
- Create: `backend/src/main/java/com/repairhub/backend/common/CustomerHistoryView.java`
- Modify: `backend/src/main/java/com/repairhub/backend/controller/DirectoryController.java`
- Modify: `backend/src/main/java/com/repairhub/backend/service/DirectoryService.java`
- Modify: `backend/src/main/java/com/repairhub/backend/repository/CustomerRepository.java`
- Modify: `backend/src/main/java/com/repairhub/backend/controller/TicketController.java`
- Modify: `backend/src/main/java/com/repairhub/backend/common/TicketView.java`
- Modify: `backend/src/main/java/com/repairhub/backend/service/TicketService.java`
- Test: `frontend/src/api/intake.test.ts`
- Test: `frontend/src/pages/staff/IntakePage.test.tsx`
- Test: `backend/src/test/java/com/repairhub/backend/IntakeContractTest.java`
- Test: `backend/src/test/java/com/repairhub/backend/CustomerHistoryContractTest.java`

**Interfaces:**
- Consumes: Task 1 directory/ticket/evidence functions.
- Produces: `submitIntake(input: IntakeFormData): Promise<TicketView>`; upload sequence returns `EvidenceInput[]` with `phase`, `objectKey`, `contentType`, `sha256`, `description`.
- Produces `GET /customers/{id}/history` as a staff-authorized `CustomerHistoryView` containing recent repair `TicketView`s and warranties, to satisfy the customer-history tabs in F03.
- `CustomerHistoryView` is `record CustomerHistoryView(List<TicketView> tickets, List<Warranty> warranties)`.
- Add `issueDescription` to `TicketView`; never include `devicePassword`.

- [ ] **Step 1: Add frontend contract tests for customer lookup/create, device lookup/create, presigned upload and ticket create body.**

Assert file bytes upload to returned `uploadUrl` with `Content-Type`, SHA-256 metadata is computed with Web Crypto, evidence POST occurs only after upload success, and ticket JSON includes customer/device UUIDs and evidence array.
Add `IntakePage.test.tsx`: an upload failure retains form values, shows an error and never submits the ticket.

- [ ] **Step 2: Add backend tests for the response fields needed to identify a ticket after creation/listing and for intake evidence validation.**

Assert ticket responses contain ticket code, status, customer/device IDs and issue description without device password.

- [ ] **Step 3: Implement intake form payload composition and update backend `TicketView` only if response fields are missing.**

Do not pass `FormData` directly as the ticket DTO. Create or select customer/device records first, then create the ticket with IDs and successful evidence metadata.

- [ ] **Step 4: Add customer directory search/create/edit/soft-delete and customer detail repair/warranty history tabs.**

Implement `DirectoryService.customerHistory(UUID customerId)` and expose it as `GET /customers/{id}/history`; reject delete when an active ticket exists and keep Technician read-only.

- [ ] **Step 5: Verify failure cases: duplicate phone/identifier, upload failure, expired upload URL and ticket validation error retain the form and show actionable error.**

- [ ] **Step 6: Run `npm run build`; backend Java compilation is included in the Docker image build in Task 9.**

### Task 4: Connect ticket workflow, assignment, quotations and parts inventory (F07-F11)

**Files:**
- Modify: `frontend/src/pages/staff/WorkflowKanbanPage.tsx`
- Modify: `frontend/src/pages/staff/InventoryTransferPage.tsx`
- Create: `frontend/src/pages/staff/TicketDetailPanel.tsx`
- Modify: `frontend/src/api/tickets.ts`
- Modify: `frontend/src/api/inventory.ts`
- Modify: `backend/src/main/java/com/repairhub/backend/controller/TicketController.java`
- Modify: `backend/src/main/java/com/repairhub/backend/service/TicketService.java`
- Test: `frontend/src/api/workflow.test.ts`
- Test: `frontend/src/api/quotationInventory.test.ts`
- Test: `frontend/src/pages/staff/WorkflowKanbanPage.test.tsx`
- Test: `backend/src/test/java/com/repairhub/backend/TicketAccessScopeTest.java`

**Interfaces:**
- Consumes: Task 1 ticket/inventory functions and Task 3 `TicketView`.
- Produces: a ticket detail panel using `getTicket`, `getTicketTimeline`, `listTicketEvidence`, `listTicketQuotes`, `transitionTicket`, `assignTicket`, `createQuotation`, `usePart`, and `returnPart`.
- Inventory UI uses actual `/parts` and stock/use/return endpoints; it does not claim stock transfers exist.

- [ ] **Step 1: Add API contract tests for ticket search/list/detail, assignment, status transitions, quotations, part issue and return.**

Assert exact IDs, enum values, quote response reason and quantity fields are sent; 403/409 remain visible as operation failures.
Add backend tests asserting managers/receptionists see only permitted branch tickets and technicians see only assigned tickets.
Add `WorkflowKanbanPage.test.tsx`: an empty API list renders “no tickets”; a rejected request renders a retryable error; a technician cannot see manager-only assignment controls.

- [ ] **Step 2: Implement workflow filters, ticket detail, role/state-aware actions, assignment and quotation editor/response.**

Refetch affected ticket/timeline/quote data after each successful mutation; preserve the old view and show an explicit error on failure.

- [ ] **Step 3: Replace transfer demo with live parts stock list and authorized stock-in/issue/return controls.**

- [ ] **Step 4: Run focused frontend tests/build and relevant backend workflow tests.**

### Task 5: Connect customer portal and service reviews (F17-F18)

**Files:**
- Modify: `frontend/src/pages/public/CustomerPortalPage.tsx`
- Modify: `frontend/src/api/portal.ts`
- Test: `frontend/src/api/portal.test.ts`
- Test: `frontend/src/pages/public/CustomerPortalPage.test.tsx`
- Test: `backend/src/test/java/com/repairhub/backend/PortalContractTest.java`

**Interfaces:**
- Consumes: Task 1 `lookupPortalTicket`, `respondPortalQuote`, `submitPortalReview`.
- Portal proof payload: `{ ticketCode: string; phoneLast4: string }`.
- Portal ticket response: `PortalTicketView` with status, priority, brand/model, masked identifier, received/expected completion, timeline, evidence and quotations.

- [ ] **Step 1: Add tests for lookup endpoint/body, masked response rendering, quote decision and review eligibility/error response.**

Add `CustomerPortalPage.test.tsx`: rejected lookup renders an error distinct from no matches; successful lookup renders the actual API timeline and quote decision.

- [ ] **Step 2: Correct frontend from `/portal/tickets/lookup` to `/portal/lookup` and map the full backend response.**

- [ ] **Step 3: Add portal actions for quote approve/reject (rejection requires reason) and review (1–5 score) only when eligible.**

- [ ] **Step 4: Add backend tests proving public response excludes private customer contact, device password, internal audit and unmasked identifiers.**

- [ ] **Step 5: Run focused frontend tests/build and backend portal contract test.**

### Task 6: Connect warranty, claims, SLA, device journey and dashboard (F12-F15, F19-F20)

**Files:**
- Modify: `frontend/src/pages/staff/WarrantyJourneyPage.tsx`
- Modify: `frontend/src/pages/staff/DashboardPage.tsx`
- Modify: `frontend/src/api/warranty.ts`
- Modify: `frontend/src/api/monitoring.ts`
- Modify: `backend/src/main/java/com/repairhub/backend/service/DashboardService.java`
- Modify: `backend/src/main/java/com/repairhub/backend/controller/TicketController.java`
- Modify: `backend/src/main/java/com/repairhub/backend/common/DashboardMetrics.java`
- Test: `frontend/src/api/warrantyDashboard.test.ts`
- Test: `frontend/src/pages/staff/WarrantyJourneyPage.test.tsx`
- Test: `frontend/src/pages/staff/DashboardPage.test.tsx`
- Test: `backend/src/test/java/com/repairhub/backend/DashboardJourneyContractTest.java`

**Interfaces:**
- Consumes: Task 1 warranty/monitoring functions and ticket detail contracts.
- Produces: IMEI/serial warranty lookup, warranty claim/update actions, device journey, and date-filtered dashboard metrics.
- Dashboard authorization is role-scoped: ADMIN may view global metrics; MANAGER/RECEPTIONIST are scoped to their branch; TECHNICIAN sees only personal KPI data.

- [ ] **Step 1: Add tests for warranty lookup by identifier, claims, status/update reason, device journey and dashboard date query.**

Add screen tests that distinguish API error from zero warranties/zero metrics and ensure empty results do not show a sample passport.

- [ ] **Step 2: Replace placeholder warranty lookup/passport/timeline with data from `/portal/warranty`, `/warranties`, `/warranties/{id}/claims`, and `/devices/{id}/journey`.**

- [ ] **Step 3: Add SLA policy list/upsert/audit UI controls for ADMIN/MANAGER using `/sla-policies` APIs.**

- [ ] **Step 4: Connect dashboard date filters and metrics to `/dashboard`; distinguish API errors, no metrics and actual zero metrics.**

- [ ] **Step 5: Enforce dashboard role scope in `DashboardService.metrics(LocalDate from, LocalDate to, UUID actorId)` and allow the four staff roles at the controller boundary.**

Assert ADMIN global scope, MANAGER/RECEPTIONIST branch scope, and TECHNICIAN assigned-ticket KPI scope in `DashboardJourneyContractTest`.

- [ ] **Step 6: Run focused frontend tests/build and backend dashboard/journey contract tests.**

### Task 7: End-to-end integration, regression and documentation

**Files:**
- Modify: `frontend/src/App.tsx`
- Modify: `frontend/src/layouts/StaffLayout.tsx`

**Interfaces:**
- Consumes: domain API functions and screens from Tasks 1-6.
- Produces: verified route access and end-to-end flow using the existing backend contracts.

- [ ] **Step 1: Walk through route/session access, public portal lookup and API error states manually.**

- [ ] **Step 2: Walk through customer/device selection through intake/evidence, assignment, quote response, repair/parts, QA/handover/delivery, warranty and review against a running backend.**

- [ ] **Step 3: Confirm route access and end-to-end flow do not report success when the backend returns errors.**

### Task 8: Bootstrap only the initial admin and remove backend sample records

**Files:**
- Modify: `backend/src/main/java/com/repairhub/backend/config/DataInitializer.java`
- Modify: `backend/src/main/resources/application.yml`
- Modify: `.env.example`
- Modify: `render.yaml`

**Interfaces:**
- Consumes: `BOOTSTRAP_ADMIN_EMAIL` (default `admin@repairhub.vn`) and required `BOOTSTRAP_ADMIN_PASSWORD`.
- Produces: one initial ADMIN bound to the minimum default branch; no startup-created sample SLA policies or business records.

- [ ] **Step 1: Remove SLA policy seeding and require explicit bootstrap credentials before creating an admin.**

Keep the minimum branch only when no active branch exists. Validate the password has at least 12 characters with uppercase, lowercase, digit and non-alphanumeric character. Never log the secret or overwrite an existing account's password.

- [ ] **Step 2: Reject a bootstrap email already owned by a non-ADMIN instead of silently elevating it; accept an existing ADMIN without changing it.**

- [ ] **Step 3: Replace usable example credentials with placeholders, wire the configured admin email/password through local Compose and Render environment, and document that the password is supplied out-of-band.**

- [ ] **Step 4: Verify the backend Docker image build succeeds with the existing Maven test-skip package command; do not run Maven tests per user request.**

### Task 9: Run the complete application through persistent Docker Compose

**Files:**
- Modify: `docker-compose.yml`
- Create: `frontend/Dockerfile`
- Create: `frontend/nginx.conf`
- Modify: `backend/Dockerfile`
- Modify: `backend/src/main/resources/application.yml`
- Modify: `backend/src/main/java/com/repairhub/backend/config/MinioConfig.java`
- Modify: `backend/src/main/java/com/repairhub/backend/service/EvidenceStorageService.java`
- Create: `infra/minio/cors.xml`
- Create: `infra/minio/init-bucket.sh`

**Interfaces:**
- Consumes: Task 8 required admin bootstrap environment and existing named volumes.
- Produces: Compose services `frontend`, `backend`, `postgres`, `redis`, `minio`; optional `ai-service` profile; browser-accessible MinIO signed URLs.

- [ ] **Step 1: Add a non-root Nginx frontend image with Vite build argument `VITE_API_BASE_URL` and SPA deep-link fallback.**

- [ ] **Step 2: Add backend service discovery, health dependencies, configurable host ports and `BOOTSTRAP_ADMIN_PASSWORD` required environment.**

- [ ] **Step 3: Add optional AI profile and idempotent MinIO bucket/CORS initialization for the configured frontend origin.**

- [ ] **Step 4: Separate MinIO internal and browser-facing endpoints for signed URLs without exposing MinIO credentials to the frontend.**

- [ ] **Step 5: Run `docker compose --env-file .env.example config` and `docker compose --env-file .env.example build`; both must exit 0.**

- [ ] **Step 6: Confirm named volumes remain attached and README warns against `docker compose down -v`.**

### Task 10: Remove remaining fabricated frontend data

**Files:**
- Modify: `frontend/src/pages/public/LandingPage.tsx`
- Modify: `frontend/src/pages/staff/DashboardPage.tsx`
- Modify: `frontend/src/pages/staff/WorkflowKanbanPage.tsx`
- Modify: `frontend/src/pages/staff/InventoryTransferPage.tsx`
- Modify: `frontend/src/pages/staff/WarrantyJourneyPage.tsx`
- Delete: `frontend/src/demoFreeData.ts`
- Delete: `frontend/src/demoFreeData.test.ts`

**Interfaces:**
- Consumes: Task 1 typed APIs and completed Tasks 2, 4 and 6 API-backed screen states.
- Produces: no fabricated dashboard figures, ticket previews, user/notification examples, inventory transfers or device passports.

- [ ] **Step 1: Replace the static landing dashboard preview with product capability copy that contains no ticket IDs, customer/device records or metric values.**

- [ ] **Step 2: Ensure operational pages render only backend state and distinguish loading, API error, actual empty results and returned zero metrics.**

- [ ] **Step 3: Remove `demoFreeData.ts` only after no operational component imports its normalizers; remove now-obsolete tests if they only assert fallback behavior.**

- [ ] **Step 4: Use focused repository search to confirm no fake operational records remain; do not remove enum labels, form options or explanatory product text.**

### Task 11: Final Docker-first documentation and validation

**Files:**
- Modify: `README.md`

- [ ] **Step 1: Document copying `.env.example` to ignored `.env`, replacing all placeholders, starting Compose, default admin email, frontend/API/MinIO URLs, optional AI profile and volume persistence.**

- [ ] **Step 2: Run `docker compose --env-file .env.example config` and frontend production build; do not run automated test suites.**

- [ ] **Step 3: Check `git status --short`; preserve unrelated existing modifications and confirm no `.env`, build output, credentials or generated files are included.**

