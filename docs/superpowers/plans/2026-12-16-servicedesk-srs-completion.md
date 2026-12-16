# ServiceDesk SRS Completion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Hoàn thiện F01-F20 trong monorepo RepairHub để luồng sửa chữa hoạt động end-to-end với dữ liệu thật, phân quyền và kiểm thử.

**Architecture:** Giữ kiến trúc hiện có: React SPA gọi REST qua `frontend/src/api/client.ts`; Spring Boot phân tách Controller/Service/Repository; PostgreSQL qua JPA/Flyway; FastAPI OCR là service độc lập; Redis/WebSocket/MinIO là infrastructure bổ sung.

**Tech Stack:** React 18, TypeScript 5.7, Vite 6, Spring Boot 3.4, Java 21, PostgreSQL, Flyway, Redis, MinIO, FastAPI/Python.

**Spec:** `docs/SRS_ServiceDesk_v1.0.docx.md`; implementation design: `docs/superpowers/2026-12-16-servicedesk-srs-completion-design.md`

## Global Constraints

- Frontend sử dụng tiếng Việt nhất quán; tên file, component, biến và type dùng tiếng Anh.
- Mọi lời gọi API frontend đi qua `frontend/src/api/client.ts`.
- Backend tuân thủ Controller -> Service -> Repository và validate tại DTO/Controller.
- RBAC và branch scope phải được kiểm tra ở endpoint nghiệp vụ.
- Không sửa migration đã chạy; mọi thay đổi schema dùng migration Flyway mới.
- Không hardcode secret, API key hoặc URL backend; không commit `.env`, `target`, `dist`, `node_modules`, `.venv`.
- Chỉ báo cáo hoàn thành sau khi frontend build, backend test/compile và smoke test khả thi đều đã chạy.

## Review Focus

- Sai vai trò truy cập endpoint: test F01/F02 chặn role không có quyền trước khi truy cập dữ liệu.
- Chuyển trạng thái phiếu không hợp lệ: test `RECEIVED -> DELIVERED` và mọi chuyển terminal đều bị chặn.
- Phiếu chưa báo giá/thiếu bằng chứng: test không cho sửa hoặc bàn giao khi điều kiện bắt buộc thiếu.
- Tồn kho âm hoặc hoàn linh kiện sai: test stock không âm, locked/used/returned được cân bằng.
- Dữ liệu dashboard/portal giả hoặc stale: test dashboard lấy metrics từ backend và portal chỉ cho mã phiếu hợp lệ.

---

### Task 1: Establish baseline and traceability

**Files:**
- Create: `backend/src/test/java/com/repairhub/backend/ServiceDeskTraceabilityTest.java`
- Modify: `frontend/src/pages/staff/DashboardPage.tsx`
- Modify: `frontend/src/pages/staff/WarrantyJourneyPage.tsx`
- Modify: `frontend/src/pages/staff/InventoryTransferPage.tsx`

**Interfaces:**
- Consumes: existing REST contracts under `/api/v1` and SRS F01-F20.
- Produces: a failing baseline suite where currently missing behavior is explicit, plus removal of obvious hard-coded demo data.

- [ ] **Step 1: Write a baseline test that verifies the known production configuration has no public mutation endpoints.**

Name: `ServiceDeskTraceabilityTest.publicMutationsRequireAuthentication`
Assert: `/api/v1/auth/**`, `/api/v1/portal/**`, `/api/v1/payments/webhook/**`, `/ws/**`, `/actuator/health` remain public; all remaining mutation endpoints require authentication.

- [ ] **Step 2: Run `mvn test -Dtest=ServiceDeskTraceabilityTest` and record the current result.**

Run: `cd backend && .\mvnw.cmd test -Dtest=ServiceDeskTraceabilityTest`
Expected: test suite reports its test result explicitly; if the suite cannot compile, fix test infrastructure first without changing production behavior.

- [ ] **Step 3: Replace hard-coded dashboard metrics, chart data and priority tickets with API-driven data or explicit loading/empty states.**

Use existing `/api/v1/dashboard` contract from `TicketController` or correct the contract consistently rather than retaining `/monitoring/dashboard`.

- [ ] **Step 4: Remove demo passport/transfer values from production-facing pages unless they are clearly marked as preview-only.**

- [ ] **Step 5: Run `npm run build` and `mvn test`; record baseline pass/fail.**

### Task 2: Complete authentication and user administration (F01-F02)

**Files:**
- Modify: `backend/src/main/java/com/repairhub/backend/service/AuthService.java`
- Modify: `backend/src/main/java/com/repairhub/backend/controller/AuthController.java`
- Modify: `backend/src/main/java/com/repairhub/backend/service/DirectoryService.java`
- Modify: `backend/src/main/java/com/repairhub/backend/controller/DirectoryController.java`
- Modify: `frontend/src/context/AuthContext.tsx`
- Modify: `frontend/src/pages/public/LoginPage.tsx`
- Modify: `frontend/src/pages/staff/AdminRbacPage.tsx`
- Test: `backend/src/test/java/com/repairhub/backend/AuthAndUserTest.java`

