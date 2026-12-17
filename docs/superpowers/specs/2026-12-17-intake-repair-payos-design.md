# Tiếp nhận, sửa chữa và thanh toán PayOS - Design

## Intent

Hoàn thiện luồng vận hành RepairHub để nhân viên có thể tiếp nhận thiết bị, theo dõi và xử lý sửa chữa bằng dữ liệu lưu thật, sau đó ghi nhận thanh toán qua PayOS. Mục tiêu là thay dữ liệu demo ở bảng Kanban/tài chính bằng thao tác frontend gọi backend, giữ nguyên cấu trúc React + TypeScript và Spring Boot hiện tại.

## Goals

- Tiếp nhận khách hàng/thiết bị, tạo phiếu và lưu bằng chứng đầu vào qua API và MinIO.
- Hiển thị bảng công việc bằng phiếu thật; phân công kỹ thuật viên, xem chi tiết/lịch sử và chuyển trạng thái thông qua các endpoint thật.
- Hỗ trợ các thao tác sửa chữa sẵn có ở backend: báo giá, phản hồi báo giá từ portal, quản lý linh kiện, kiểm tra chất lượng, ảnh bàn giao và đóng phiếu theo đúng điều kiện backend.
- Tích hợp tạo giao dịch/đường dẫn thanh toán PayOS ở backend; nhân viên khởi tạo thanh toán toàn bộ báo giá đã duyệt trong một lần; xác minh webhook theo giao thức PayOS; cập nhật thanh toán/đối soát từ trạng thái đã xác thực. Hỗ trợ hoàn tiền toàn bộ qua thao tác nhân viên có phân quyền. Không để frontend nắm bí mật.
- Cung cấp trạng thái tải, lỗi có thể thử lại, thành công và rỗng; không dùng dữ liệu mẫu để giả lập thành công.
- Bảo toàn các thay đổi có sẵn trong workspace, kể cả các thay đổi frontend đang chưa commit.

## Non-goals

- Viết lại toàn bộ sản phẩm, thiết kế lại hệ thống giao diện hoặc thay stack.
- Tích hợp thêm provider thanh toán khác, SMS/email hoặc OCR.
- Khẳng định tiền mặt/chuyển khoản ngoài PayOS là thanh toán tự động đã xác minh.
- Hỗ trợ thu cọc/trả nhiều đợt hoặc hoàn tiền một phần trong phiên bản này; scope hoàn tiền là hoàn toàn bộ giao dịch.
- Thay đổi schema nếu hợp đồng hiện có đáp ứng được; nếu cần thì thêm migration mới, không sửa migration đã chạy.

## Anti-goals

- Không hiển thị phiếu, giao dịch, doanh thu, trạng thái hoặc thông báo mẫu như dữ liệu thực.
- Không cho phép UI bỏ qua quy tắc quyền, chi nhánh, trạng thái, báo giá được duyệt, kiểm tra số tiền hoặc bằng chứng bàn giao.
- Không đánh dấu thanh toán thành công theo redirect phía trình duyệt; nguồn xác nhận là webhook PayOS hợp lệ và đã đối chiếu.
- Không ghi credential, webhook secret hoặc dữ liệu nhạy cảm vào source, tài liệu hoặc frontend bundle.

## Approaches

1. **Nối Kanban vào API trước, rồi hoàn thiện vòng đời sửa chữa và PayOS (được chọn).** Ưu tiên dữ liệu thật trên bảng và dùng các hợp đồng hiện tại, sau đó bổ sung thao tác còn thiếu theo từng bước. Đáp ứng được việc dùng thật nhưng cần phối hợp frontend/backend và kiểm thử luồng tích hợp.
2. **Chỉ thay dữ liệu mẫu bằng endpoint danh sách/chuyển trạng thái.** Nhanh hơn, nhưng để lại báo giá, linh kiện, bàn giao và thanh toán như các phần rời rạc; không đáp ứng yêu cầu toàn luồng.
3. **Dựng một hệ thống mới hoặc chỉ giữ mock frontend.** Không phù hợp vì dự án đã có backend và các endpoint domain; mock không tạo được giao dịch thật.

