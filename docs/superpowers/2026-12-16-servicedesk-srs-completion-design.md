# ServiceDesk SRS Completion Design

## Intent and why

Hoàn thiện toàn bộ hệ thống RepairHub/ServiceDesk theo SRS-SERVICEDESK-2026-V1.0, để luồng sửa chữa hoạt động end-to-end từ tiếp nhận, chẩn đoán, báo giá, xuất kho, sửa chữa, QA, bàn giao, bảo hành, thanh toán, đánh giá và báo cáo.

## Goals

- Tái sử dụng monorepo hiện có: React/Vite/TypeScript, Spring Boot 3/JPA/PostgreSQL, FastAPI OCR.
- Bảo đảm các chức năng bắt buộc F01-F20 được nối giữa frontend và backend.
- Giữ máy trạng thái phiếu sửa chữa, RBAC theo vai trò, Audit Log, SLA và lưu vết bằng chứng nhất quán.
- Loại dần dữ liệu giả trên dashboard và các trang nghiệp vụ; hiển thị dữ liệu lấy từ API.
- Thêm hoặc bổ sung test cho hành vi nghiệp vụ quan trọng và chạy các kiểm tra build/test hiện có.

## Non-goals

- Không viết lại kiến trúc hoặc chuyển sang framework mới.
- Không thay đổi các quyết định deployment trong `render.yaml` nếu không cần để hoàn thiện tính năng.
- Không triển khai tích hợp thanh toán hoặc SMS/email thật ngoài cấu hình hiện có trừ khi SRS yêu cầu dữ liệu hoặc contract đã được cung cấp.
- Không thay đổi dữ liệu migration đã chạy; mọi thay đổi schema mới phải dùng migration mới.

## Anti-goals

- Không giữ dữ liệu demo làm kết quả dashboard hoặc luồng nghiệp vụ chính.
- Không mở endpoint nghiệp vụ cho sai vai trò, bỏ qua chuyển trạng thái hoặc thay đổi dữ liệu ngoài scope chi nhánh.
- Không kết thúc bằng thay đổi code chưa được build/test xác nhận.

## Constraints

- Frontend: TypeScript nghiêm ngặt, lời gọi API đi qua `src/api/client.ts`, UI tiếng Việt nhất quán.
- Backend: Controller -> Service -> Repository, validate DTO/boundary, kiểm tra RBAC và branch scope.
- Không commit secret, không hardcode URL backend hoặc credential.
- Giữ nguyên các thay đổi đang có trong worktree trừ khi chúng xung đột trực tiếp với yêu cầu.
- Backend Java 21 và frontend React/Vite hiện hữu.

## Approaches considered

1. **Gap-closing theo SRS trên stack hiện có (được chọn):** Đối chiếu code với từng tính năng, thêm phần thiếu, sửa sai logic, nối API/UI, rồi test.
   - Ưu điểm: nhanh, ít rủi ro, tận dụng infrastructure và dữ liệu đã thiết kế.
   - Nhược điểm: cần audit kỹ để tránh luồng một phần.
2. Viết lại toàn bộ hệ thống bằng stack hoặc design mới.
   - Không phù hợp vì đã có monorepo và phần triển khai lớn.
3. Chỉ hoàn thiện UI với dữ liệu giả.
   - Không đáp ứng yêu cầu vận hành, bảo mật hoặc nghiệp vụ thực tế.

## Implementation approach

1. Xây traceability F01-F20: xác nhận requirement, acceptance criteria, endpoint/backend, trang frontend, test.
2. Hoàn thiện backend theo phân hệ: xác thực/RBAC, danh mục, phiếu, trạng thái, bằng chứng, báo giá, kho, bảo hành, SLA, notification, portal, review và dashboard.
3. Hoàn thiện frontend theo role: route, màn hình theo vai trò, form, API, xác nhận hành động, loading/error/empty state.
4. Kết nối AI OCR và device passport/journey theo contract hiện có.
5. Thêm test tập trung cho state transitions, RBAC/branch scope, quotation/part flow, warranty và portal.
6. Chạy build frontend, `mvn test` hoặc `mvn compile`, kiểm tra AI và smoke test khả thi.

## Remaining decisions for the builder

- Chọn implementation detail của từng API khi SRS không quy định field hoặc response, miễn giữ contract hiện có hoặc thêm backward-compatible field.
- Ưu tiên các F01-F20 bắt buộc trước các phần "nên có" nhưng vẫn không bỏ qua requirement đã phát sinh trong UI/SRS.
- Với yêu cầu phụ thuộc dịch vụ ngoài không có credential thật, chỉ giữ contract/config rõ ràng và không giả lập thành thành công thật.