**Interfaces:**
- Produces: login/refresh/logout behavior; `createUser`, `updateUser`, `setUserStatus`, `deleteUser` in `DirectoryService`.
- Uses: existing `UserRole`, `AccountStatus`, `RefreshToken`, `AuditService`.

- [ ] **Step 1: Add tests for `LOGIN_WRONG_PASSWORD`, five failures within 15 minutes, locked account, refresh/logout revocation and 403 for wrong role.**

Assert the response messages match SRS; assert no password or refresh token is returned in audit/log payloads.

- [ ] **Step 2: Add tests for user duplicate email, password complexity, soft delete, last-admin protection and technician-with-open-tickets lock warning.**

- [ ] **Step 3: Implement only the missing guards and refresh/revoke behavior in `AuthService` and `DirectoryService`.**

- [ ] **Step 4: Add role-aware user management UI and refresh handling in existing React pages.**

- [ ] **Step 5: Run targeted tests and frontend build.**

### Task 3: Complete customers and devices (F03-F04)

**Files:**
- Modify: `backend/src/main/java/com/repairhub/backend/service/DirectoryService.java`
- Modify: `backend/src/main/java/com/repairhub/backend/controller/DirectoryController.java`
- Modify: `frontend/src/pages/staff/IntakePage.tsx`
- Test: `backend/src/test/java/com/repairhub/backend/CustomerDeviceTest.java`

**Interfaces:**
- Produces: normalized customer/device records and ownership history.
- Uses: existing `Customer`, `Device`, `OwnershipHistory`, `RepairTicket` repositories.

- [ ] **Step 1: Add tests for 10-digit phone normalization, duplicate phone, customer soft-delete with open ticket, device IMEI/serial uniqueness and ownership transfer.**

- [ ] **Step 2: Implement normalized CRUD and detail history in `DirectoryService`; expose existing endpoints consistently in `DirectoryController`.**

- [ ] **Step 3: Add customer search, customer detail history and device ownership UI to `IntakePage` or focused components.**

- [ ] **Step 4: Run targeted tests and frontend build.**

### Task 4: Complete intake and evidence workflow (F05-F06)

**Files:**
- Modify: `backend/src/main/java/com/repairhub/backend/service/TicketService.java`
- Modify: `backend/src/main/java/com/repairhub/backend/controller/TicketController.java`
- Modify: `backend/src/main/java/com/repairhub/backend/service/EvidenceStorageService.java`
- Modify: `frontend/src/pages/staff/IntakePage.tsx`
- Test: `backend/src/test/java/com/repairhub/backend/IntakeEvidenceTest.java`

**Interfaces:**
- Produces: at least one intake evidence item before ticket creation; handover evidence before delivery.
- Produces: evidence records with phase, object key, checksum and capture time.

- [ ] **Step 1: Add tests for missing customer/device/issue/evidence and duplicate active ticket for one device.**

- [ ] **Step 2: Add tests for missing intake/handover evidence, invalid evidence type and MinIO upload URL binding.**

- [ ] **Step 3: Implement missing validation and evidence integrity checks in `TicketService` and `EvidenceStorageService`.**

- [ ] **Step 4: Connect intake form upload/preview and prevent submission until required evidence exists.**

- [ ] **Step 5: Run targeted tests and frontend build.**

### Task 5: Complete ticket state machine and assignment (F07-F09)

**Files:**
- Modify: `backend/src/main/java/com/repairhub/backend/service/TicketService.java`
- Modify: `backend/src/main/java/com/repairhub/backend/controller/TicketController.java`
- Modify: `frontend/src/pages/staff/WorkflowKanbanPage.tsx`
- Test: `backend/src/test/java/com/repairhub/backend/TicketWorkflowTest.java`

**Interfaces:**
- Produces: only valid transitions in `TRANSITIONS`.
- Produces: assignment that moves `RECEIVED` to `INSPECTING` and blocks terminal/duplicate assignment.

- [ ] **Step 1: Add parameterized tests for every valid and invalid transition in the SRS state machine.**

- [ ] **Step 2: Add tests for hold/cancel reason length, approved quote before repair, and handover evidence before delivered.**

- [ ] **Step 3: Implement role/branch checks and missing guards without weakening existing transition rules.**

- [ ] **Step 4: Replace Kanban mock actions with API transitions and assignment, including disabled/denied actions.**

- [ ] **Step 5: Run targeted tests and frontend build.**

### Task 6: Complete quotation and parts workflow (F10-F11)