Lựa chọn: triển khai cả phần kết nối Kanban cơ bản và luồng đầy đủ, gồm PayOS, trên kiến trúc hiện tại.

## Existing state and evidence

- `frontend/src/pages/staff/IntakePage.tsx` đã gọi API để tìm/tạo khách hàng và thiết bị, tải ảnh bằng chứng rồi tạo phiếu; form hiện yêu cầu tối thiểu một ảnh hiện trạng.
- `frontend/src/api/intake.ts` dùng `uploadEvidence` và `createTicket`; API client tập trung tại `frontend/src/api/client.ts`.
- `frontend/src/pages/staff/WorkflowKanbanPage.tsx` hiện khởi tạo từ `INITIAL_TICKETS` và giữ cập nhật ở state trình duyệt, không gọi API.
- `TicketController` và `TicketService` đã có list/detail/tạo phiếu, phân công, chuyển trạng thái, timeline, quotation, inventory, evidence, ticket payments và warranty-related routes. Backend kiểm tra vai trò, chi nhánh, chuyển trạng thái, báo giá đã duyệt trước khi sửa và ảnh bàn giao trước khi giao.
- `backend/src/main/java/com/repairhub/backend/service/PaymentService.java` hiện xử lý một webhook nội bộ có chữ ký HMAC riêng. Chưa có API backend tạo payment link theo PayOS hoặc xác minh chữ ký webhook chuẩn PayOS.
- `frontend/src/pages/staff/FinanceReconciliationPage.tsx` hiện dùng giao dịch/tổng hợp tĩnh; `VietQrModal.tsx` tạo QR VietQR từ URL public, chưa khởi tạo giao dịch PayOS.
- `docker-compose.yml` và `application.yml` đang có `PAYMENT_WEBHOOK_SECRET`; chưa có nhóm cấu hình PayOS. `README.md` yêu cầu callback thanh toán phải dùng TLS, rate limiting và xác minh chữ ký provider.

## End-user flow

```text
Nhân viên đăng nhập
  -> tìm hoặc tạo khách hàng và thiết bị
  -> chụp/chọn ảnh hiện trạng và tạo phiếu
  -> bảng công việc tải phiếu thật
  -> phân công kỹ thuật viên và ghi nhận chẩn đoán
  -> tạo báo giá -> khách duyệt/từ chối qua portal
  -> sửa chữa, xuất/trả linh kiện và ghi nhận tiến độ
  -> QC -> ảnh bàn giao -> giao thiết bị
  -> tạo giao dịch PayOS -> khách thanh toán
  -> webhook PayOS được xác minh -> trạng thái và đối soát cập nhật
```

Thứ tự thu tiền so với bàn giao phải bám vào quy tắc nghiệp vụ/backend hiện hữu: thanh toán phải gắn với báo giá được duyệt, còn không được tự thêm điều kiện chặn giao máy nếu acceptance chưa xác nhận và backend hiện không yêu cầu điều đó.

## Functional design

### Intake

- Giữ quy trình tìm/tạo khách hàng, chọn/tạo thiết bị, xác thực dữ liệu tối thiểu và tải ảnh lên MinIO.
- Hiển thị đúng lỗi từ API; khi tạo phiếu lỗi thì giữ các trường đã nhập để sửa/thử lại.
- Sau khi tạo phiếu thành công, hiển thị mã phiếu thực và cho mở chi tiết phiếu hoặc tìm thấy phiếu ngay trong bảng.
- Không gửi mật khẩu thiết bị nếu người dùng không cung cấp/khách không đồng ý; không đưa secret vào log hoặc hiển thị lại.

### Repair workflow

