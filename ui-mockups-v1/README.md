# ServiceDesk — Mẫu giao diện v1 để duyệt (CHƯA CHÍNH THỨC)

> Nguồn nghiệp vụ: `../SRS_ServiceDesk_v1.0.docx.md` (SRS-SERVICEDESK-2026-V1.0, F01–F20).
> Mẫu được sinh bằng **Google Stitch MCP**, thiết kế lại cho **viewport desktop chuẩn 1920×1080**.
> Thư mục `frontend/` chính thức **không bị thay đổi** — duyệt xong mới chuyển sang React.

## Cách duyệt nhanh

Mở `index.html` trong thư mục này bằng trình duyệt (không cần chạy server). Trong đó có ảnh chụp
1920×1080 và link mở từng mẫu HTML.

| Mẫu | File ảnh 1920×1080 | File HTML | Đối tượng dùng |
|---|---|---|---|
| 1. Tổng quan vận hành & Kanban phiếu | `screens-1920x1080/01-dashboard-kanban-1920x1080.png` | `screens-1920x1080/01-dashboard-kanban.html` | Quản lý, Kỹ thuật viên (desktop) |
| 2. Tiếp nhận thiết bị & bằng chứng | `screens-1920x1080/02-tiep-nhan-bang-chung-1920x1080.png` | `screens-1920x1080/02-tiep-nhan-bang-chung.html` | Lễ tân/CSKH tại quầy (desktop/tablet) |
| 3. Cổng khách hàng tra cứu | `screens/03-portal-khach.png` (mobile) | `screens/03-portal-khach.html` | Khách hàng (mobile-first) |
| 4. Người dùng & Phân quyền (RBAC) | `screens-1920x1080/04-users-rbac-1920x1080.png` | `screens-1920x1080/04-users-rbac.html` | Quản trị viên Admin (desktop, theme sáng) |

## Chuẩn kích thước 1920×1080

- Hai màn desktop (mẫu 1, 2) đã được Stitch `edit_screens` chỉnh lại với yêu cầu viewport Full HD
  1920×1080, sau đó HTML được render tại đúng cửa sổ 1920×1080 bằng Edge headless:
  ảnh chụp kiểm chứng bằng **1920×1080 px** cho cả hai file
  (`01-dashboard-kanban-1920x1080.png`, `02-tiep-nhan-bang-chung-1920x1080.png`).
- Lưu ý kỹ thuật: Stitch xuất canvas dài (2560px bề ngang, nội dung cuộn dọc) — đó là bản
  `screens-1920x1080/raw-stitch/` để xem toàn bộ nội dung. Bản duyệt chính là ảnh 1920×1080
  (above-the-fold như khi mở app thật) kèm HTML cuộn được trong viewport 1920×1080.
- Mẫu 3 là ngoại lệ có chủ đích: SRS §2.1 yêu cầu Customer Portal tối ưu mobile, nên giữ
  bản mobile (Stitch xuất 780px bề ngang) thay vì ép 1920×1080. Nếu muốn thêm bản portal
  desktop 1920×1080 thì tạo thêm bằng Stitch khi duyệt.

## Chủ đề thiết kế (phù hợp trung tâm sửa chữa điện tử)

- **Cập nhật v2 — Dashboard đã chuyển sang theme sáng:** nền `#F4F8FA`, sidebar trắng chữ navy,
  mục chọn nền teal nhạt `#E6F7F3`, thẻ KPI/Kanban trắng viền nhạt, cảnh báo SLA dùng nền amber/đỏ nhạt
  nhưng vẫn đọc rõ mức khẩn. Kiểm chứng trên ảnh chụp 1920×1080: độ sáng trung bình tăng từ
  **219.5 → 247.6/255**, tỉ lệ pixel sáng **86.6% → 99%** so với bản tối cũ
  (`screens-1920x1080/dark-01-dashboard-kanban-1920x1080.png`, giữ để đối chiếu;
  bản Stitch sáng gốc ở `screens-1920x1080/raw-stitch-light/`).
  Mẫu tiếp nhận vẫn giữ sidebar navy — cần chốt có đồng bộ sang sáng luôn không (xem mục Cần chốt).
- **Navy kỹ thuật `#0B2233`** cho sidebar/vùng vận hành: cảm giác phòng lab – đáng tin cậy, đúng tính chất kỹ thuật.
- **Teal `#0FBFA8`** là màu hành động/trạng thái đạt; **amber** cho “sắp hết hạn SLA / chờ khách xác nhận”;
  **đỏ** cho quá hạn SLA và vết hư hỏng cần bằng chứng. Màu sắc gắn trực tiếp với ý nghĩa nghiệp vụ SLA, không trang trí thuần túy.