**Files:**
- Modify: `backend/src/main/java/com/repairhub/backend/service/TicketService.java`
- Modify: `backend/src/main/java/com/repairhub/backend/controller/TicketController.java`
- Modify: `backend/src/main/java/com/repairhub/backend/service/DirectoryService.java`
- Modify: `frontend/src/pages/staff/WorkflowKanbanPage.tsx`
- Test: `backend/src/test/java/com/repairhub/backend/QuotationPartsTest.java`

**Interfaces:**
- Produces: quotation version/sent/approved/rejected/cancelled states.
- Produces: locked, used and returned part quantities that never make stock negative.

- [ ] **Step 1: Add tests for quotation versions, customer approval/rejection, positive/discount totals and superseded drafts.**

- [ ] **Step 2: Add tests for stock reservation, insufficient stock, usage and return quantity.**

- [ ] **Step 3: Implement missing transaction and quantity guards in `TicketService` and inventory endpoints.**

- [ ] **Step 4: Add quotation approval and parts usage UI to the workflow page.**

- [ ] **Step 5: Run targeted tests and frontend build.**

### Task 7: Complete warranty, SLA and notifications (F12-F16)

**Files:**
- Modify: `backend/src/main/java/com/repairhub/backend/service/WarrantyService.java`
- Modify: `backend/src/main/java/com/repairhub/backend/service/MonitoringScheduler.java`
- Modify: `backend/src/main/java/com/repairhub/backend/service/NotificationService.java`
- Modify: `backend/src/main/java/com/repairhub/backend/controller/WarrantyController.java`
- Modify: `backend/src/main/java/com/repairhub/backend/controller/NotificationController.java`
- Modify: `frontend/src/pages/staff/WarrantyJourneyPage.tsx`
- Modify: `frontend/src/pages/staff/DashboardPage.tsx`
- Test: `backend/src/test/java/com/repairhub/backend/WarrantyMonitoringTest.java`

**Interfaces:**
- Produces: warranty activation at delivery, active/expired/claimed checks and claim resolution.
- Produces: SLA at-risk/overdue/paused/resumed observations and notification deduplication.

- [ ] **Step 1: Add tests for warranty activation, IMEI/serial lookup, claim validity and claim resolution.**

- [ ] **Step 2: Add tests for SLA pause on waiting/on-hold and overdue notification behavior.**

- [ ] **Step 3: Implement missing warranty/SLA/notification paths and API responses.**

- [ ] **Step 4: Replace warranty demo UI and dashboard SLA cards with API data.**

- [ ] **Step 5: Run targeted tests and frontend build.**

### Task 8: Complete customer portal, review, dashboard and journey (F17-F20)

**Files:**
- Modify: `backend/src/main/java/com/repairhub/backend/service/PortalService.java`
- Modify: `backend/src/main/java/com/repairhub/backend/controller/PortalController.java`
- Modify: `backend/src/main/java/com/repairhub/backend/service/DashboardService.java`
- Modify: `backend/src/main/java/com/repairhub/backend/controller/ReviewController.java`
- Modify: `frontend/src/pages/public/CustomerPortalPage.tsx`
- Modify: `frontend/src/pages/staff/DashboardPage.tsx`
- Test: `backend/src/test/java/com/repairhub/backend/PortalDashboardTest.java`

**Interfaces:**
- Produces: public lookup only for tracking token plus ticket code/phone policy already in the SRS.
- Produces: review, real metrics and complete before/after device timeline.

- [ ] **Step 1: Add tests for public lookup rate/format, review allowed after delivery, duplicate review and ticket privacy.**

- [ ] **Step 2: Add tests for dashboard metrics and a complete device journey with intake/handover evidence.**

- [ ] **Step 3: Implement missing portal/privacy/dashboard behavior and API consistency.**

- [ ] **Step 4: Connect customer portal and dashboard to API data; remove hard-coded chart/priority values.**

- [ ] **Step 5: Run targeted tests and frontend build.**

### Task 9: Final integration, AI OCR and verification

**Files:**
- Modify: `ai-service/main.py`
- Modify: `ai-service/ocr_service.py`
- Modify: `frontend/src/pages/staff/IntakePage.tsx`
- Modify: `README.md`
- Test: `backend/src/test/java/com/repairhub/backend/IntegrationSmokeTest.java`
- Test: `ai-service/tests/test_ocr_service.py`

**Interfaces:**
- Produces: OCR extraction contract for IMEI/serial consumed by intake UI.
- Produces: documented end-to-end smoke sequence and verification evidence.

- [ ] **Step 1: Add OCR tests for valid IMEI, valid serial and image/error edge cases.**

- [ ] **Step 2: Implement or repair OCR endpoint contract and frontend wiring.**

- [ ] **Step 3: Add a backend end-to-end smoke test covering create -> inspect -> quote -> approve -> repair -> QA -> complete -> deliver.**

- [ ] **Step 4: Run the smallest and then complete verification: `npm run build` in `frontend/`, `mvn test` in `backend/`, AI tests, and k6 smoke if dependencies are available.**

- [ ] **Step 5: Update README only with verified setup and behavior changes.**