- Xóa dữ liệu giả khỏi Kanban; tải danh sách từ `GET /tickets`, cho lọc/tìm kiếm bằng dữ liệu backend và làm mới sau mỗi mutation.
- Map chính xác `TicketStatus` backend sang các cột hiện có; không dùng status giả như `INTAKE`, `QUOTING`, `REPAIRING` nếu không trùng enum/backend transition graph.
- Chi tiết phiếu đọc dữ liệu khách hàng, thiết bị, ảnh, timeline và báo giá từ API; nếu DTO thiếu trường cho UI thì bổ sung DTO có chọn lọc, không serialize entity nhạy cảm.
- Thao tác phân công, chuyển trạng thái, tạo báo giá, phản hồi khách, xuất/trả linh kiện, evidence và bàn giao đều gọi API; chỉ enable theo khả năng hiện tại và role để cải thiện UX. Backend tiếp tục là nguồn thực thi quyền.
- Không cho chuyển trạng thái thành công cục bộ trước khi server xác nhận; sau mutation lỗi giữ dữ liệu và báo lỗi có thể hành động.

### PayOS

- Backend là bên duy nhất gọi PayOS API tạo payment link và giữ Client ID, API key, checksum key dưới biến môi trường/secret store; tuyệt đối không đặt key ở `VITE_*`.
- Payment link gắn với phiếu và toàn bộ báo giá được duyệt; mỗi báo giá được thanh toán một lần. Order code/reference phải duy nhất và liên kết được tới phiếu/giao dịch nội bộ.
- Nhân viên có quyền tạo link/QR từ màn hình tác nghiệp/tài chính để khách thanh toán. Frontend gọi endpoint backend đã xác thực, hiển thị thông tin/QR/checkout URL trả về, và tải lại trạng thái từ backend. Redirect/return URL chỉ phục vụ điều hướng UX, không xác nhận đã thu tiền.
- Cho phép thay link hết hạn/thất bại; backend hủy/đóng link cũ nếu provider hỗ trợ, bảo đảm không có nhiều link đang hiệu lực cùng thu một khoản. Xác minh trạng thái link trước khi tạo link thay thế.
- Webhook public phải kiểm tra chữ ký theo đặc tả PayOS chính thức, xác minh order reference, phiếu, số tiền, trạng thái và tính duy nhất trước khi cập nhật; xử lý retry/idempotency an toàn. Giữ bảo vệ chống trùng event/order; không nhận trạng thái từ browser thay cho provider.
- Cho phép nhân viên có phân quyền yêu cầu hoàn toàn bộ một giao dịch đã thanh toán; backend gọi thao tác hoàn tiền của PayOS, lưu yêu cầu/trạng thái và đối chiếu callback/kết quả provider. Hoàn tiền không được mô phỏng cục bộ hoặc ghi nhận thành công chỉ theo phản hồi browser.
- Tài chính/đối soát chỉ hiển thị giao dịch từ backend, trạng thái, số tiền, thời gian và tham chiếu PayOS. Lọc theo phạm vi chi nhánh/role theo backend. Loại bỏ số liệu mẫu hiện tại.
- Chi tiết chữ ký, tên header/payload, thứ tự callback và yêu cầu xác minh order phải được đối chiếu với tài liệu PayOS chính thức trước khi viết integration code; không suy ra giao thức từ webhook nội bộ hiện nay.

## Acceptance criteria