- Nhấn mạnh 3 trụ cột SRS: (1) máy trạng thái 8 bước RECEIVED → DELIVERED hiện diện ngay trên Kanban/timeline;
  (2) bằng chứng ảnh hiện trạng là thành phần bắt buộc ở màn tiếp nhận (F06) và đối chiếu khi bàn giao (F20);
  (3) đồng hồ SLA luôn hiển thị trên từng thẻ phiếu.
- Tên thương hiệu trong mẫu là **ServiceDesk** theo SRS.

## Đối chiếu SRS theo màn hình

| Mẫu | Tính năng bao phủ | Điểm cần kiểm tra khi duyệt |
|---|---|---|
| 1. Vận hành | F07, F08, F09, F14, F15, F19 (§2.4) | Kanban rút gọn 4 cột + dải 8 trạng thái có đủ rõ? Thanh cảnh báo SLA gấp có phù hợp? |
| 2. Tiếp nhận | F03, F04, F05, F06, F20 | Ghim vết trầy/nứt trên khung thiết bị + ảnh bắt buộc trước khi tạo phiếu có đúng yêu cầu quầy? Nút OCR IMEI có cần nổi bật hơn? |
| 3. Portal khách | F10, F13, F17, F18, F20 | Nút Đồng ý/Từ chối báo giá + ghi chú “SLA tạm dừng” có dễ hiểu? Thẻ bảo hành theo IMEI có cần thêm mã QR? |
| 4. Người dùng & RBAC | F01, F02 (§2.3) | Cảnh báo EX-F02-02 (khóa KTV đang giữ phiếu) và chặn khóa EX-F02-03 (Admin duy nhất) đã hiển thị đúng vị trí chưa? Modal thêm nhân viên có cần thêm chọn ca làm/chi nhánh mặc định không? |

Dữ liệu trong mẫu (SRV-261211-0024, iPhone 14 Pro lỗi Face ID, báo giá 1.250.000đ, KPI…) là dữ liệu giả lập nhất quán giữa các màn hình để duyệt hình thức.

## Stitch MCP đã cài ở đâu

- Cấu hình global của Kilo: `~/.config/kilo/kilo.jsonc` → mục `mcp.stitch`
  (`type: remote`, `url: https://stitch.googleapis.com/mcp`, `enabled: true`, header `X-Goog-Api-Key`).
  Key **không** nằm trong project này (đã kiểm tra: không xuất hiện trong `ui-mockups-v1/`).
- Project Stitch: “ServiceDesk - Mau giao dien v1 (de duyet)” — `projects/15073043405383367037` (PRIVATE),
  design system “ServiceDesk Kỹ Thuật” (`assets/f405455fee0f464d8f278c920af3c565`).
- Session Kilo hiện tại đã gọi trực tiếp giao thức MCP tới endpoint Stitch (initialize + tools/list: 18 tools,
  create_project, generate_screen_from_text, edit_screens, download_file…).
  Để các tool `stitch_*` xuất hiện như tool gốc của Kilo, cần **restart Kilo / mở session mới** sau khi cài config.

## Cần chốt trước khi đưa vào chính thức

1. **Tên thương hiệu:** mẫu dùng *ServiceDesk* (theo SRS), nhưng frontend hiện tại đang dùng *RepairHub* — chọn một tên duy nhất.
2. **Màu chủ đạo:** giữ navy/teal như mẫu, hay đổi sang bảng màu khác của trung tâm?
3. **Kanban:** đủ 8 cột trạng thái, hay rút gọn 4 cột + dải trạng thái như mẫu 1?
4. **Mẫu 3:** chỉ mobile, hay cần thêm bản portal desktop 1920×1080?
5. **Đồng bộ theme sáng:** dashboard đã sáng; mẫu tiếp nhận và portal có chuyển sang sáng luôn để thống nhất?

## Bước tiếp theo sau duyệt

Chuyển HTML của Stitch thành component React trong `../frontend/src` (không copy nguyên HTML),
giữ design token navy/teal/amber, nối các nút với API sẵn có (`/tickets`, `/portal/tickets/lookup`,…) và
đối chiếu lại ma trận RBAC §2.3 theo từng vai trò.