- Tiếp nhận một thiết bị có ảnh đầu vào tạo ra một phiếu lưu trong backend; phiếu xuất hiện trên Kanban sau reload. Thiếu bằng chứng/thiết bị/khách không thể tạo phiếu; API lỗi không làm mất form.
- Danh sách Kanban không chứa dữ liệu giả; mọi thao tác thành công sau refresh vẫn đúng, thao tác trái phép/trạng thái không hợp lệ hiển thị lỗi backend.
- Người dùng có thể tiến hành các bước báo giá/duyệt, sửa chữa/linh kiện, QC và bàn giao theo đúng điều kiện backend; timeline và evidence phản ánh dữ liệu đã lưu.
- Hệ thống tạo checkout/QR PayOS từ backend cho khoản tiền gắn với phiếu/báo giá; webhook hợp lệ chuyển giao dịch thành đã trả và cập nhật UI sau khi tải lại.
- Webhook giả mạo, sai số tiền, sai order reference hoặc callback lặp không tạo hoặc sửa giao dịch sai; redirect client không thể tự đánh dấu PAID.
- Link hết hạn/thất bại có thể được thay mới mà không để lại nhiều link hiệu lực cho khoản phải thu; UI hiển thị trạng thái link/payment.
- Người dùng được phân quyền có thể yêu cầu hoàn toàn bộ giao dịch đã thanh toán; status/refund reference được lưu và xác nhận từ PayOS; hoàn tiền một phần không xuất hiện trong UI.
- Màn hình tài chính/chi tiết phiếu hiển thị giao dịch thật và trạng thái chưa thanh toán/đang xử lý/lỗi/đã thanh toán/hoàn tiền, không dùng tổng hợp demo.
- Các test frontend/backend bao phủ contract/request validation, transition/error paths, chữ ký PayOS, đối chiếu số tiền, idempotency và luồng UI/API; build frontend và `mvn test` phải chạy khi hoàn thiện phần tương ứng.

## Constraints

- Frontend: React + TypeScript; mọi request đi qua `frontend/src/api/client.ts`; giao diện tiếng Việt; giữ CSS/components hiện có.
- Backend: Java 21/Spring Boot; giữ Controller → Service → Repository, DTO validation, authorization và branch scope.
- Database: mọi schema change dùng migration mới.
- Không sửa hay reset các thay đổi hiện hữu của người dùng; trước khi thực thi phải phân biệt diff sẵn có với diff của task này.
- Không triển khai hay kiểm thử giao dịch tiền thật; dùng sandbox/test mode PayOS và credential do người dùng tự cung cấp qua secret store/env.
- Tích hợp PayOS phụ thuộc tài khoản/merchant, callback URL HTTPS có thể truy cập từ PayOS và cấu hình env; không thể xác nhận callback production nếu thiếu các điều kiện này.

## Decisions for implementation

- Dùng backend integration với PayOS, không gọi PayOS trực tiếp từ trình duyệt.
- Giữ UI/workflow hiện có làm nền, nhưng thay các tập dữ liệu tĩnh bằng API thật.
- Dùng tài khoản test/sandbox cho xác minh; không commit hoặc yêu cầu người dùng dán secret vào chat.
- Cập nhật/tạo tài liệu cấu hình triển khai khi bổ sung các biến PayOS; các tên biến và hợp đồng chi tiết phải theo code/đặc tả PayOS đã xác minh.
- V1 thu toàn bộ báo giá một lần; nhân viên khởi tạo. Khi link hết hạn/thất bại, tạo link thay thế nhưng không cho nhiều link cùng hiệu lực. Hoàn tiền toàn bộ được bao gồm; hoàn tiền một phần không nằm trong scope.
- Hoàn tiền yêu cầu phân quyền nhân viên; triển khai sẽ dùng role/branch scope hiện có và bổ sung policy rõ ràng nếu hợp đồng hiện tại chưa đủ.

## Not yet specified

- Chưa rõ tài khoản PayOS sandbox/merchant và URL công khai cho webhook; sẽ để cấu hình qua môi trường triển khai, không chặn source implementation.
- Chưa quy định thu tiền trước hay sau khi bàn giao; giữ logic backend hiện tại, không tự đặt payment thành điều kiện giao máy nếu chưa có yêu cầu nghiệp vụ.
- Chưa có yêu cầu giữ VietQR/cash/bank transfer song song; chỉ PayOS được tính là giao dịch online xác minh bởi provider trong phạm vi này.
