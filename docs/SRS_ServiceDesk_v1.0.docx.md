

| TÀI LIỆU ĐẶC TẢ KỸ THUẬT & PHÂN TÍCH NGHIỆP VỤ | PHIÊN BẢN 1.0 |
| :---- | ----: |

**SOFTWARE REQUIREMENTS SPECIFICATION (SRS)**

**TÀI LIỆU ĐẶC TẢ YÊU CẦU PHẦN MỀM**

**SERVICEDESK – HỆ THỐNG QUẢN LÝ SỬA CHỮA,**  
**BẢO HÀNH VÀ CHĂM SÓC KHÁCH HÀNG**

| TÓM TẮT PHẠM VI & MỤC TIÊU NỀN TẢNG SERVICEDESK ServiceDesk là nền tảng quản lý tập trung giúp trung tâm sửa chữa kiểm soát toàn bộ vòng đời thiết bị từ lúc đặt lịch, tiếp nhận, thu thập bằng chứng hình ảnh, chẩn đoán kỹ thuật, báo giá, xuất kho linh kiện, sửa chữa, bàn giao đến theo dõi bảo hành và chăm sóc khách hàng. Hệ thống chuẩn hóa quy trình vận hành minh bạch, giảm thiểu tranh chấp nhờ lưu vết bằng chứng trước/sau kèm Audit Log và chủ động giám sát cam kết SLA để ngăn ngừa phiếu quá hạn. |
| :---- |

| Thuộc tính kiểm soát | Thông tin chi tiết |
| :---- | :---- |
| **Mã tài liệu** | SRS-SERVICEDESK-2026-V1.0 |
| **Tên dự án** | ServiceDesk – Hệ thống quản lý sửa chữa, bảo hành và chăm sóc khách hàng |
| **Lĩnh vực nghiệp vụ** | Quản lý dịch vụ sửa chữa / CRM / Customer Support |
| **Người thực hiện** | Đào Xuân Khánh |
| **Thời gian triển khai** | 10 tuần (07/12/2026 – 14/02/2027) |
| **Phạm vi đặc tả** | 20 tính năng cốt lõi (F01 – F20) trên 12 phân hệ nghiệp vụ |
| **Kiến trúc công nghệ** | Frontend: React SPA  \|  Backend: Java Spring Boot, Spring Security (JWT)  \|  DB: Relational SQL & Docker |
| **Chuẩn tài liệu áp dụng** | IEEE Std 830-1998 / ISO/IEC/IEEE 29148:2018 |

**LỊCH SỬ THAY ĐỔI VÀ KIỂM SOÁT PHIÊN BẢN TÀI LIỆU**

| Phiên bản | Ngày cập nhật | Tác giả | Nội dung thay đổi chính |
| :---- | :---- | :---- | :---- |
| **1.0** | 09/12/2026 | Đào Xuân Khánh | Khởi tạo và hoàn thiện toàn bộ đặc tả nghiệp vụ chi tiết cho 20 tính năng (F01 – F20), mô hình máy trạng thái, ma trận RBAC, lược đồ dữ liệu logic và tiêu chí nghiệm thu. |

**CẤU TRÚC TỔNG QUAN TÀI LIỆU SRS**

| Mục | Tên phần | Tóm tắt nội dung đặc tả |
| :---- | :---- | :---- |
| **Phần 1** | Giới thiệu tổng quan | Mục đích, phạm vi hệ thống, bài toán nghiệp vụ thực tiễn, bảng thuật ngữ viết tắt và chuẩn tuân thủ. |
| **Phần 2** | Mô tả tổng quan & Phân quyền | Kiến trúc công nghệ phân tầng, phân tích 5 tác nhân, ma trận RBAC 20 chức năng, máy trạng thái phiếu sửa chữa và giả định hệ thống. |
| **Phần 3** | Đặc tả yêu cầu chức năng (F01–F20) | Đặc tả sâu luồng xử lý chính, luồng ngoại lệ, quy tắc nghiệp vụ (BR), dữ liệu vào/ra và tiêu chí nghiệm thu (AC) cho 20 tính năng. |
| **Phần 4** | Mô hình dữ liệu logic (ERD) | Thiết kế 17 bảng dữ liệu quan hệ, khóa chính/ngoại, chỉ mục tìm kiếm nhanh IMEI/mã phiếu và ràng buộc toàn vẹn. |
| **Phần 5** | Yêu cầu phi chức năng (NFR) | Tiêu chuẩn bảo mật JWT/SHA-256, hiệu năng phản hồi, tối ưu ảnh bằng chứng, giao dịch ACID và tương thích đa thiết bị. |
| **Phần 6** | Ma trận truy xuất & Lộ trình | Ma trận truy xuất yêu cầu (RTM F01–F20), kế hoạch triển khai 10 tuần và phương án kiểm soát rủi ro. |

| PHẦN 1: GIỚI THIỆU TỔNG QUAN *Mục đích, phạm vi hệ thống, bối cảnh vận hành và chuẩn thuật ngữ* |
| :---- |

**1.1. Mục đích tài liệu và đối tượng sử dụng**

Tài liệu Đặc tả Yêu cầu Phần mềm (Software Requirements Specification – SRS) này định nghĩa đầy đủ, chính xác và nhất quán toàn bộ yêu cầu chức năng, quy tắc nghiệp vụ, luồng trạng thái xử lý và yêu cầu phi chức năng của hệ thống ServiceDesk. Tài liệu đóng vai trò cơ sở kỹ thuật chuẩn mực cho các bên liên quan trong suốt vòng đời phát triển phần mềm:

* **Phân tích nghiệp vụ & Thiết kế hệ thống:** Làm căn cứ xây dựng sơ đồ thực thể liên kết (ERD), thiết kế đặc tả RESTful API và giao diện người dùng (UI/UX Wireframe).  
* **Đội ngũ phát triển (Backend & Frontend Developers):** Hiểu rõ từng luồng xử lý, điều kiện chuyển trạng thái, quy tắc kiểm tra hợp lệ dữ liệu và các trường hợp ngoại lệ cần xử lý.  
* **Đội ngũ kiểm thử (QA/QC):** Xây dựng kịch bản kiểm thử (Test Cases) và đối chiếu trực tiếp với danh sách Tiêu chí nghiệm thu (Acceptance Criteria) của từng tính năng F01 – F20.  
* **Quản lý dự án & Giảng viên hướng dẫn:** Theo dõi phạm vi sản phẩm, đánh giá mức độ hoàn thiện theo từng cột mốc tuần và nghiệm thu sản phẩm cuối kỳ.

**1.2. Phạm vi hệ thống và mục tiêu nghiệp vụ cốt lõi**

ServiceDesk được xây dựng nhằm số hóa toàn diện quy trình vận hành tại các trung tâm sửa chữa thiết bị điện tử, điện thoại, laptop, máy tính bảng và thiết bị gia dụng. Hệ thống bao phủ khép kín từ thời điểm khách hàng mang thiết bị đến quầy tiếp nhận cho đến giai đoạn hậu mãi và bảo hành.

**Bốn trụ cột mục tiêu nghiệp vụ của ServiceDesk bao gồm:**

* **1\. Chuẩn hóa quy trình tiếp nhận và sửa chữa khép kín:** Kiểm soát thiết bị xuyên suốt vòng đời từ Tiếp nhận \-\> Kiểm tra \-\> Báo giá \-\> Chờ xác nhận \-\> Đang sửa \-\> Kiểm tra chất lượng \-\> Hoàn tất \-\> Đã bàn giao; ngăn chặn triệt để tình trạng bỏ sót công đoạn hoặc thất lạc máy.  
* **2\. Giảm thiểu tranh chấp với khách hàng bằng bằng chứng số:** Lưu trữ bắt buộc hình ảnh hiện trạng ngoại quan lúc tiếp nhận và lúc bàn giao, ghi nhận chi tiết phụ kiện kèm theo và lưu vết mọi thao tác chỉnh sửa qua Audit Log.  
* **3\. Minh bạch tiến độ và chi phí dịch vụ:** Cho phép khách hàng tự tra cứu trạng thái phiếu sửa chữa theo thời gian thực qua Customer Portal, xem lịch sử xử lý, ngày dự kiến hoàn thành và chủ động phê duyệt báo giá trước khi sửa.  
* **4\. Giám sát cam kết dịch vụ (SLA) và bảo hành chính xác:** Tự động đo lường thời gian xử lý từng phiếu, cảnh báo sớm các phiếu sắp quá hạn hoặc tồn đọng, đồng thời quản lý chính xác hiệu lực bảo hành theo từng mã IMEI/Serial.

**1.3. Bối cảnh vận hành và bài toán thực tiễn giải quyết**

Trong mô hình trung tâm sửa chữa truyền thống quản lý bằng sổ sách giấy hoặc bảng tính rời rạc, doanh nghiệp thường đối mặt với bốn rủi ro vận hành nghiêm trọng mà ServiceDesk được thiết kế để khắc phục tận gốc:

| Vấn đề vận hành hiện hữu | Hệ quả thực tế | Giải pháp nghiệp vụ trên ServiceDesk |
| :---- | :---- | :---- |
| **Tranh chấp ngoại quan & phụ kiện** | Khách hàng khiếu nại máy bị trầy xước thêm hoặc thiếu phụ kiện sau sửa chữa nhưng quầy tiếp nhận không có ảnh đối chiếu. | Bắt buộc chụp/upload ảnh hiện trạng kèm dấu thời gian lúc tiếp nhận (F06) và đối chiếu trực tiếp ảnh trước/sau khi bàn giao (F20). |
| **Tắc nghẽn thông tin & chậm tiến độ** | Lễ tân không nắm được kỹ thuật viên nào đang giữ máy, máy đang chờ linh kiện hay đã sửa xong, dẫn đến trễ hẹn trả khách. | Áp dụng máy trạng thái 8 bước (F08), phân công kỹ thuật viên minh bạch (F09) và cảnh báo tự động phiếu sắp quá hạn SLA / tồn đọng (F14, F15). |
| **Sai lệch chi phí & thất thoát linh kiện** | Kỹ thuật viên tự ý thay linh kiện chưa có sự đồng ý của khách hoặc không thống kê được số lượng linh kiện đã xuất dùng. | Tách bạch quy trình lập và xác nhận báo giá trước khi sửa (F10) kết hợp quản lý xuất/tồn kho linh kiện gắn với từng phiếu (F11). |
| **Nhầm lẫn thời hạn bảo hành** | Khó xác minh máy quay lại sửa có còn nằm trong thời hạn bảo hành của lần sửa trước hay không, làm giảm trải nghiệm CSKH. | Tự động sinh hồ sơ bảo hành sau bàn giao (F12) và hỗ trợ tra cứu tức thì hiệu lực bảo hành theo mã IMEI/Serial (F13). |

**1.4. Bảng thuật ngữ, định nghĩa và chữ viết tắt**

| Thuật ngữ / Viết tắt | Định nghĩa và phạm vi áp dụng trong hệ thống |
| :---- | :---- |
| **SRS** | Software Requirements Specification – Tài liệu đặc tả yêu cầu phần mềm. |
| **Repair Ticket** | Phiếu tiếp nhận sửa chữa, đại diện cho một lượt tiếp nhận và xử lý dịch vụ của một thiết bị cụ thể. |
| **IMEI / Serial (SN)** | Mã định danh quốc tế của thiết bị di động (IMEI) hoặc số sê-ri định danh duy nhất của nhà sản xuất (Serial Number). |
| **SLA** | Service Level Agreement – Cam kết mức độ dịch vụ về thời gian xử lý tối đa cho phiếu sửa chữa. |
| **RBAC** | Role-Based Access Control – Cơ chế kiểm soát quyền truy cập hệ thống dựa trên vai trò của người dùng. |
| **JWT** | JSON Web Token – Chuẩn mã thông báo bảo mật phục vụ xác thực phiên đăng nhập phi trạng thái giữa Frontend và Backend. |
| **Audit Log** | Nhật ký kiểm toán hệ thống, ghi lại toàn bộ lịch sử thao tác tạo, sửa, xóa hoặc chuyển trạng thái dữ liệu của người dùng. |
| **Customer Portal** | Cổng thông tin tự phục vụ dành cho khách hàng tra cứu tiến độ phiếu sửa chữa, lịch sử bảo hành và gửi đánh giá dịch vụ. |
| **KPI** | Key Performance Indicator – Chỉ số đo lường hiệu suất hoạt động của trung tâm và từng kỹ thuật viên. |

**1.5. Tài liệu tham chiếu và chuẩn tuân thủ**

* **Tài liệu quản lý dự án gốc:** Tệp kế hoạch và backlog tính năng ServiceDesk (ServiceDesk\_2.xlsx – các sheet Tổng quan, Tính năng F01–F20, Kế hoạch tuần, Nhật ký làm việc, Rủi ro).  
* **Chuẩn kỹ thuật đặc tả:** IEEE Std 830-1998 (IEEE Recommended Practice for Software Requirements Specifications) và ISO/IEC/IEEE 29148:2018.

| PHẦN 2: MÔ TẢ TỔNG QUAN KIẾN TRÚC & PHÂN QUYỀN *Kiến trúc hệ thống, phân tích tác nhân, ma trận RBAC và máy trạng thái* |
| :---- |

**2.1. Bối cảnh sản phẩm và kiến trúc công nghệ tổng thể**

ServiceDesk được thiết kế theo kiến trúc ứng dụng Web hiện đại tách biệt rõ ràng giữa giao diện người dùng (Single Page Application) và dịch vụ xử lý nghiệp vụ (RESTful API Backend), triển khai đóng gói qua Docker để đảm bảo tính đồng nhất giữa môi trường phát triển và vận hành:

* **Tầng trình diễn (Frontend – React SPA):** Cung cấp ba không gian giao diện chuyên biệt: (1) Cổng vận hành nội bộ cho Admin, Quản lý, Lễ tân và Kỹ thuật viên; (2) Cổng tra cứu tự phục vụ (Customer Portal) tối ưu trên cả máy tính và điện thoại di động; (3) Giao diện thao tác nhanh tại quầy phục vụ tải ảnh bằng chứng và đối chiếu bàn giao.  
* **Tầng bảo mật & Cổng API (Spring Security & JWT):** Kiểm soát toàn bộ luồng truy cập bằng cơ chế xác thực JWT (Access Token & Refresh Token), áp đặt phân quyền RBAC đến từng endpoint API, giới hạn tần suất truy vấn (Rate Limiting) cho cổng tra cứu công khai và ghi nhận Audit Log tự động.  
* **Tầng nghiệp vụ cốt lõi (Backend – Java Spring Boot):** Tổ chức thành 8 cụm dịch vụ nghiệp vụ liên kết chặt chẽ, tích hợp bộ lập lịch chạy ngầm (Scheduled Tasks) để kiểm tra SLA và quét phiếu tồn đọng định kỳ.  
* **Tầng dữ liệu & Lưu trữ (Relational Database & Object Storage):** Sử dụng hệ quản trị cơ sở dữ liệu quan hệ (PostgreSQL / MySQL) đảm bảo tính toàn vẹn giao dịch ACID cho các nghiệp vụ chuyển trạng thái, báo giá và xuất kho linh kiện; lưu trữ hình ảnh bằng chứng kèm mã băm kiểm tra toàn vẹn.

![][image1]

*Hình 2.1: Kiến trúc phân tầng tổng thể hệ thống ServiceDesk*

**2.2. Đặc điểm người dùng và phân tích nhóm tác nhân (Actors)**

| Tác nhân (Actor) | Vai trò tổ chức | Trách nhiệm nghiệp vụ chính trên hệ thống |
| :---- | :---- | :---- |
| **Quản trị viên(Admin)** | Quản trị kỹ thuật hệ thống | Tạo, sửa, khóa tài khoản nhân viên; gán vai trò phân quyền; cấu hình tham số hệ thống; giám sát toàn bộ Audit Log bảo mật. |
| **Quản lý trung tâm(Manager)** | Điều hành vận hành & chất lượng | Phân công kỹ thuật viên theo khối lượng công việc; thiết lập định mức SLA; theo dõi cảnh báo quá hạn/tồn đọng; duyệt báo giá/chi phí ngoại lệ; xem Dashboard KPI. |
| **Lễ tân / CSKH(Receptionist)** | Giao tiếp khách hàng & quầy tiếp nhận | Quản lý hồ sơ khách hàng và thiết bị; lập phiếu tiếp nhận sửa chữa; chụp/upload ảnh bằng chứng; gửi báo giá cho khách; bàn giao máy; tạo và kiểm tra bảo hành. |
| **Kỹ thuật viên(Technician)** | Chẩn đoán & trực tiếp sửa chữa | Tiếp nhận phiếu được phân công; cập nhật kết quả kiểm tra kỹ thuật; đề xuất báo giá; ghi nhận linh kiện thay thế; cập nhật trạng thái và đóng phiếu sửa chữa. |
| **Khách hàng(Customer)** | Người sử dụng dịch vụ sửa chữa | Tra cứu tiến độ sửa chữa qua mã phiếu; xem lịch sử xử lý và ngày dự kiến hoàn thành; xác nhận đồng ý/từ chối báo giá; gửi đánh giá chất lượng dịch vụ. |

**2.3. Ma trận phân quyền chi tiết theo vai trò (RBAC Matrix)**

*Ký hiệu quyền hạn: C \= Tạo mới (Create), R \= Xem/Tra cứu (Read), U \= Cập nhật (Update), D \= Xóa/Khóa (Delete/Lock), A \= Phê duyệt/Xác nhận (Approve/Confirm), — \= Không có quyền truy cập.*

| Mã & Tên tính năng | Admin | Quản lý | Lễ tân / CSKH | Kỹ thuật viên | Khách hàng |
| :---- | :---: | :---: | :---: | :---: | :---: |
| **F01 – Đăng nhập & Phân quyền** | C, R, U | C, R, U | C, R, U | C, R, U | — |
| **F02 – Quản lý người dùng** | C, R, U, D | R | — | — | — |
| **F03 – Quản lý khách hàng** | R | R, U | C, R, U, D | R | R (Cá nhân) |
| **F04 – Quản lý thiết bị** | R | R, U | C, R, U | R | R (Cá nhân) |
| **F05 – Tiếp nhận thiết bị sửa chữa** | R | R, U | C, R, U | R | R (Phiếu của mình) |
| **F06 – Quản lý bằng chứng tiếp nhận** | R | R, U | C, R, U | C, R (Bổ sung) | R (Ảnh phiếu) |
| **F07 – Quản lý phiếu sửa chữa** | R | R, U | R | R, U (Đóng phiếu) | — |
| **F08 – Quản lý quy trình sửa chữa** | R | R, U | R, U (Tiếp nhận/Giao) | R, U (Kỹ thuật) | R (Timeline) |
| **F09 – Phân công kỹ thuật viên** | R | C, R, U | R | R (Phiếu được giao) | — |
| **F10 – Quản lý báo giá sửa chữa** | R | C, R, U, A | R, U (Gửi khách) | C, R, U (Đề xuất) | R, A (Duyệt/Từ chối) |
| **F11 – Quản lý linh kiện thay thế** | R | C, R, U | R | R, U (Ghi nhận dùng) | — |
| **F12 – Quản lý bảo hành** | R | R, U | C, R, U | R | R |
| **F13 – Kiểm tra hiệu lực bảo hành** | R | R | R | R | R |
| **F14 – SLA & Quá hạn xử lý** | C, R, U | C, R, U | R | R (Phiếu của mình) | — |
| **F15 – Cảnh báo phiếu tồn đọng** | R | R, U | R | R (Phiếu của mình) | — |
| **F16 – Notification Center** | R, U | R, U | R, U | R, U | R (Email/Portal) |
| **F17 – Tra cứu trạng thái khách hàng** | R | R | R | — | R (Mã phiếu) |
| **F18 – Đánh giá dịch vụ & phản hồi** | R | R, U | R | R (Xem điểm) | C, R |
| **F19 – Dashboard & Báo cáo vận hành** | R | R | R (Giới hạn quầy) | R (KPI cá nhân) | — |
| **F20 – Device Journey & Dispute Prevention** | R | R, A | R, U (Đối chiếu) | R | R (Timeline/Ảnh) |

**2.4. Mô hình máy trạng thái vòng đời phiếu sửa chữa (Ticket State Machine)**

Để đảm bảo tính nhất quán và loại bỏ hoàn toàn tình trạng nhảy cóc quy trình (tính năng F08), mọi phiếu sửa chữa trong hệ thống đều được điều phối bởi một máy trạng thái hữu hạn (Finite State Machine) gồm 8 trạng thái chính và 2 trạng thái ngoại lệ:

![][image2]

*Hình 2.2: Sơ đồ chuyển đổi trạng thái phiếu sửa chữa và cơ chế đồng hồ SLA*

| Trạng thái hiện tại | Trạng thái đích hợp lệ | Tác nhân thực hiện | Điều kiện chuyển tiếp & Tác động nghiệp vụ |
| :---- | :---- | :---- | :---- |
| **1\. RECEIVED(Tiếp nhận)** | 2\. INSPECTING hoặc10\. CANCELLED | Lễ tân / Quản lý / KTV | Đã lưu đủ thông tin khách, IMEI/SN thiết bị, mô tả lỗi và tối thiểu 01 ảnh hiện trạng (F06). Đồng hồ SLA bắt đầu đếm. |
| **2\. INSPECTING(Đang kiểm tra)** | 3\. QUOTED, 5\. REPAIRINGhoặc 7\. COMPLETED | Kỹ thuật viên | Đã phân công KTV (F09). KTV ghi nhận kết luận chẩn đoán kỹ thuật (F07). Cho phép đi thẳng tới REPAIRING nếu sửa bảo hành 0 đồng. |
| **3\. QUOTED(Đã báo giá)** | 4\. WAITING\_CONFIRMATION | Lễ tân / Quản lý | Đã tạo bảng báo giá chi tiết gồm phí linh kiện và công sửa chữa (F10). |
| **4\. WAITING\_CONFIRM(Chờ xác nhận)** | 5\. REPAIRING, 3\. QUOTEDhoặc 10\. CANCELLED | Khách hàng / Lễ tân | Đồng hồ SLA tạm dừng (Pause). Khách đồng ý báo giá \-\> REPAIRING; yêu cầu sửa giá \-\> QUOTED; từ chối \-\> CANCELLED. |
| **5\. REPAIRING(Đang sửa chữa)** | 6\. QA\_CHECKING, 9\. ON\_HOLDhoặc 3\. QUOTED | Kỹ thuật viên | Đồng hồ SLA tiếp tục đếm. KTV ghi nhận linh kiện thay thế (F11) và cập nhật nhật ký xử lý kỹ thuật (F07). |
| **6\. QA\_CHECKING(Kiểm tra chất lượng)** | 7\. COMPLETED hoặc5\. REPAIRING | Quản lý / KTV kiểm tra | Nếu đạt chất lượng \-\> COMPLETED; nếu phát hiện lỗi chưa triệt để \-\> trả về REPAIRING kèm ghi chú bắt buộc. |
| **7\. COMPLETED(Hoàn tất sửa chữa)** | 8\. DELIVERED | Lễ tân / Quản lý | Chốt thời gian hoàn thành SLA (đạt/quá hạn). Hệ thống gửi thông báo mời khách nhận máy (F16). |
| **8\. DELIVERED(Đã bàn giao)** | (Trạng thái kết thúc) | Lễ tân \+ Khách hàng | Bắt buộc đối chiếu ảnh trước/sau (F06, F20), thanh toán chi phí, tự động kích hoạt bảo hành (F12) và khóa chỉnh sửa phiếu. |
| **9\. ON\_HOLD(Tạm dừng)** | 5\. REPAIRING hoặc10\. CANCELLED | Kỹ thuật viên / Quản lý | Áp dụng khi chờ nhập linh kiện đặc thù. Tạm dừng đồng hồ SLA nhưng vẫn chịu giám sát cảnh báo tồn đọng (F15). |
| **10\. CANCELLED(Đã hủy)** | (Trạng thái kết thúc) | Lễ tân / Quản lý | Khách hủy sửa chữa. Hoàn trả linh kiện đã giữ chỗ (nếu có) và thực hiện đối chiếu bàn giao máy nguyên trạng. |

**2.5. Các giả định và phụ thuộc hệ thống**

* **Giả định về hạ tầng mạng & thiết bị tại quầy:** Quầy tiếp nhận và khu vực kỹ thuật được trang bị máy tính/tablet kết nối Internet ổn định, có camera hoặc thiết bị chụp ảnh độ phân giải tối thiểu 5MP để ghi nhận bằng chứng thiết bị.  
* **Giả định về chính sách vận hành trung tâm:** Mỗi thiết bị khi tiếp nhận đều có mã IMEI hoặc Serial Number hợp lệ (trường hợp thiết bị mất tem nhãn sẽ được cấp mã định danh nội bộ tại quầy). Trung tâm có cấu hình khung giờ làm việc chuẩn (VD: 08:00 – 18:00) để tính toán đồng hồ SLA chính xác.  
* **Phụ thuộc dịch vụ bên ngoài:** Tính năng gửi thông báo Email (F16) và gửi thông tin tra cứu/đánh giá cho khách hàng (F17, F18) phụ thuộc vào máy chủ SMTP hoặc dịch vụ Email API được cấu hình hợp lệ trong biến môi trường hệ thống.

| PHẦN 3: ĐẶC TẢ YÊU CẦU CHỨC NĂNG & NGHIỆP VỤ CHI TIẾT *Đặc tả toàn diện 20 tính năng (F01 – F20) theo từng phân hệ nghiệp vụ* |
| :---- |

**3.1. Phân hệ Quản lý Tài khoản và Phân quyền (Module: Tài khoản)**

| F01 – Đăng nhập & Phân quyền   \[BẮT BUỘC\] |  |  |  |
| :---- | :---- | :---- | :---- |
| **Phân hệ:** Tài khoản | **Tác nhân chính:** Admin, Quản lý, Lễ tân, Kỹ thuật viên | **Trạng thái hiện tại:** Đang thiết kế | **Mục tiêu hoàn thành:** Tuần 2 |

**User Story & Mục tiêu nghiệp vụ:** *Là quản trị viên hoặc nhân viên, tôi muốn đăng nhập hệ thống và được cấp quyền phù hợp với vai trò để quản lý công việc của mình.*

**Điều kiện tiên quyết (Pre-conditions):** Tài khoản nhân viên đã được Admin khởi tạo trên hệ thống (F02) và đang ở trạng thái hoạt động (ACTIVE).

**Điều kiện sau xử lý (Post-conditions):** Người dùng được cấp cặp mã xác thực JWT (Access Token & Refresh Token), truy cập đúng giao diện và chức năng thuộc vai trò được phân quyền.

**Luồng xử lý nghiệp vụ chính (Main Flow):**

**Bước 1\.** Người dùng truy cập trang đăng nhập nội bộ, nhập địa chỉ Email và Mật khẩu, sau đó nhấn nút 'Đăng nhập'.

**Bước 2\.** Frontend kiểm tra định dạng email và trường bắt buộc trước khi gửi yêu cầu POST /api/v1/auth/login.

**Bước 3\.** Backend truy vấn thông tin tài khoản theo Email, kiểm tra trạng thái tài khoản (ACTIVE) và đối chiếu mật khẩu đã băm bằng thuật toán BCrypt.

**Bước 4\.** Hệ thống sinh Access Token (thời hạn 30 phút, chứa userId, email, role) và Refresh Token (thời hạn 7 ngày, lưu trong bảng refresh\_tokens).

**Bước 5\.** Frontend lưu trữ token an toàn, giải mã vai trò (ADMIN, MANAGER, RECEPTIONIST, TECHNICIAN) và điều hướng người dùng đến màn hình làm việc mặc định tương ứng.

**Bước 6\.** Khi người dùng nhấn 'Đăng xuất', Frontend gọi API POST /api/v1/auth/logout; Backend thu hồi Refresh Token trong CSDL và vô hiệu hóa phiên làm việc hiện tại.

**Luồng ngoại lệ & Xử lý lỗi (Exception Flows):**

* **\[EX-F01-01\]** Sai email hoặc mật khẩu: Hệ thống trả về mã lỗi HTTP 401 với thông báo chung 'Email hoặc mật khẩu không chính xác' (không tiết lộ email có tồn tại hay không) và tăng bộ đếm đăng nhập sai.  
* **\[EX-F01-02\]** Đăng nhập sai quá ngưỡng: Nếu nhập sai liên tiếp 5 lần trong vòng 15 phút, tài khoản tự động khóa tạm thời 15 phút để chống tấn công dò mật khẩu.  
* **\[EX-F01-03\]** Tài khoản bị khóa bởi Admin: Trả về mã lỗi HTTP 403 'Tài khoản của bạn đã bị khóa, vui lòng liên hệ Quản trị viên'.  
* **\[EX-F01-04\]** Truy cập trái phép API: Nếu nhân viên gọi API ngoài phạm vi vai trò, Spring Security từ chối với mã lỗi HTTP 403 Forbidden và ghi nhận vào Audit Log.

**Quy tắc nghiệp vụ ràng buộc (Business Rules):**

* **BR-F01-01:** Hệ thống hỗ trợ chính xác 4 vai trò nội bộ: Admin, Quản lý (Manager), Lễ tân (Receptionist) và Kỹ thuật viên (Technician).  
* **BR-F01-02:** Mật khẩu tuyệt đối không được lưu dưới dạng văn bản thuần (Plaintext) hoặc xuất hiện trong log hệ thống.  
* **BR-F01-03:** Khi Access Token hết hạn, Frontend tự động dùng Refresh Token để gia hạn phiên ngầm; nếu Refresh Token hết hạn hoặc bị thu hồi, buộc người dùng đăng nhập lại.

**Dữ liệu vào / ra trọng yếu:** Đầu vào: Email, Password, RefreshToken \| Đầu ra: AccessToken (JWT), RefreshToken, UserProfile (id, fullName, role).

**Tiêu chí nghiệm thu (Acceptance Criteria):**

* **AC-F01-01:** Đăng nhập thành công bằng email và mật khẩu hợp lệ với cơ chế JWT Authentication.  
* **AC-F01-02:** Phân quyền chính xác 4 vai trò: Admin, Lễ tân, Kỹ thuật viên, Quản lý; chặn mọi truy cập trái thẩm quyền.  
* **AC-F01-03:** Đăng xuất thành công, thu hồi token và ngăn chặn sử dụng lại token cũ sau khi đăng xuất.

| F02 – Quản lý người dùng   \[BẮT BUỘC\] |  |  |  |
| :---- | :---- | :---- | :---- |
| **Phân hệ:** Tài khoản | **Tác nhân chính:** Admin | **Trạng thái hiện tại:** Chưa bắt đầu | **Mục tiêu hoàn thành:** Tuần 3 |

**User Story & Mục tiêu nghiệp vụ:** *Là quản trị viên, tôi muốn quản lý tài khoản nhân viên để kiểm soát quyền truy cập hệ thống.*

**Điều kiện tiên quyết (Pre-conditions):** Người dùng đã đăng nhập với vai trò Admin (F01).

**Điều kiện sau xử lý (Post-conditions):** Danh sách nhân sự, trạng thái hoạt động và phân quyền vai trò được cập nhật chính xác trong CSDL và ghi nhận Audit Log.

**Luồng xử lý nghiệp vụ chính (Main Flow):**

**Bước 1\.** Admin mở phân hệ 'Quản lý người dùng'; hệ thống hiển thị danh sách tài khoản nhân viên kèm trạng thái hoạt động (Đang hoạt động / Đã khóa / Lần đăng nhập cuối).

**Bước 2\.** Tìm kiếm & Lọc: Admin nhập từ khóa (họ tên, email, mã nhân viên) hoặc lọc theo vai trò và trạng thái hoạt động.

**Bước 3\.** Thêm người dùng mới: Admin nhập họ tên, email, số điện thoại, chọn vai trò và mật khẩu khởi tạo; hệ thống kiểm tra trùng email, băm mật khẩu và lưu tài khoản mới.

**Bước 4\.** Cập nhật & Gán vai trò: Admin chỉnh sửa thông tin cá nhân hoặc thay đổi vai trò của nhân viên; hệ thống cập nhật quyền và vô hiệu hóa phiên đăng nhập cũ để áp dụng quyền mới.

**Bước 5\.** Khóa / Mở khóa tài khoản: Admin chuyển trạng thái tài khoản sang LOCKED; hệ thống thu hồi ngay toàn bộ Refresh Token đang hoạt động của nhân viên đó.

**Bước 6\.** Xóa tài khoản: Thực hiện xóa mềm (soft-delete) đối với tài khoản chưa phát sinh dữ liệu nghiệp vụ hoặc đánh dấu ngừng hoạt động vĩnh viễn.

**Luồng ngoại lệ & Xử lý lỗi (Exception Flows):**

* **\[EX-F02-01\]** Trùng lặp Email: Báo lỗi 'Địa chỉ email đã được sử dụng bởi tài khoản khác' và từ chối lưu.  
* **\[EX-F02-02\]** Khóa Kỹ thuật viên đang giữ phiếu sửa chữa: Hệ thống hiển thị cảnh báo danh sách phiếu mà KTV này đang phụ trách để Admin/Quản lý phân công lại (F09) trước khi khóa.  
* **\[EX-F02-03\]** Tự khóa hoặc xóa Admin duy nhất: Hệ thống chặn thao tác và thông báo 'Không thể khóa hoặc xóa tài khoản Quản trị viên đang đăng nhập hoặc Admin duy nhất của hệ thống'.

**Quy tắc nghiệp vụ ràng buộc (Business Rules):**

* **BR-F02-01:** Mật khẩu khởi tạo phải đáp ứng tối thiểu 8 ký tự, bao gồm chữ hoa, chữ thường và chữ số.  
* **BR-F02-02:** Mọi thao tác thêm, sửa, khóa, gán vai trò và xóa tài khoản đều phải lưu vết vào Audit Log (người thực hiện, thời gian, giá trị cũ/mới).

**Dữ liệu vào / ra trọng yếu:** Đầu vào: FullName, Email, Phone, Role, Status, SearchKeyword \| Đầu ra: Danh sách nhân sự phân trang, Trạng thái hoạt động (Online/LastLogin, Active/Locked).

**Tiêu chí nghiệm thu (Acceptance Criteria):**

* **AC-F02-01:** Thực hiện đầy đủ thao tác Thêm, Sửa, Xóa (xóa mềm) tài khoản người dùng.  
* **AC-F02-02:** Khóa và mở khóa tài khoản nhân viên tức thì, thu hồi phiên truy cập khi bị khóa.  
* **AC-F02-03:** Gán và thay đổi vai trò linh hoạt giữa Admin, Quản lý, Lễ tân và Kỹ thuật viên.  
* **AC-F02-04:** Tìm kiếm người dùng nhanh theo tên, email, vai trò và xem rõ trạng thái hoạt động.

**3.2. Phân hệ Quản lý Khách hàng và Thiết bị (Module: Khách hàng & Thiết bị)**

| F03 – Quản lý khách hàng   \[BẮT BUỘC\] |  |  |  |
| :---- | :---- | :---- | :---- |
| **Phân hệ:** Khách hàng | **Tác nhân chính:** Lễ tân / CSKH, Quản lý, Kỹ thuật viên (Xem) | **Trạng thái hiện tại:** Chưa bắt đầu | **Mục tiêu hoàn thành:** Tuần 3 |

**User Story & Mục tiêu nghiệp vụ:** *Là nhân viên tiếp nhận hoặc quản lý, tôi muốn quản lý thông tin khách hàng để dễ dàng tra cứu lịch sử sửa chữa và bảo hành.*

**Điều kiện tiên quyết (Pre-conditions):** Nhân viên đã đăng nhập hệ thống với vai trò Lễ tân/CSKH, Quản lý hoặc Kỹ thuật viên.

**Điều kiện sau xử lý (Post-conditions):** Hồ sơ khách hàng được lưu trữ chuẩn hóa, không trùng lặp số điện thoại và liên kết đầy đủ với thiết bị, phiếu sửa chữa, bảo hành.

**Luồng xử lý nghiệp vụ chính (Main Flow):**

**Bước 1\.** Nhân viên mở phân hệ 'Khách hàng' hoặc nhập trực tiếp số điện thoại tại màn hình tiếp nhận thiết bị.

**Bước 2\.** Tìm kiếm khách hàng: Hệ thống hỗ trợ tìm kiếm tức thì theo họ tên hoặc số điện thoại (hỗ trợ tìm kiếm gần đúng theo tên và khớp đầu số SĐT).

**Bước 3\.** Thêm mới khách hàng: Lễ tân nhập họ tên, số điện thoại (bắt buộc), email (tùy chọn, dùng gửi thông báo tự động), địa chỉ và ghi chú khách hàng.

**Bước 4\.** Cập nhật thông tin: Cho phép chỉnh sửa họ tên, email, địa chỉ, số điện thoại (kiểm tra không trùng với khách hàng khác).

**Bước 5\.** Xóa khách hàng: Thực hiện xóa mềm hồ sơ khách hàng không còn sử dụng và không có giao dịch đang mở.

**Bước 6\.** Xem chi tiết lịch sử: Tại trang hồ sơ khách hàng, hiển thị tab 'Thiết bị sở hữu', tab 'Lịch sử sửa chữa' (tất cả phiếu từ trước đến nay) và tab 'Lịch sử bảo hành'.

**Luồng ngoại lệ & Xử lý lỗi (Exception Flows):**

* **\[EX-F03-01\]** Trùng số điện thoại khi tạo mới: Hệ thống cảnh báo 'Số điện thoại đã tồn tại trên hệ thống' và hiển thị nút mở nhanh hồ sơ khách hàng hiện có.  
* **\[EX-F03-02\]** Xóa khách hàng đang có phiếu chưa hoàn tất: Chặn thao tác xóa và thông báo 'Không thể xóa khách hàng đang có phiếu sửa chữa chưa bàn giao'.

**Quy tắc nghiệp vụ ràng buộc (Business Rules):**

* **BR-F03-01:** Số điện thoại khách hàng được chuẩn hóa về định dạng 10 chữ số (0xxxxxxxxx) và là khóa định danh duy nhất (Unique) trong bảng customers.  
* **BR-F03-02:** Kỹ thuật viên chỉ có quyền xem thông tin cơ bản và lịch sử kỹ thuật của khách hàng, không có quyền xóa hồ sơ khách hàng.

**Dữ liệu vào / ra trọng yếu:** Đầu vào: FullName, Phone, Email, Address, Note \| Đầu ra: Hồ sơ khách hàng, Danh sách thiết bị, Lịch sử phiếu sửa chữa & bảo hành.

**Tiêu chí nghiệm thu (Acceptance Criteria):**

* **AC-F03-01:** Thêm, sửa, xóa (xóa mềm) thông tin khách hàng với kiểm tra hợp lệ dữ liệu đầu vào.  
* **AC-F03-02:** Tìm kiếm khách hàng chính xác và nhanh chóng theo họ tên hoặc số điện thoại.  
* **AC-F03-03:** Xem đầy đủ lịch sử sửa chữa của khách hàng trực tiếp từ trang chi tiết khách hàng.  
* **AC-F03-04:** Xem đầy đủ lịch sử bảo hành của khách hàng liên kết theo từng thiết bị và phiếu sửa chữa.

| F04 – Quản lý thiết bị   \[BẮT BUỘC\] |  |  |  |
| :---- | :---- | :---- | :---- |
| **Phân hệ:** Thiết bị | **Tác nhân chính:** Lễ tân / CSKH, Quản lý, Kỹ thuật viên (Xem) | **Trạng thái hiện tại:** Chưa bắt đầu | **Mục tiêu hoàn thành:** Tuần 5 |

**User Story & Mục tiêu nghiệp vụ:** *Là nhân viên tiếp nhận, tôi muốn quản lý thông tin thiết bị khách hàng để theo dõi xuyên suốt quá trình sửa chữa.*

**Điều kiện tiên quyết (Pre-conditions):** Hồ sơ khách hàng chủ sở hữu đã tồn tại trên hệ thống (F03).

**Điều kiện sau xử lý (Post-conditions):** Thiết bị được định danh duy nhất qua IMEI/Serial, gắn kết với chủ sở hữu và sẵn sàng cho việc lập phiếu sửa chữa.

**Luồng xử lý nghiệp vụ chính (Main Flow):**

**Bước 1\.** Tại trang chi tiết khách hàng hoặc ngay trong luồng tiếp nhận sửa chữa, nhân viên chọn 'Thêm thiết bị' hoặc chọn thiết bị đã có của khách.

**Bước 2\.** Nhập thông tin định danh thiết bị: Mã IMEI và/hoặc Số Serial (SN), Hãng sản xuất (Brand: Apple, Samsung, Dell, Asus, Sony...), Dòng máy (Model), Màu sắc (Color) và Loại thiết bị.

**Bước 3\.** Ghi nhận tình trạng thiết bị cố định/lịch sử phần cứng (VD: máy đã từng thay vỏ, mất khay SIM gốc, cấn góc khung sườn).

**Bước 4\.** Hệ thống kiểm tra tính duy nhất của IMEI/Serial và lưu hồ sơ thiết bị liên kết với customer\_id.

**Bước 5\.** Hiển thị danh sách toàn bộ thiết bị thuộc sở hữu của từng khách hàng kèm số lần đã sửa chữa tại trung tâm.

**Luồng ngoại lệ & Xử lý lỗi (Exception Flows):**

* **\[EX-F04-01\]** Thiếu cả IMEI và Serial Number: Hệ thống yêu cầu nhập ít nhất một trong hai thông tin (hoặc cho phép sinh mã định danh nội bộ INT-SN-XXXX cho thiết bị cũ mất tem).  
* **\[EX-F04-02\]** IMEI/Serial đã thuộc về khách hàng khác: Hệ thống hiển thị thông báo thiết bị đã có trong CSDL dưới tên chủ cũ và cung cấp chức năng 'Chuyển quyền sở hữu thiết bị' (có lưu lịch sử chuyển chủ) thay vì tạo bản ghi trùng lặp.

**Quy tắc nghiệp vụ ràng buộc (Business Rules):**

* **BR-F04-01:** Mỗi thiết bị có một hồ sơ duy nhất trong hệ thống để đảm bảo tính liên tục của lịch sử sửa chữa và bảo hành trọn đời máy.  
* **BR-F04-02:** IMEI (15 chữ số) và Serial Number được đánh chỉ mục (Index) để phục vụ tra cứu tức thì khi tiếp nhận và kiểm tra bảo hành.

**Dữ liệu vào / ra trọng yếu:** Đầu vào: CustomerID, IMEI, SerialNumber, Brand, Model, Color, DeviceCondition \| Đầu ra: Hồ sơ thiết bị chuẩn hóa, Danh sách thiết bị theo khách hàng.

**Tiêu chí nghiệm thu (Acceptance Criteria):**

* **AC-F04-01:** Lưu trữ đầy đủ và chính xác mã IMEI và/hoặc Serial Number của thiết bị.  
* **AC-F04-02:** Quản lý đầy đủ thuộc tính Hãng sản xuất, Model, Màu sắc và Tình trạng thiết bị.  
* **AC-F04-03:** Hiển thị trực quan danh sách thiết bị theo từng khách hàng và lịch sử gắn với từng máy.

**3.3. Phân hệ Tiếp nhận và Bằng chứng Hiện trạng (Module: Tiếp nhận)**

| F05 – Tiếp nhận thiết bị sửa chữa   \[BẮT BUỘC\] |  |  |  |
| :---- | :---- | :---- | :---- |
| **Phân hệ:** Tiếp nhận | **Tác nhân chính:** Lễ tân / CSKH | **Trạng thái hiện tại:** Chưa bắt đầu | **Mục tiêu hoàn thành:** Tuần 6 |

**User Story & Mục tiêu nghiệp vụ:** *Là nhân viên tiếp nhận, tôi muốn tạo phiếu sửa chữa để ghi nhận thông tin thiết bị và lỗi khách hàng phản ánh.*

**Điều kiện tiên quyết (Pre-conditions):** Lễ tân đã đăng nhập; khách hàng (F03) và thiết bị (F04) đã được xác định trên biểu mẫu tiếp nhận.

**Điều kiện sau xử lý (Post-conditions):** Phiếu sửa chữa mới được khởi tạo với mã phiếu duy nhất, trạng thái RECEIVED, lưu chính xác ngày giờ tiếp nhận, mức độ ưu tiên và kích hoạt đồng hồ SLA.

**Luồng xử lý nghiệp vụ chính (Main Flow):**

**Bước 1\.** Lễ tân mở chức năng 'Tạo phiếu tiếp nhận mới'.

**Bước 2\.** Tra cứu nhanh khách hàng theo SĐT (F03) và chọn hoặc tạo mới thiết bị theo IMEI/Serial (F04) trên cùng một màn hình thống nhất.

**Bước 3\.** Ghi nhận mô tả lỗi chi tiết theo phản ánh của khách hàng (triệu chứng, tần suất xảy ra lỗi, bối cảnh phát sinh).

**Bước 4\.** Ghi nhận tình trạng ngoại quan ban đầu, phụ kiện nhận kèm (sạc, cáp, SIM, thẻ nhớ...) và mật khẩu mở màn hình (nếu khách cung cấp để kiểm tra máy).

**Bước 5\.** Chọn mức độ ưu tiên xử lý: Thấp (LOW), Bình thường (NORMAL), Cao (HIGH) hoặc Khẩn cấp (URGENT) và ngày giờ dự kiến hoàn thành.

**Bước 6\.** Tải lên hình ảnh bằng chứng tiếp nhận (F06) và nhấn 'Lưu phiếu tiếp nhận'.

**Bước 7\.** Hệ thống tự động sinh mã phiếu duy nhất (định dạng SRV-YYMMDD-XXXX), ghi nhận ngày giờ tiếp nhận theo đồng hồ máy chủ, thiết lập trạng thái RECEIVED và xuất bản in/mã QR tra cứu cho khách.

**Luồng ngoại lệ & Xử lý lỗi (Exception Flows):**

* **\[EX-F05-01\]** Thiết bị đang có một phiếu sửa chữa khác chưa đóng: Hệ thống cảnh báo 'Thiết bị này hiện đang có phiếu sửa chữa chưa hoàn tất' để tránh tạo trùng phiếu.  
* **\[EX-F05-02\]** Thiếu thông tin bắt buộc: Chặn lưu nếu trống khách hàng, thiết bị, mô tả lỗi hoặc chưa đính kèm ảnh bằng chứng tiếp nhận.

**Quy tắc nghiệp vụ ràng buộc (Business Rules):**

* **BR-F05-01:** Mã phiếu sửa chữa phải là duy nhất trên toàn hệ thống, tự động tăng theo ngày để thuận tiện tra cứu và in mã vạch/QR.  
* **BR-F05-02:** Ngày giờ tiếp nhận lấy theo thời gian chuẩn của máy chủ (Server Timestamp), không cho phép người dùng chỉnh sửa thủ công.  
* **BR-F05-03:** Mức độ ưu tiên của phiếu sẽ tự động ánh xạ sang định mức thời gian cam kết SLA tương ứng (F14).

**Dữ liệu vào / ra trọng yếu:** Đầu vào: CustomerID, DeviceID, IssueDescription, InitialCondition, Accessories, Priority, ExpectedCompletionDate \| Đầu ra: TicketCode, ReceivedAt, Status=RECEIVED.

**Tiêu chí nghiệm thu (Acceptance Criteria):**

* **AC-F05-01:** Tạo phiếu tiếp nhận sửa chữa hoàn chỉnh liên kết đúng khách hàng và thiết bị.  
* **AC-F05-02:** Ghi nhận đầy đủ mô tả lỗi khách hàng phản ánh và tình trạng tiếp nhận ban đầu.  
* **AC-F05-03:** Cho phép thiết lập mức độ ưu tiên xử lý (Thấp / Bình thường / Cao / Khẩn cấp).  
* **AC-F05-04:** Tự động lưu chính xác ngày giờ tiếp nhận và sinh mã phiếu duy nhất.

| F06 – Quản lý bằng chứng tiếp nhận   \[BẮT BUỘC\] |  |  |  |
| :---- | :---- | :---- | :---- |
| **Phân hệ:** Tiếp nhận | **Tác nhân chính:** Lễ tân / CSKH, Kỹ thuật viên, Quản lý | **Trạng thái hiện tại:** Chưa bắt đầu | **Mục tiêu hoàn thành:** Tuần 8 |

**User Story & Mục tiêu nghiệp vụ:** *Là nhân viên tiếp nhận, tôi muốn lưu hình ảnh và tình trạng thiết bị để hạn chế tranh chấp với khách hàng.*

**Điều kiện tiên quyết (Pre-conditions):** Phiếu sửa chữa đang được khởi tạo hoặc đang trong quá trình xử lý/bàn giao.

**Điều kiện sau xử lý (Post-conditions):** Hình ảnh hiện trạng thiết bị kèm mô tả ngoại quan, dấu thời gian và người tải lên được lưu trữ an toàn, gắn chặt với mã phiếu sửa chữa.

**Luồng xử lý nghiệp vụ chính (Main Flow):**

**Bước 1\.** Tại bước tiếp nhận thiết bị, Lễ tân chụp ảnh trực tiếp hoặc chọn nhiều tệp ảnh hiện trạng thiết bị (mặt trước, mặt sau, các cạnh viền, tem IMEI và khu vực hư hỏng).

**Bước 2\.** Lễ tân tích chọn và nhập ghi chú tình trạng ngoại quan chi tiết (trầy xước, nứt kính, cấn móp, mất ốc, vào nước...).

**Bước 3\.** Hệ thống kiểm tra định dạng và dung lượng tệp, tự động nén tối ưu kích thước, tính mã băm SHA-256, gắn dấu thời gian (Upload Timestamp) và liên kết trực tiếp với ticket\_id ở giai đoạn INTAKE (Tiếp nhận).

**Bước 4\.** Trong quá trình kiểm tra/sửa chữa, Kỹ thuật viên có thể tải thêm ảnh bằng chứng kỹ thuật bên trong máy (giai đoạn REPAIRING) để làm căn cứ báo giá.

**Bước 5\.** Khi bàn giao thiết bị cho khách hàng (COMPLETED \-\> DELIVERED), Lễ tân tải lên ảnh tình trạng máy sau sửa chữa (giai đoạn HANDOVER) và mở màn hình đối chiếu song song 'Ảnh lúc tiếp nhận' và 'Ảnh lúc bàn giao' cho khách hàng xác nhận.

**Luồng ngoại lệ & Xử lý lỗi (Exception Flows):**

* **\[EX-F06-01\]** Sai định dạng hoặc vượt dung lượng: Hệ thống chỉ chấp nhận JPG, PNG, WEBP với dung lượng tối đa 10MB/ảnh; báo lỗi rõ ràng nếu tệp không hợp lệ.  
* **\[EX-F06-02\]** Cố tình xóa ảnh bằng chứng sau khi tiếp nhận: Hệ thống khóa chức năng xóa ảnh ở giai đoạn INTAKE sau khi phiếu đã rời trạng thái RECEIVED nhằm bảo toàn bằng chứng chống tranh chấp.

**Quy tắc nghiệp vụ ràng buộc (Business Rules):**

* **BR-F06-01:** Mỗi phiếu tiếp nhận bắt buộc phải có tối thiểu 01 hình ảnh hiện trạng ban đầu (khuyến nghị 4 góc máy).  
* **BR-F06-02:** Mỗi ảnh bằng chứng lưu trữ bắt buộc 4 thuộc tính kiểm toán: Đường dẫn tệp, Giai đoạn chụp (INTAKE/REPAIRING/HANDOVER), Người tải lên và Ngày giờ tải lên.

**Dữ liệu vào / ra trọng yếu:** Đầu vào: TicketID, ImageFiles\[\], Stage, ExteriorConditionNote \| Đầu ra: Danh sách ảnh bằng chứng gắn metadata ngày giờ, Giao diện đối chiếu trước/sau khi bàn giao.

**Tiêu chí nghiệm thu (Acceptance Criteria):**

* **AC-F06-01:** Upload được một hoặc nhiều hình ảnh hiện trạng thiết bị nhanh chóng.  
* **AC-F06-02:** Tự động lưu chính xác ngày giờ chụp/tải ảnh lên theo thời gian hệ thống.  
* **AC-F06-03:** Ghi nhận đầy đủ mô tả tình trạng ngoại quan thiết bị lúc tiếp nhận.  
* **AC-F06-04:** Hiển thị trực quan để xem lại và đối chiếu ảnh tiếp nhận khi bàn giao máy cho khách.  
* **AC-F06-05:** Mọi hình ảnh đều được liên kết chặt chẽ với mã phiếu sửa chữa tương ứng.

**3.4. Phân hệ Quản lý Sửa chữa, Quy trình và Phân công (Module: Sửa chữa, Workflow & Nhân sự)**

| F07 – Quản lý phiếu sửa chữa   \[BẮT BUỘC\] |  |  |  |
| :---- | :---- | :---- | :---- |
| **Phân hệ:** Sửa chữa | **Tác nhân chính:** Kỹ thuật viên, Quản lý, Lễ tân | **Trạng thái hiện tại:** Chưa bắt đầu | **Mục tiêu hoàn thành:** Theo kế hoạch triển khai |

**User Story & Mục tiêu nghiệp vụ:** *Là kỹ thuật viên, tôi muốn quản lý thông tin sửa chữa để cập nhật tiến độ và lịch sử xử lý thiết bị.*

**Điều kiện tiên quyết (Pre-conditions):** Phiếu sửa chữa đã được tiếp nhận (F05) và phân công cho Kỹ thuật viên phụ trách (F09).

**Điều kiện sau xử lý (Post-conditions):** Kết quả kiểm tra kỹ thuật, nhật ký xử lý, tổng chi phí sửa chữa được ghi nhận đầy đủ và phiếu được đóng hợp lệ khi hoàn tất.

**Luồng xử lý nghiệp vụ chính (Main Flow):**

**Bước 1\.** Kỹ thuật viên truy cập màn hình 'Danh sách phiếu sửa chữa'; hệ thống hiển thị các phiếu được giao cho KTV đó (hoặc toàn bộ phiếu nếu là Quản lý/Lễ tân) với bộ lọc theo trạng thái, mức độ ưu tiên và cảnh báo SLA.

**Bước 2\.** KTV mở chi tiết một phiếu sửa chữa, xem thông tin thiết bị, mô tả lỗi ban đầu và ảnh hiện trạng tiếp nhận.

**Bước 3\.** Cập nhật kết quả kiểm tra: KTV nhập chẩn đoán nguyên nhân hư hỏng thực tế, phương án khắc phục và thời gian dự kiến hoàn thành.

**Bước 4\.** Thêm ghi chú xử lý: Trong quá trình sửa chữa, KTV thêm các ghi chú tiến độ theo từng mốc thời gian (lưu thành danh sách nhật ký xử lý có gắn tên người ghi và thời gian).

**Bước 5\.** Ghi nhận chi phí: Hệ thống tự động tổng hợp chi phí linh kiện thay thế (F11) và phí công sửa chữa (từ báo giá F10 hoặc nhập trực tiếp theo phân quyền) để hiển thị tổng chi phí phiếu.

**Bước 6\.** Đóng phiếu sửa chữa: Sau khi hoàn tất sửa chữa, kiểm tra vận hành và bàn giao thiết bị cho khách hàng, phiếu được xác nhận đóng (DELIVERED) và khóa chỉnh sửa dữ liệu.

**Luồng ngoại lệ & Xử lý lỗi (Exception Flows):**

* **\[EX-F07-01\]** Đóng phiếu khi chưa ghi nhận kết quả kiểm tra hoặc chưa bàn giao: Hệ thống chặn thao tác đóng phiếu và thông báo rõ các điều kiện còn thiếu.  
* **\[EX-F07-02\]** Chỉnh sửa phiếu đã đóng: Hệ thống khóa nút cập nhật đối với KTV và Lễ tân sau khi phiếu đã đóng; mọi điều chỉnh ngoại lệ phải do Quản lý thực hiện và lưu Audit Log.

**Quy tắc nghiệp vụ ràng buộc (Business Rules):**

* **BR-F07-01:** Tổng chi phí trên phiếu sửa chữa phải khớp với báo giá đã được khách hàng phê duyệt (trường hợp có báo giá F10) hoặc tổng giá trị linh kiện \+ tiền công hợp lệ.  
* **BR-F07-02:** Các ghi chú kỹ thuật đã lưu chỉ được phép bổ sung mới (append-only), không cho phép sửa đè hoặc xóa nội dung ghi chú cũ.

**Dữ liệu vào / ra trọng yếu:** Đầu vào: TicketID, DiagnosisResult, ProgressNotes, ServiceFee, PartsCost \| Đầu ra: Danh sách phiếu phân trang, Lịch sử xử lý kỹ thuật, Tổng chi phí và Trạng thái đóng phiếu.

**Tiêu chí nghiệm thu (Acceptance Criteria):**

* **AC-F07-01:** Xem được danh sách phiếu sửa chữa với bộ lọc trạng thái, ưu tiên và phân quyền theo vai trò.  
* **AC-F07-02:** Cập nhật đầy đủ kết quả kiểm tra kỹ thuật và chẩn đoán nguyên nhân lỗi.  
* **AC-F07-03:** Thêm được nhiều dòng ghi chú tiến độ sửa chữa kèm dấu thời gian và người thực hiện.  
* **AC-F07-04:** Ghi nhận và tổng hợp chính xác chi phí sửa chữa (linh kiện \+ công dịch vụ).  
* **AC-F07-05:** Thực hiện đóng phiếu sửa chữa khi hoàn tất quy trình và khóa dữ liệu sau đóng.

| F08 – Quản lý quy trình sửa chữa   \[NÊN CÓ\] |  |  |  |
| :---- | :---- | :---- | :---- |
| **Phân hệ:** Workflow | **Tác nhân chính:** Kỹ thuật viên, Lễ tân, Quản lý | **Trạng thái hiện tại:** Chưa bắt đầu | **Mục tiêu hoàn thành:** Theo kế hoạch triển khai |

**User Story & Mục tiêu nghiệp vụ:** *Là kỹ thuật viên, tôi muốn cập nhật trạng thái sửa chữa để các bên liên quan theo dõi tiến độ xử lý.*

**Điều kiện tiên quyết (Pre-conditions):** Phiếu sửa chữa đang tồn tại ở một trạng thái hợp lệ trong vòng đời xử lý.

**Điều kiện sau xử lý (Post-conditions):** Trạng thái phiếu được chuyển đổi đúng quy tắc State Machine, lưu vết đầy đủ vào lịch sử trạng thái và cập nhật timeline trực quan.

**Luồng xử lý nghiệp vụ chính (Main Flow):**

**Bước 1\.** Người dùng mở chi tiết phiếu sửa chữa; hệ thống chỉ kích hoạt (enable) các nút chuyển sang trạng thái tiếp theo hợp lệ theo vai trò hiện tại.

**Bước 2\.** Người dùng chọn trạng thái mới (VD: từ INSPECTING sang QUOTED, hoặc từ REPAIRING sang QA\_CHECKING / COMPLETED) và nhập ghi chú lý do chuyển trạng thái.

**Bước 3\.** Backend kiểm tra tính hợp lệ của bước chuyển trạng thái (State Transition Validation) và các điều kiện ràng buộc đi kèm (VD: muốn chuyển sang REPAIRING sau báo giá thì báo giá phải ở trạng thái APPROVED).

**Bước 4\.** Hệ thống cập nhật trạng thái mới cho phiếu, ghi một bản ghi bất biến vào bảng ticket\_status\_histories (trạng thái cũ, trạng thái mới, người chuyển, thời gian chuyển, ghi chú).

**Bước 5\.** Cập nhật giao diện Timeline tiến độ trên cả màn hình nội bộ và Customer Portal (F17), đồng thời kích hoạt thông báo qua Notification Center (F16).

**Luồng ngoại lệ & Xử lý lỗi (Exception Flows):**

* **\[EX-F08-01\]** Cố tình gọi API chuyển trạng thái nhảy cóc (VD: từ RECEIVED nhảy thẳng sang DELIVERED): Backend từ chối với mã lỗi HTTP 400 Bad Request 'Bước chuyển trạng thái không hợp lệ theo quy trình'.  
* **\[EX-F08-02\]** Chuyển sang trạng thái tạm dừng (ON\_HOLD) hoặc hủy (CANCELLED) mà không nhập lý do: Hệ thống bắt buộc nhập lý do tối thiểu 10 ký tự.

**Quy tắc nghiệp vụ ràng buộc (Business Rules):**

* **BR-F08-01:** Không cho phép bỏ qua các bước bắt buộc trong quy trình chuẩn (Tiếp nhận \-\> Kiểm tra \-\> Báo giá/Xác nhận \-\> Sửa chữa \-\> Hoàn tất \-\> Bàn giao), ngoại trừ trường hợp sửa bảo hành 0 đồng hoặc kiểm tra miễn phí được cấu hình miễn bước báo giá.  
* **BR-F08-02:** Lịch sử chuyển trạng thái là dữ liệu chỉ đọc (Read-only), đảm bảo truy xuất chính xác thời gian thiết bị dừng ở từng khâu.

**Dữ liệu vào / ra trọng yếu:** Đầu vào: TicketID, TargetStatus, TransitionNote \| Đầu ra: CurrentStatus, StatusHistoryTimeline (Danh sách mốc thời gian, người thao tác, ghi chú).

**Tiêu chí nghiệm thu (Acceptance Criteria):**

* **AC-F08-01:** Chuyển đổi trạng thái phiếu sửa chữa mượt mà giữa các bước nghiệp vụ.  
* **AC-F08-02:** Hiển thị Timeline theo dõi trực quan toàn bộ quá trình xử lý từ lúc tiếp nhận.  
* **AC-F08-03:** Lưu trữ đầy đủ lịch sử từng lần thay đổi trạng thái (ai đổi, đổi lúc nào, từ trạng thái nào sang trạng thái nào).  
* **AC-F08-04:** Kiểm soát chặt chẽ luồng xử lý và ngăn chặn mọi hành vi bỏ qua bước bắt buộc.

| F09 – Phân công kỹ thuật viên   \[NÊN CÓ\] |  |  |  |
| :---- | :---- | :---- | :---- |
| **Phân hệ:** Nhân sự | **Tác nhân chính:** Quản lý, Kỹ thuật viên (Xem) | **Trạng thái hiện tại:** Chưa bắt đầu | **Mục tiêu hoàn thành:** Theo kế hoạch triển khai |

**User Story & Mục tiêu nghiệp vụ:** *Là quản lý, tôi muốn phân công kỹ thuật viên phù hợp để tối ưu hiệu suất sửa chữa.*

**Điều kiện tiên quyết (Pre-conditions):** Phiếu sửa chữa đã được tạo (F05); danh sách tài khoản Kỹ thuật viên đang hoạt động tồn tại trên hệ thống (F02).

**Điều kiện sau xử lý (Post-conditions):** Phiếu sửa chữa được gắn người chịu trách nhiệm chính, khối lượng công việc của kỹ thuật viên được cập nhật và gửi thông báo giao việc.

**Luồng xử lý nghiệp vụ chính (Main Flow):**

**Bước 1\.** Quản lý truy cập danh sách phiếu chờ phân công hoặc mở chi tiết một phiếu sửa chữa.

**Bước 2\.** Hệ thống hiển thị danh sách Kỹ thuật viên đang hoạt động kèm thông tin hỗ trợ điều phối: số phiếu đang xử lý hiện tại (Workload), số phiếu sắp quá hạn SLA và tỷ lệ hoàn thành đúng hạn.

**Bước 3\.** Giao việc: Quản lý chọn một Kỹ thuật viên phù hợp và nhấn 'Phân công'; hệ thống gán technician\_id cho phiếu, tự động chuyển phiếu từ RECEIVED sang INSPECTING (hoặc sẵn sàng kiểm tra) và gửi thông báo cho KTV (F16).

**Bước 4\.** Đổi người phụ trách (Re-assign): Trường hợp KTV hiện tại quá tải hoặc nghỉ đột xuất, Quản lý chọn 'Đổi kỹ thuật viên', chọn KTV mới và nhập lý do điều chuyển.

**Bước 5\.** Xem hiệu suất kỹ thuật viên: Quản lý xem bảng thống kê số phiếu đã nhận, số phiếu hoàn thành, thời gian xử lý trung bình và tỷ lệ đạt SLA của từng kỹ thuật viên.

**Luồng ngoại lệ & Xử lý lỗi (Exception Flows):**

* **\[EX-F09-01\]** Phân công cho tài khoản không phải vai trò Kỹ thuật viên hoặc tài khoản đã bị khóa: Hệ thống từ chối và báo lỗi 'Nhân sự được chọn không hợp lệ để nhận việc kỹ thuật'.  
* **\[EX-F09-02\]** Đổi người phụ trách khi phiếu đã bàn giao (DELIVERED) hoặc đã hủy (CANCELLED): Hệ thống khóa chức năng điều chuyển.

**Quy tắc nghiệp vụ ràng buộc (Business Rules):**

* **BR-F09-01:** Tại một thời điểm, mỗi phiếu sửa chữa chỉ có duy nhất một Kỹ thuật viên chịu trách nhiệm chính (Lead Technician).  
* **BR-F09-02:** Khi đổi người phụ trách, toàn bộ ghi chú kỹ thuật của KTV trước đó vẫn được bảo toàn trên phiếu và lịch sử bàn giao nội bộ được ghi nhận đầy đủ.

**Dữ liệu vào / ra trọng yếu:** Đầu vào: TicketID, TechnicianID, ReassignReason \| Đầu ra: AssignedTechnician, TechnicianWorkloadList, TechnicianPerformanceStats.

**Tiêu chí nghiệm thu (Acceptance Criteria):**

* **AC-F09-01:** Thực hiện giao việc (phân công phiếu sửa chữa) cho kỹ thuật viên nhanh chóng.  
* **AC-F09-02:** Cho phép đổi người phụ trách khi cần thiết và lưu lại lịch sử điều chuyển.  
* **AC-F09-03:** Hiển thị trực quan khối lượng công việc hiện tại (số phiếu đang xử lý) của từng kỹ thuật viên.  
* **AC-F09-04:** Xem được các chỉ số hiệu suất làm việc của từng kỹ thuật viên.

**3.5. Phân hệ Báo giá và Quản lý Kho Linh kiện (Module: Báo giá & Kho linh kiện)**

| F10 – Quản lý báo giá sửa chữa   \[NÊN CÓ\] |  |  |  |
| :---- | :---- | :---- | :---- |
| **Phân hệ:** Báo giá | **Tác nhân chính:** Lễ tân / CSKH, Kỹ thuật viên, Quản lý, Khách hàng | **Trạng thái hiện tại:** Chưa bắt đầu | **Mục tiêu hoàn thành:** Theo kế hoạch triển khai |

**User Story & Mục tiêu nghiệp vụ:** *Là nhân viên tiếp nhận, tôi muốn gửi báo giá cho khách hàng trước khi thực hiện sửa chữa.*

**Điều kiện tiên quyết (Pre-conditions):** Phiếu sửa chữa đã qua bước kiểm tra lỗi (INSPECTING) và xác định được phương án sửa chữa / linh kiện cần thay thế.

**Điều kiện sau xử lý (Post-conditions):** Báo giá được lưu trữ theo phiên bản, gửi tới khách hàng và ghi nhận rõ trạng thái đồng ý hoặc từ chối trước khi tiến hành sửa chữa.

**Luồng xử lý nghiệp vụ chính (Main Flow):**

**Bước 1\.** Sau khi kiểm tra kỹ thuật, Kỹ thuật viên hoặc Lễ tân mở chức năng 'Tạo báo giá' trên phiếu sửa chữa.

**Bước 2\.** Người lập chọn các linh kiện thay thế từ danh mục kho (F11 – tự động lấy đơn giá niêm yết) và nhập phí công sửa chữa, chiết khấu (nếu có), thời gian sửa chữa dự kiến.

**Bước 3\.** Hệ thống tự động tính tổng tiền báo giá, lưu bản báo giá ở trạng thái DRAFT hoặc SENT và chuyển trạng thái phiếu sang QUOTED \-\> WAITING\_CONFIRMATION (đồng thời tạm dừng đồng hồ SLA).

**Bước 4\.** Cập nhật báo giá: Nếu cần điều chỉnh trước khi khách duyệt hoặc khi phát sinh lỗi mới, hệ thống tạo phiên bản báo giá mới (v2, v3...) và đánh dấu bản cũ là SUPERSEDED.

**Bước 5\.** Gửi & Xác nhận đồng ý / từ chối: Khách hàng xem chi tiết báo giá qua Customer Portal (F17) hoặc xác nhận qua điện thoại/tại quầy để Lễ tân cập nhật kết quả:

**Bước 6\.**   \+ Nếu Khách hàng ĐỒNG Ý (APPROVED): Phiếu tự động chuyển sang trạng thái REPAIRING, tiếp tục đếm đồng hồ SLA và khóa chỉnh sửa đơn giá trên bản báo giá đã duyệt.

**Bước 7\.**   \+ Nếu Khách hàng TỪ CHỐI (REJECTED): Phiếu chuyển sang CANCELLED (hoặc chờ trả máy nguyên trạng), ghi nhận lý do từ chối.

**Luồng ngoại lệ & Xử lý lỗi (Exception Flows):**

* **\[EX-F10-01\]** Tạo báo giá rỗng (không có hạng mục linh kiện hay công sửa chữa nào): Hệ thống báo lỗi 'Báo giá phải có ít nhất một hạng mục chi phí'.  
* **\[EX-F10-02\]** Sửa trực tiếp báo giá đã được khách hàng phê duyệt: Hệ thống chặn thao tác sửa; nếu phát sinh chi phí mới bắt buộc lập bản báo giá bổ sung (phiên bản tiếp theo) để khách duyệt lại.

**Quy tắc nghiệp vụ ràng buộc (Business Rules):**

* **BR-F10-01:** Không được phép tiến hành thay thế linh kiện tính phí khi chưa có bản báo giá ở trạng thái APPROVED (ngoại trừ phiếu bảo hành 0 đồng).  
* **BR-F10-02:** Toàn bộ các phiên bản báo giá (nháp, đã gửi, bị thay thế, đã duyệt, từ chối) đều được lưu giữ lịch sử đầy đủ kèm thời gian và người xác nhận.

**Dữ liệu vào / ra trọng yếu:** Đầu vào: TicketID, QuotationItems (PartID/ServiceName, Qty, UnitPrice), Discount, Note \| Đầu ra: QuotationVersion, TotalAmount, ApprovalStatus (APPROVED/REJECTED), QuotationHistory.

**Tiêu chí nghiệm thu (Acceptance Criteria):**

* **AC-F10-01:** Tạo báo giá chi tiết gồm linh kiện thay thế và chi phí công sửa chữa.  
* **AC-F10-02:** Cập nhật báo giá linh hoạt theo cơ chế quản lý phiên bản.  
* **AC-F10-03:** Ghi nhận và xử lý chính xác trạng thái khách hàng đồng ý hoặc từ chối báo giá.  
* **AC-F10-04:** Lưu trữ đầy đủ lịch sử các lần báo giá của từng phiếu sửa chữa.

| F11 – Quản lý linh kiện thay thế   \[BẮT BUỘC\] |  |  |  |
| :---- | :---- | :---- | :---- |
| **Phân hệ:** Kho linh kiện | **Tác nhân chính:** Kỹ thuật viên, Quản lý, Lễ tân (Xem) | **Trạng thái hiện tại:** Chưa bắt đầu | **Mục tiêu hoàn thành:** Tuần 2 |

**User Story & Mục tiêu nghiệp vụ:** *Là kỹ thuật viên, tôi muốn quản lý linh kiện sử dụng trong quá trình sửa chữa để kiểm soát chi phí.*

**Điều kiện tiên quyết (Pre-conditions):** Người dùng đã đăng nhập với quyền Kỹ thuật viên hoặc Quản lý.

**Điều kiện sau xử lý (Post-conditions):** Danh mục linh kiện, số lượng tồn kho và lịch sử xuất linh kiện cho từng phiếu sửa chữa được cập nhật chính xác và đồng bộ chi phí.

**Luồng xử lý nghiệp vụ chính (Main Flow):**

**Bước 1\.** Quản lý hoặc Kỹ thuật viên mở phân hệ 'Kho linh kiện' để xem danh mục linh kiện hiện có (mã SKU, tên linh kiện, dòng máy tương thích, đơn giá, số lượng tồn kho).

**Bước 2\.** Thêm linh kiện mới: Nhập mã linh kiện, tên linh kiện, nhóm thiết bị tương thích, đơn vị tính, đơn giá bán, thời hạn bảo hành linh kiện (tháng) và số lượng tồn kho ban đầu.

**Bước 3\.** Cập nhật số lượng tồn kho: Thực hiện nhập thêm hàng (tăng tồn kho) hoặc điều chỉnh kiểm kê số lượng tồn.

**Bước 4\.** Ghi nhận linh kiện thay thế vào phiếu sửa chữa: Khi sửa chữa một phiếu (REPAIRING), KTV chọn linh kiện từ danh mục và nhập số lượng sử dụng; hệ thống tự động kiểm tra tồn kho, trừ số lượng tồn tương ứng và cộng chi phí linh kiện vào phiếu sửa chữa.

**Bước 5\.** Thống kê sử dụng linh kiện: Xem báo cáo tổng hợp số lượng linh kiện đã xuất dùng theo khoảng thời gian, theo loại linh kiện và danh sách linh kiện sắp hết hàng.

**Luồng ngoại lệ & Xử lý lỗi (Exception Flows):**

* **\[EX-F11-01\]** Số lượng xuất dùng vượt quá tồn kho hiện tại: Hệ thống chặn thao tác, thông báo số lượng tồn khả dụng và gợi ý chuyển phiếu sang trạng thái ON\_HOLD (chờ nhập linh kiện).  
* **\[EX-F11-02\]** Hủy hoặc gỡ linh kiện khỏi phiếu sửa chữa trước khi đóng phiếu: Hệ thống tự động hoàn trả lại đúng số lượng linh kiện vào tồn kho và trừ lại chi phí trên phiếu.

**Quy tắc nghiệp vụ ràng buộc (Business Rules):**

* **BR-F11-01:** Số lượng tồn kho của mọi linh kiện không bao giờ được phép nhỏ hơn 0 (ràng buộc Check Constraint trong CSDL).  
* **BR-F11-02:** Thao tác ghi nhận linh kiện thay thế và trừ tồn kho phải thực hiện trong cùng một giao dịch CSDL (Transaction) để đảm bảo tính nhất quán.

**Dữ liệu vào / ra trọng yếu:** Đầu vào: PartCode, PartName, CompatibleModel, UnitPrice, StockQty, TicketID, UsedQty \| Đầu ra: Danh sách linh kiện, Tồn kho thời gian thực, Lịch sử & thống kê sử dụng linh kiện.

**Tiêu chí nghiệm thu (Acceptance Criteria):**

* **AC-F11-01:** Thêm mới linh kiện vào danh mục kho với đầy đủ thông tin mã, tên, đơn giá và tồn kho.  
* **AC-F11-02:** Cập nhật chính xác số lượng tồn kho khi nhập kho hoặc điều chỉnh.  
* **AC-F11-03:** Ghi nhận linh kiện thay thế trực tiếp vào phiếu sửa chữa, tự động trừ tồn kho và tính chi phí.  
* **AC-F11-04:** Hiển thị thống kê tình hình sử dụng linh kiện theo thời gian và theo từng loại linh kiện.

**3.6. Phân hệ Quản lý và Tra cứu Bảo hành (Module: Bảo hành)**

| F12 – Quản lý bảo hành   \[NÊN CÓ\] |  |  |  |
| :---- | :---- | :---- | :---- |
| **Phân hệ:** Bảo hành | **Tác nhân chính:** Lễ tân / CSKH, Quản lý, Kỹ thuật viên (Xem) | **Trạng thái hiện tại:** Chưa bắt đầu | **Mục tiêu hoàn thành:** Tuần 9 |

**User Story & Mục tiêu nghiệp vụ:** *Là nhân viên CSKH, tôi muốn quản lý thông tin bảo hành để hỗ trợ khách hàng sau sửa chữa.*

**Điều kiện tiên quyết (Pre-conditions):** Phiếu sửa chữa đã hoàn tất và bàn giao cho khách hàng (DELIVERED), hoặc nhân viên CSKH có quyền quản lý hồ sơ bảo hành.

**Điều kiện sau xử lý (Post-conditions):** Phiếu bảo hành điện tử được khởi tạo, lưu trữ thời hạn hiệu lực và ghi nhận đầy đủ lịch sử các lần bảo hành của thiết bị.

**Luồng xử lý nghiệp vụ chính (Main Flow):**

**Bước 1\.** Tạo phiếu bảo hành: Ngay khi phiếu sửa chữa chuyển sang trạng thái DELIVERED, hệ thống tự động tạo phiếu bảo hành điện tử liên kết với mã phiếu sửa chữa, thiết bị (IMEI/Serial) và khách hàng; hoặc CSKH tạo thủ công phiếu bảo hành cho các trường hợp đặc biệt.

**Bước 2\.** Thiết lập & Cập nhật thời hạn: Xác định ngày bắt đầu (ngày bàn giao) và ngày hết hạn bảo hành (theo chính sách bảo hành của linh kiện/dịch vụ đã sửa, VD: 3 tháng, 6 tháng, 12 tháng). Cho phép Quản lý/CSKH gia hạn hoặc cập nhật thời hạn bảo hành (có lưu lý do).

**Bước 3\.** Tra cứu bảo hành: Nhân viên CSKH tìm kiếm danh sách phiếu bảo hành theo mã phiếu bảo hành, mã phiếu sửa chữa, tên/SĐT khách hàng hoặc IMEI/Serial.

**Bước 4\.** Lưu lịch sử bảo hành: Khi thiết bị quay lại bảo hành, hệ thống ghi nhận một lượt sử dụng bảo hành gắn với phiếu bảo hành gốc (ngày tiếp nhận bảo hành, mô tả lỗi bảo hành, kết quả xử lý) và tự động cộng bù số ngày nằm sửa bảo hành vào ngày hết hạn.

**Luồng ngoại lệ & Xử lý lỗi (Exception Flows):**

* **\[EX-F12-01\]** Ngày hết hạn nhỏ hơn ngày bắt đầu bảo hành: Hệ thống báo lỗi dữ liệu ngày không hợp lệ và từ chối lưu.  
* **\[EX-F12-02\]** Hủy hiệu lực bảo hành do thiết bị rơi vỡ/vào nước mới phát sinh: CSKH/Quản lý cập nhật trạng thái phiếu bảo hành sang VOIDED kèm mô tả lý do từ chối bảo hành.

**Quy tắc nghiệp vụ ràng buộc (Business Rules):**

* **BR-F12-01:** Mỗi phiếu bảo hành phải liên kết với một thiết bị cụ thể (device\_id) và mã phiếu sửa chữa nguồn (ticket\_id).  
* **BR-F12-02:** Thời gian thiết bị nằm tại trung tâm để sửa chữa bảo hành được tự động cộng bù vào tổng thời hạn bảo hành còn lại của khách hàng.

**Dữ liệu vào / ra trọng yếu:** Đầu vào: TicketID, DeviceID, WarrantyMonths/EndDate, WarrantyClaimNote \| Đầu ra: WarrantyCode, StartDate, EndDate, WarrantyStatus, WarrantyClaimHistory.

**Tiêu chí nghiệm thu (Acceptance Criteria):**

* **AC-F12-01:** Tạo phiếu bảo hành tự động sau bàn giao hoặc tạo thủ công đầy đủ thông tin.  
* **AC-F12-02:** Cập nhật và điều chỉnh thời hạn bảo hành linh hoạt kèm lưu vết lý do.  
* **AC-F12-03:** Tra cứu danh sách và chi tiết phiếu bảo hành dễ dàng.  
* **AC-F12-04:** Lưu trữ đầy đủ lịch sử các lần bảo hành phát sinh trên từng thiết bị.

| F13 – Kiểm tra hiệu lực bảo hành   \[BẮT BUỘC\] |  |  |  |
| :---- | :---- | :---- | :---- |
| **Phân hệ:** Bảo hành | **Tác nhân chính:** Lễ tân / CSKH, Kỹ thuật viên, Quản lý, Khách hàng | **Trạng thái hiện tại:** Chưa bắt đầu | **Mục tiêu hoàn thành:** Tuần 3 |

**User Story & Mục tiêu nghiệp vụ:** *Là nhân viên CSKH, tôi muốn kiểm tra nhanh trạng thái bảo hành của thiết bị để xử lý yêu cầu chính xác.*

**Điều kiện tiên quyết (Pre-conditions):** Thiết bị đã có dữ liệu sửa chữa/bảo hành trên hệ thống với mã IMEI hoặc Serial Number.

**Điều kiện sau xử lý (Post-conditions):** Hệ thống trả về kết quả xác minh hiệu lực bảo hành tức thì, hiển thị chính xác số ngày còn lại và toàn bộ lịch sử bảo hành trước đó.

**Luồng xử lý nghiệp vụ chính (Main Flow):**

**Bước 1\.** Nhân viên CSKH (hoặc khách hàng tại quầy/Portal) mở công cụ 'Kiểm tra hiệu lực bảo hành'.

**Bước 2\.** Nhập hoặc quét mã vạch IMEI / Serial Number của thiết bị vào ô tìm kiếm.

**Bước 3\.** Hệ thống truy vấn tức thì qua chỉ mục IMEI/Serial, đối chiếu ngày hết hạn bảo hành của các hạng mục đã sửa trên thiết bị với ngày hiện tại của máy chủ.

**Bước 4\.** Hệ thống hiển thị kết quả rõ ràng với nhãn màu trực quan: CÒN HIỆU LỰC (màu xanh) hoặc HẾT HẠN / MẤT HIỆU LỰC (màu đỏ/xám).

**Bước 5\.** Nếu còn hiệu lực, hiển thị chính xác thời gian bảo hành còn lại (số ngày còn lại và ngày hết hạn cụ thể) cùng phạm vi linh kiện/lỗi được bảo hành.

**Bước 6\.** Hiển thị danh sách lịch sử bảo hành và lịch sử sửa chữa trước đây của thiết bị để CSKH ra quyết định tiếp nhận bảo hành miễn phí (0 đồng) hoặc tiếp nhận sửa chữa dịch vụ.

**Luồng ngoại lệ & Xử lý lỗi (Exception Flows):**

* **\[EX-F13-01\]** Không tìm thấy mã IMEI/Serial trên hệ thống: Hiển thị thông báo 'Thiết bị chưa có lịch sử sửa chữa/bảo hành tại trung tâm' và cung cấp nút 'Tiếp nhận sửa chữa mới'.  
* **\[EX-F13-02\]** Thiết bị có nhiều phiếu bảo hành cho các linh kiện khác nhau (VD: pin còn bảo hành nhưng màn hình đã hết hạn): Hiển thị chi tiết trạng thái và số ngày còn lại của từng hạng mục riêng biệt.

**Quy tắc nghiệp vụ ràng buộc (Business Rules):**

* **BR-F13-01:** Mốc thời gian kiểm tra hiệu lực phải dựa trên ngày hiện tại của máy chủ (Server Date) để tránh sai lệch múi giờ hoặc đồng hồ thiết bị khách hàng.  
* **BR-F13-02:** Thời gian phản hồi truy vấn kiểm tra hiệu lực bảo hành phải dưới 500ms.

**Dữ liệu vào / ra trọng yếu:** Đầu vào: IMEI hoặc SerialNumber \| Đầu ra: IsValid (Boolean), RemainingDays, ExpiryDate, CoveredItems, WarrantyHistoryList.

**Tiêu chí nghiệm thu (Acceptance Criteria):**

* **AC-F13-01:** Tra cứu nhanh chính xác theo mã IMEI hoặc Serial Number của thiết bị.  
* **AC-F13-02:** Kiểm tra và kết luận rõ ràng thiết bị còn hiệu lực bảo hành hay đã hết hạn.  
* **AC-F13-03:** Hiển thị chính xác thời gian bảo hành còn lại (ngày hết hạn và số ngày còn lại).  
* **AC-F13-04:** Hiển thị đầy đủ lịch sử bảo hành trước đó của thiết bị.

**3.7. Phân hệ Giám sát SLA, Cảnh báo Tồn đọng và Thông báo (Module: Monitoring & Thông báo)**

| F14 – SLA & Quá hạn xử lý   \[BẮT BUỘC\] |  |  |  |
| :---- | :---- | :---- | :---- |
| **Phân hệ:** Monitoring | **Tác nhân chính:** Quản lý, Admin, Hệ thống (Scheduler) | **Trạng thái hiện tại:** Chưa bắt đầu | **Mục tiêu hoàn thành:** Tuần 4 |

**User Story & Mục tiêu nghiệp vụ:** *Là quản lý, tôi muốn giám sát thời gian xử lý để đảm bảo cam kết với khách hàng.*

**Điều kiện tiên quyết (Pre-conditions):** Định mức thời gian SLA đã được cấu hình; hệ thống có các phiếu sửa chữa đang ở trạng thái mở.

**Điều kiện sau xử lý (Post-conditions):** Thời gian xử lý của từng phiếu được theo dõi tự động, gắn cờ cảnh báo sắp quá hạn / quá hạn và tổng hợp danh sách phiếu vi phạm SLA.

**Luồng xử lý nghiệp vụ chính (Main Flow):**

**Bước 1\.** Thiết lập SLA: Quản lý cấu hình thời gian xử lý cam kết tối đa (tính theo giờ làm việc) cho từng mức độ ưu tiên phiếu (VD: Khẩn cấp \= 4 giờ, Cao \= 12 giờ, Bình thường \= 24 giờ, Thấp \= 48 giờ) và ngưỡng cảnh báo sớm (mặc định 80% thời gian SLA).

**Bước 2\.** Theo dõi thời gian xử lý: Khi phiếu được tạo (RECEIVED), hệ thống tính mốc hạn hoàn thành (sla\_due\_at) và bắt đầu đếm thời gian xử lý thực tế. Đồng hồ SLA tự động tạm dừng (Pause) khi phiếu ở trạng thái WAITING\_CONFIRMATION hoặc ON\_HOLD, và chạy tiếp khi phiếu quay lại REPAIRING.

**Bước 3\.** Cảnh báo sắp quá hạn: Tác vụ chạy ngầm (Scheduled Job mỗi 15 phút) quét các phiếu đang mở; khi thời gian xử lý đạt \>= 80% định mức SLA, hệ thống gắn nhãn AT\_RISK (Sắp quá hạn) và gửi thông báo cho Kỹ thuật viên phụ trách cùng Quản lý (F16).

**Bước 4\.** Danh sách phiếu quá hạn: Khi thời gian xử lý vượt quá 100% định mức SLA mà phiếu chưa đạt COMPLETED, hệ thống gắn nhãn OVERDUE (Quá hạn), đẩy phiếu lên đầu danh sách ưu tiên và hiển thị trong màn hình giám sát 'Phiếu quá hạn SLA'.

**Luồng ngoại lệ & Xử lý lỗi (Exception Flows):**

* **\[EX-F14-01\]** Cấu hình thời gian SLA \<= 0 hoặc ngưỡng cảnh báo nằm ngoài khoảng 50%–95%: Hệ thống từ chối lưu cấu hình và báo lỗi giá trị không hợp lệ.  
* **\[EX-F14-02\]** Phiếu hoàn tất đúng vào phút cuối trước hạn: Hệ thống chốt cờ is\_sla\_met \= true khi phiếu chuyển sang COMPLETED trước sla\_due\_at.

**Quy tắc nghiệp vụ ràng buộc (Business Rules):**

* **BR-F14-01:** Thời gian khách hàng chần chừ duyệt báo giá (WAITING\_CONFIRMATION) không được tính vào thời gian trễ hẹn của trung tâm (đồng hồ SLA tạm dừng).  
* **BR-F14-02:** Mốc đánh giá đạt hay vi phạm SLA được chốt cố định tại thời điểm phiếu chuyển sang trạng thái COMPLETED (Hoàn tất sửa chữa).

**Dữ liệu vào / ra trọng yếu:** Đầu vào: PriorityLevel, MaxResolutionHours, WarningThresholdPercent \| Đầu ra: ElapsedHours, RemainingHours, SLAStatus (ON\_TRACK/AT\_RISK/OVERDUE), OverdueTicketList.

**Tiêu chí nghiệm thu (Acceptance Criteria):**

* **AC-F14-01:** Cho phép Quản lý thiết lập và cập nhật định mức thời gian SLA theo mức độ ưu tiên.  
* **AC-F14-02:** Theo dõi chính xác thời gian đã xử lý và thời gian còn lại trên từng phiếu sửa chữa.  
* **AC-F14-03:** Tự động phát cảnh báo khi phiếu chạm ngưỡng sắp quá hạn SLA.  
* **AC-F14-04:** Hiển thị danh sách tập trung các phiếu đã quá hạn SLA để Quản lý điều phối xử lý.

| F15 – Cảnh báo phiếu tồn đọng   \[BẮT BUỘC\] |  |  |  |
| :---- | :---- | :---- | :---- |
| **Phân hệ:** Monitoring | **Tác nhân chính:** Quản lý, Lễ tân, Hệ thống (Scheduler) | **Trạng thái hiện tại:** Chưa bắt đầu | **Mục tiêu hoàn thành:** Tuần 5 |

**User Story & Mục tiêu nghiệp vụ:** *Là quản lý, tôi muốn nhận cảnh báo khi phiếu sửa chữa bị chậm tiến độ hoặc không được cập nhật.*

**Điều kiện tiên quyết (Pre-conditions):** Hệ thống có các phiếu sửa chữa chưa kết thúc (khác DELIVERED và CANCELLED).

**Điều kiện sau xử lý (Post-conditions):** Các phiếu bị treo quá lâu ở một trạng thái mà không có cập nhật được phát hiện tự động, phân loại mức độ ưu tiên và lưu lịch sử cảnh báo.

**Luồng xử lý nghiệp vụ chính (Main Flow):**

**Bước 1\.** Tác vụ giám sát tự động (Background Job) định kỳ kiểm tra khoảng thời gian kể từ lần cập nhật trạng thái/ghi chú cuối cùng (last\_activity\_at) của tất cả phiếu đang mở.

**Bước 2\.** Tự động phát hiện phiếu tồn đọng theo các ngưỡng quy tắc vận hành: (1) Phiếu RECEIVED quá 4 giờ chưa phân công KTV; (2) Phiếu INSPECTING/REPAIRING quá 24 giờ không có cập nhật tiến độ; (3) Phiếu WAITING\_CONFIRMATION quá 48 giờ khách chưa phản hồi báo giá; (4) Phiếu COMPLETED quá 5 ngày khách chưa đến nhận máy.

**Bước 3\.** Thông báo cho quản lý: Hệ thống tạo bản ghi cảnh báo tồn đọng (Backlog Alert) và gửi thông báo tới Quản lý (và Lễ tân nếu là tồn đọng chờ khách duyệt giá/nhận máy) qua Notification Center (F16).

**Bước 4\.** Hiển thị mức độ ưu tiên: Danh sách cảnh báo phân loại rõ mức độ ưu tiên (Trung bình / Cao / Nghiêm trọng) kèm số giờ/ngày đã bị treo.

**Bước 5\.** Theo dõi lịch sử cảnh báo: Ghi nhận trạng thái xử lý của từng cảnh báo (Chưa xử lý / Đã nhắc nhở / Đã giải quyết) và lưu lịch sử các lần phát cảnh báo để đánh giá kỷ luật vận hành.

**Luồng ngoại lệ & Xử lý lỗi (Exception Flows):**

* **\[EX-F15-01\]** Tránh spam cảnh báo trùng lặp: Đối với cùng một phiếu ở cùng một trạng thái tồn đọng, hệ thống chỉ gửi lại cảnh báo nhắc nhở sau mỗi chu kỳ 24 giờ nếu vẫn chưa có cập nhật mới.

**Quy tắc nghiệp vụ ràng buộc (Business Rules):**

* **BR-F15-01:** Ngay khi nhân sự thực hiện thao tác cập nhật trên phiếu (phân công, thêm ghi chú, chuyển trạng thái), cảnh báo tồn đọng hiện hành của phiếu đó tự động chuyển sang trạng thái Đã giải quyết (RESOLVED).

**Dữ liệu vào / ra trọng yếu:** Đầu vào: InactivityThresholdRules, ActiveTickets \| Đầu ra: BacklogAlertList (TicketCode, StagnantDuration, PriorityLevel, ResponsibleUser), AlertHistory.

**Tiêu chí nghiệm thu (Acceptance Criteria):**

* **AC-F15-01:** Tự động quét và phát hiện chính xác các phiếu sửa chữa bị tồn đọng, chậm cập nhật.  
* **AC-F15-02:** Gửi thông báo cảnh báo kịp thời cho Quản lý khi phát hiện phiếu tồn đọng.  
* **AC-F15-03:** Hiển thị rõ mức độ ưu tiên và thời gian tồn đọng của từng phiếu cảnh báo.  
* **AC-F15-04:** Lưu trữ và cho phép theo dõi đầy đủ lịch sử cảnh báo tồn đọng.

| F16 – Notification Center   \[BẮT BUỘC\] |  |  |  |
| :---- | :---- | :---- | :---- |
| **Phân hệ:** Thông báo | **Tác nhân chính:** Tất cả người dùng hệ thống (Admin, Quản lý, Lễ tân, Kỹ thuật viên) | **Trạng thái hiện tại:** Chưa bắt đầu | **Mục tiêu hoàn thành:** Tuần 6 |

**User Story & Mục tiêu nghiệp vụ:** *Là người dùng hệ thống, tôi muốn nhận thông báo khi có sự kiện quan trọng liên quan đến công việc của mình.*

**Điều kiện tiên quyết (Pre-conditions):** Người dùng đã đăng nhập vào hệ thống nội bộ; phát sinh một sự kiện nghiệp vụ kích hoạt thông báo.

**Điều kiện sau xử lý (Post-conditions):** Thông báo được gửi đúng người nhận, hiển thị bộ đếm chưa đọc, hỗ trợ đánh dấu đã đọc và lưu lịch sử thông báo.

**Luồng xử lý nghiệp vụ chính (Main Flow):**

**Bước 1\.** Khi phát sinh các sự kiện nghiệp vụ trọng yếu, tầng Service phát hành sự kiện thông báo tới đúng đối tượng liên quan:

**Bước 2\.**   \+ Thông báo thay đổi trạng thái phiếu: Báo cho Lễ tân/KTV khi khách duyệt báo giá, hoặc báo cho Lễ tân khi KTV hoàn tất sửa chữa (COMPLETED).

**Bước 3\.**   \+ Thông báo phân công công việc: Báo ngay cho Kỹ thuật viên khi được Quản lý giao phiếu mới hoặc điều chuyển phiếu (F09).

**Bước 4\.**   \+ Thông báo cảnh báo SLA & Tồn đọng: Báo cho KTV và Quản lý khi phiếu sắp quá hạn, quá hạn SLA (F14) hoặc bị tồn đọng (F15).

**Bước 5\.** Trên thanh điều hướng trên cùng (Header), biểu tượng chuông thông báo hiển thị số lượng thông báo chưa đọc (Unread Badge).

**Bước 6\.** Người dùng bấm vào biểu tượng chuông để mở danh sách thông báo gần nhất, bấm vào một thông báo để điều hướng trực tiếp tới chi tiết phiếu sửa chữa liên quan và tự động đánh dấu đã đọc.

**Bước 7\.** Người dùng có thể bấm nút 'Đánh dấu tất cả đã đọc' hoặc truy cập trang 'Lịch sử thông báo' để xem lại toàn bộ thông báo cũ và lọc theo loại thông báo.

**Luồng ngoại lệ & Xử lý lỗi (Exception Flows):**

* **\[EX-F16-01\]** Lỗi gửi thông báo phụ trợ (như Email): Lỗi gửi email bên ngoài không được làm gián đoạn hoặc rollback giao dịch nghiệp vụ chính; thông báo In-App vẫn được lưu và hiển thị bình thường.

**Quy tắc nghiệp vụ ràng buộc (Business Rules):**

* **BR-F16-01:** Mỗi người dùng chỉ nhìn thấy các thông báo thuộc quyền sở hữu của tài khoản mình (cách ly theo recipient\_user\_id).  
* **BR-F16-02:** Mỗi bản ghi thông báo đều gắn kèm liên kết điều hướng (target\_url / reference\_id) để người dùng mở nhanh đối tượng cần xử lý chỉ với 1 lần nhấp chuột.

**Dữ liệu vào / ra trọng yếu:** Đầu vào: RecipientUserID, EventType, Title, Content, ReferenceTicketID \| Đầu ra: UnreadCount, NotificationList, IsReadStatus, NotificationHistory.

**Tiêu chí nghiệm thu (Acceptance Criteria):**

* **AC-F16-01:** Gửi và hiển thị thông báo khi có thay đổi trạng thái phiếu sửa chữa.  
* **AC-F16-02:** Gửi và hiển thị thông báo ngay khi kỹ thuật viên được phân công phiếu mới.  
* **AC-F16-03:** Gửi và hiển thị thông báo cảnh báo khi phiếu sắp quá hạn hoặc quá hạn SLA.  
* **AC-F16-04:** Hỗ trợ đánh dấu đã đọc từng thông báo hoặc đánh dấu tất cả đã đọc.  
* **AC-F16-05:** Cho phép xem lại đầy đủ lịch sử thông báo của người dùng.

**3.8. Phân hệ Cổng Khách hàng, CSKH, Báo cáo và Chống tranh chấp (Module: Customer Portal, CSKH, Báo cáo & Theo dõi thiết bị)**

| F17 – Tra cứu trạng thái cho khách hàng   \[BẮT BUỘC\] |  |  |  |
| :---- | :---- | :---- | :---- |
| **Phân hệ:** Customer Portal | **Tác nhân chính:** Khách hàng | **Trạng thái hiện tại:** Chưa bắt đầu | **Mục tiêu hoàn thành:** Tuần 6 |

**User Story & Mục tiêu nghiệp vụ:** *Là khách hàng, tôi muốn tự tra cứu tiến độ sửa chữa để không phải gọi điện hỏi nhiều lần.*

**Điều kiện tiên quyết (Pre-conditions):** Khách hàng đã được cấp mã phiếu sửa chữa (SRV-YYMMDD-XXXX) trên biên nhận tiếp nhận hoặc email.

**Điều kiện sau xử lý (Post-conditions):** Khách hàng xem được chính xác trạng thái hiện tại, lịch sử xử lý và ngày dự kiến hoàn thành mà không lộ thông tin nội bộ nhạy cảm.

**Luồng xử lý nghiệp vụ chính (Main Flow):**

**Bước 1\.** Khách hàng truy cập trang tra cứu công khai của Customer Portal (hoặc quét mã QR in trên phiếu tiếp nhận).

**Bước 2\.** Khách hàng nhập Mã phiếu sửa chữa (và 4 số cuối số điện thoại đăng ký để xác thực cơ bản quyền tra cứu), sau đó nhấn 'Tra cứu'.

**Bước 3\.** Hệ thống kiểm tra khớp mã phiếu và số điện thoại, sau đó hiển thị trang tiến độ trực quan gồm:

**Bước 4\.**   \+ Thông tin cơ bản thiết bị (Hãng, Model, mã IMEI/Serial đã che bớt ký tự giữa để bảo mật) và trạng thái hiện tại nổi bật.

**Bước 5\.**   \+ Ngày tiếp nhận và Ngày dự kiến hoàn thành sửa chữa.

**Bước 6\.**   \+ Timeline lịch sử các bước xử lý đã trải qua (Tiếp nhận \-\> Đang kiểm tra \-\> Báo giá \-\> Đang sửa \-\> Hoàn tất) kèm thời gian từng mốc.

**Bước 7\.**   \+ Hình ảnh hiện trạng lúc tiếp nhận và hình ảnh sau sửa chữa (nếu đã hoàn tất), cùng thông tin báo giá nếu đang chờ khách hàng xác nhận.

**Luồng ngoại lệ & Xử lý lỗi (Exception Flows):**

* **\[EX-F17-01\]** Nhập sai mã phiếu hoặc sai 4 số cuối SĐT: Hiển thị thông báo 'Không tìm thấy thông tin phiếu phù hợp, vui lòng kiểm tra lại mã phiếu và số điện thoại'.  
* **\[EX-F17-02\]** Truy vấn liên tục bất thường: Áp dụng giới hạn tần suất (Rate Limiting tối đa 15 lượt/phút/IP) để chống dò quét mã phiếu tự động.

**Quy tắc nghiệp vụ ràng buộc (Business Rules):**

* **BR-F17-01:** Trang tra cứu khách hàng ẩn hoàn toàn các ghi chú kỹ thuật nội bộ nhạy cảm và thông tin cá nhân của nhân viên; chỉ hiển thị thông tin minh bạch dành cho khách hàng.

**Dữ liệu vào / ra trọng yếu:** Đầu vào: TicketCode, PhoneLast4Digits \| Đầu ra: CurrentStatus, ProcessingTimeline, ExpectedCompletionDate, DeviceSummary, EvidencePhotos.

**Tiêu chí nghiệm thu (Acceptance Criteria):**

* **AC-F17-01:** Tra cứu nhanh tiến độ sửa chữa bằng mã phiếu sửa chữa.  
* **AC-F17-02:** Hiển thị rõ ràng trạng thái hiện tại của thiết bị.  
* **AC-F17-03:** Hiển thị đầy đủ lịch sử các bước xử lý đã thực hiện theo dòng thời gian.  
* **AC-F17-04:** Hiển thị chính xác ngày dự kiến hoàn thành sửa chữa.

| F18 – Đánh giá dịch vụ & phản hồi   \[NÊN CÓ\] |  |  |  |
| :---- | :---- | :---- | :---- |
| **Phân hệ:** CSKH | **Tác nhân chính:** Khách hàng, Quản lý / CSKH | **Trạng thái hiện tại:** Chưa bắt đầu | **Mục tiêu hoàn thành:** Tuần 7 |

**User Story & Mục tiêu nghiệp vụ:** *Là khách hàng, tôi muốn đánh giá chất lượng dịch vụ sau khi nhận thiết bị để đóng góp ý kiến cho trung tâm sửa chữa.*

**Điều kiện tiên quyết (Pre-conditions):** Phiếu sửa chữa đã hoàn tất quy trình bàn giao cho khách hàng (trạng thái DELIVERED).

**Điều kiện sau xử lý (Post-conditions):** Điểm đánh giá và nội dung phản hồi của khách hàng được lưu trữ gắn với phiếu sửa chữa và cập nhật vào chỉ số hài lòng (CSAT) của trung tâm.

**Luồng xử lý nghiệp vụ chính (Main Flow):**

**Bước 1\.** Sau khi phiếu chuyển sang trạng thái DELIVERED, khách hàng mở liên kết đánh giá trên Customer Portal (từ màn hình tra cứu mã phiếu F17 hoặc liên kết trong email bàn giao).

**Bước 2\.** Khách hàng chọn mức điểm đánh giá từ 1 đến 5 sao (1 \= Rất không hài lòng, 5 \= Rất hài lòng) và chọn các thẻ tiêu chí nhanh (Thái độ phục vụ, Chất lượng sửa chữa, Thời gian xử lý, Chi phí minh bạch).

**Bước 3\.** Khách hàng nhập nội dung nhận xét, góp ý chi tiết và nhấn 'Gửi đánh giá'.

**Bước 4\.** Hệ thống lưu kết quả đánh giá gắn với ticket\_id; nếu điểm đánh giá \<= 2 sao, hệ thống tự động gửi cảnh báo ưu tiên cho Quản lý/CSKH để liên hệ chăm sóc lại khách hàng.

**Bước 5\.** Xem kết quả & Thống kê: Quản lý và CSKH xem danh sách phản hồi chi tiết trên hệ thống, lọc theo số sao và xem biểu đồ thống kê điểm hài lòng trung bình (CSAT) và tỷ lệ từng mức sao.

**Luồng ngoại lệ & Xử lý lỗi (Exception Flows):**

* **\[EX-F18-01\]** Gửi đánh giá khi phiếu chưa bàn giao (chưa đạt DELIVERED): Hệ thống ẩn biểu mẫu đánh giá và từ chối API với thông báo 'Chỉ có thể đánh giá sau khi thiết bị đã được bàn giao'.  
* **\[EX-F18-02\]** Gửi đánh giá trùng lặp cho cùng một phiếu: Mỗi phiếu sửa chữa chỉ được tạo một đánh giá duy nhất (cho phép cập nhật nội dung đánh giá trong vòng 24 giờ sau khi gửi).

**Quy tắc nghiệp vụ ràng buộc (Business Rules):**

* **BR-F18-01:** Mỗi phiếu sửa chữa ở trạng thái DELIVERED tương ứng tối đa 01 bản ghi đánh giá dịch vụ (quan hệ 1-0..1 với repair\_tickets).

**Dữ liệu vào / ra trọng yếu:** Đầu vào: TicketCode, RatingScore (1–5), FeedbackTags, Comment \| Đầu ra: ReviewRecord, AverageRatingScore, SatisfactionStatistics.

**Tiêu chí nghiệm thu (Acceptance Criteria):**

* **AC-F18-01:** Khách hàng chấm điểm chất lượng dịch vụ theo thang điểm 1–5 sao sau khi nhận máy.  
* **AC-F18-02:** Cho phép nhập và gửi nội dung phản hồi, góp ý chi tiết.  
* **AC-F18-03:** Quản lý và CSKH xem được danh sách kết quả đánh giá gắn với từng phiếu sửa chữa.  
* **AC-F18-04:** Hệ thống thống kê tự động mức độ hài lòng trung bình và phân bổ tỷ lệ điểm đánh giá.

| F19 – Dashboard & Báo cáo vận hành   \[NÊN CÓ\] |  |  |  |
| :---- | :---- | :---- | :---- |
| **Phân hệ:** Báo cáo | **Tác nhân chính:** Quản lý, Admin | **Trạng thái hiện tại:** Chưa bắt đầu | **Mục tiêu hoàn thành:** Tuần 8 |

**User Story & Mục tiêu nghiệp vụ:** *Là quản lý, tôi muốn xem các chỉ số vận hành để đánh giá hiệu quả hoạt động trung tâm sửa chữa.*

**Điều kiện tiên quyết (Pre-conditions):** Người dùng đã đăng nhập với vai trò Quản lý hoặc Admin.

**Điều kiện sau xử lý (Post-conditions):** Các chỉ số KPI vận hành được tổng hợp chính xác theo bộ lọc thời gian và hiển thị dưới dạng thẻ số liệu, biểu đồ trực quan.

**Luồng xử lý nghiệp vụ chính (Main Flow):**

**Bước 1\.** Quản lý truy cập trang 'Dashboard & Báo cáo vận hành' và chọn khoảng thời gian thống kê (Hôm nay, 7 ngày qua, Tháng này, Quý này hoặc Khoảng ngày tùy chọn).

**Bước 2\.** Hệ thống tổng hợp dữ liệu từ các bảng nghiệp vụ và hiển thị các nhóm chỉ số cốt lõi:

**Bước 3\.**   \+ Tổng số phiếu: Tổng lượng phiếu tiếp nhận mới, phiếu hoàn tất và phiếu hủy trong kỳ.

**Bước 4\.**   \+ Phân bổ phiếu theo trạng thái: Biểu đồ số lượng phiếu hiện đang nằm ở từng bước của quy trình (Tiếp nhận, Đang kiểm tra, Chờ xác nhận, Đang sửa, Hoàn tất, Đã bàn giao).

**Bước 5\.**   \+ KPI kỹ thuật viên: Bảng xếp hạng hiệu suất từng kỹ thuật viên gồm số phiếu được giao, số phiếu đã hoàn thành, thời gian xử lý trung bình và tỷ lệ đạt SLA cá nhân.

**Bước 6\.**   \+ Tỷ lệ đúng SLA: Tỷ lệ phần trăm phiếu hoàn thành đúng cam kết thời gian trên tổng số phiếu hoàn tất, kèm xu hướng biến động.

**Bước 7\.**   \+ Thống kê bảo hành: Tổng số phiếu bảo hành phát sinh trong kỳ, tỷ lệ bảo hành trên tổng máy đã giao và nhóm linh kiện bảo hành nhiều nhất.

**Luồng ngoại lệ & Xử lý lỗi (Exception Flows):**

* **\[EX-F19-01\]** Không có dữ liệu phát sinh trong khoảng thời gian lọc: Hiển thị giá trị 0 và trạng thái biểu đồ trống thân thiện, không gây lỗi chia cho 0 (Division by Zero) khi tính tỷ lệ %.

**Quy tắc nghiệp vụ ràng buộc (Business Rules):**

* **BR-F19-01:** Công thức tính Tỷ lệ đúng SLA \= (Số phiếu hoàn tất có is\_sla\_met \= true / Tổng số phiếu hoàn tất trong kỳ) × 100%.  
* **BR-F19-02:** Dữ liệu hiển thị trên Dashboard phải phản ánh trạng thái mới nhất của hệ thống ngay khi tải lại hoặc chuyển bộ lọc thời gian.

**Dữ liệu vào / ra trọng yếu:** Đầu vào: DateRange (FromDate, ToDate) \| Đầu ra: TotalTickets, TicketsByStatusChart, TechnicianKPITable, SLAComplianceRate, WarrantyStatistics.

**Tiêu chí nghiệm thu (Acceptance Criteria):**

* **AC-F19-01:** Hiển thị chính xác tổng số phiếu sửa chữa theo kỳ báo cáo.  
* **AC-F19-02:** Thống kê trực quan số lượng phiếu phân bổ theo từng trạng thái xử lý.  
* **AC-F19-03:** Hiển thị đầy đủ bảng KPI hiệu suất của từng kỹ thuật viên.  
* **AC-F19-04:** Tính toán và hiển thị chính xác tỷ lệ hoàn thành đúng cam kết SLA.  
* **AC-F19-05:** Hiển thị đầy đủ số liệu thống kê tình hình bảo hành phát sinh.

| F20 – Device Journey & Dispute Prevention   \[NÊN CÓ\] |  |  |  |
| :---- | :---- | :---- | :---- |
| **Phân hệ:** Theo dõi thiết bị | **Tác nhân chính:** Quản lý, Lễ tân / CSKH, Khách hàng | **Trạng thái hiện tại:** Chưa bắt đầu | **Mục tiêu hoàn thành:** Tuần 8 |

**User Story & Mục tiêu nghiệp vụ:** *Là quản lý và khách hàng, tôi muốn theo dõi toàn bộ hành trình thiết bị để tăng tính minh bạch và giảm tranh chấp.*

**Điều kiện tiên quyết (Pre-conditions):** Thiết bị đã được tiếp nhận và phát sinh các bản ghi lịch sử trạng thái, hình ảnh bằng chứng hoặc thao tác người dùng.

**Điều kiện sau xử lý (Post-conditions):** Toàn bộ hành trình thiết bị từ lúc nhận đến lúc trả và xuyên suốt nhiều lần sửa chữa được truy vết đầy đủ, minh bạch và chống chối bỏ.

**Luồng xử lý nghiệp vụ chính (Main Flow):**

**Bước 1\.** Người dùng mở màn hình 'Hành trình thiết bị (Device Journey)' từ chi tiết phiếu sửa chữa hoặc từ kết quả tra cứu IMEI/Serial.

**Bước 2\.** Lưu timeline xử lý: Hệ thống dựng dòng thời gian hợp nhất mọi sự kiện của thiết bị (tiếp nhận, chụp ảnh, phân công KTV, kiểm tra, gửi báo giá, khách duyệt giá, xuất linh kiện, hoàn tất, bàn giao, kích hoạt bảo hành).

**Bước 3\.** Lưu & đối chiếu ảnh trước/sau sửa: Hiển thị bộ sưu tập ảnh theo từng giai đoạn (Trước sửa chữa – INTAKE và Sau sửa chữa – HANDOVER) kèm thời gian chụp và tình trạng ngoại quan đối chiếu trực tiếp tại quầy.

**Bước 4\.** Ghi nhận người thao tác & Audit Log: Mỗi mốc sự kiện hiển thị rõ nhân sự thực hiện (họ tên, vai trò) và lưu vết chi tiết dữ liệu thay đổi trong Audit Log (giá trị cũ \-\> giá trị mới, địa chỉ IP, dấu thời gian).

**Bước 5\.** Truy vết toàn bộ lịch sử thiết bị: Cho phép Quản lý/CSKH xem xuyên suốt tất cả các lượt thiết bị từng đến trung tâm từ trước đến nay theo mã IMEI/Serial để giải quyết mọi khiếu nại hoặc tranh chấp phát sinh.

**Luồng ngoại lệ & Xử lý lỗi (Exception Flows):**

* **\[EX-F20-01\]** Can thiệp sửa/xóa bản ghi Audit Log: Hệ thống ngăn chặn hoàn toàn mọi API chỉnh sửa hoặc xóa dữ liệu trong bảng audit\_logs và ticket\_evidences đã khóa.

**Quy tắc nghiệp vụ ràng buộc (Business Rules):**

* **BR-F20-01:** Dữ liệu trong Audit Log và lịch sử hành trình thiết bị tuân thủ nguyên tắc bất biến (Immutable Append-Only).  
* **BR-F20-02:** Khi bàn giao máy (DELIVERED), hệ thống yêu cầu xác nhận đã đối chiếu ảnh trước/sau sửa chữa trước khi hoàn tất đóng phiếu.

**Dữ liệu vào / ra trọng yếu:** Đầu vào: TicketID hoặc DeviceIMEI \| Đầu ra: UnifiedJourneyTimeline, BeforeAfterPhotoComparison, ActorAttribution, ImmutableAuditLogs, FullDeviceHistory.

**Tiêu chí nghiệm thu (Acceptance Criteria):**

* **AC-F20-01:** Lưu trữ và hiển thị đầy đủ timeline xử lý chi tiết của thiết bị.  
* **AC-F20-02:** Lưu trữ và đối chiếu rõ ràng hình ảnh thiết bị trước và sau khi sửa chữa.  
* **AC-F20-03:** Ghi nhận chính xác thông tin người thao tác ở từng bước xử lý.  
* **AC-F20-04:** Hệ thống Audit Log ghi vết đầy đủ mọi thay đổi dữ liệu quan trọng.  
* **AC-F20-05:** Hỗ trợ truy vết toàn bộ lịch sử vòng đời của thiết bị theo mã IMEI/Serial.

| PHẦN 4: THIẾT KẾ MÔ HÌNH DỮ LIỆU LOGIC (ERD) *Cấu trúc cơ sở dữ liệu quan hệ, khóa liên kết và chỉ mục tối ưu* |
| :---- |

**4.1. Nguyên tắc thiết kế cơ sở dữ liệu**

* **Tính toàn vẹn tham chiếu (Referential Integrity):** Toàn bộ mối quan hệ giữa Khách hàng – Thiết bị – Phiếu sửa chữa – Báo giá – Linh kiện – Bảo hành được ràng buộc chặt chẽ bằng Khóa ngoại (Foreign Key), ngăn chặn dữ liệu mồ côi.  
* **Chiến lược xóa mềm (Soft Delete) và Bất biến (Immutability):** Các thực thể danh mục (users, customers, spare\_parts) sử dụng cờ is\_deleted để bảo toàn lịch sử phiếu cũ. Các bảng nhật ký (ticket\_status\_histories, audit\_logs, ticket\_evidences) áp dụng cơ chế chỉ ghi thêm (Append-Only).  
* **Đánh chỉ mục hiệu năng cao (Indexing):** Tạo chỉ mục duy nhất (Unique Index) trên users(email), customers(phone), devices(imei), devices(serial\_number), repair\_tickets(ticket\_code) và chỉ mục tổ hợp trên repair\_tickets(status, technician\_id, sla\_due\_at).

**4.2. Đặc tả chi tiết các bảng dữ liệu cốt lõi**

| Tên bảng | Khóa chính | Các cột thuộc tính trọng yếu & Khóa ngoại | Tính năng liên quan |
| :---- | :---- | :---- | :---- |
| **1\. users** | id (PK) | email (UNIQUE), password\_hash, full\_name, phone, role (ADMIN/MANAGER/RECEPTIONIST/TECHNICIAN), status (ACTIVE/LOCKED), failed\_attempts, last\_login\_at, created\_at | F01, F02 |
| **2\. refresh\_tokens** | id (PK) | user\_id (FK \-\> users.id), token (UNIQUE), expires\_at, revoked (BOOLEAN), created\_at | F01, F02 |
| **3\. customers** | id (PK) | full\_name, phone (UNIQUE), email, address, note, is\_deleted, created\_at, updated\_at | F03 |
| **4\. devices** | id (PK) | customer\_id (FK \-\> customers.id), imei (UNIQUE), serial\_number (UNIQUE), brand, model, color, condition\_note, created\_at | F04, F13 |
| **5\. repair\_tickets** | id (PK) | ticket\_code (UNIQUE), customer\_id (FK), device\_id (FK), receptionist\_id (FK \-\> users.id), technician\_id (FK \-\> users.id), status, priority, issue\_description, initial\_condition, accessories, estimated\_cost, final\_cost, received\_at, expected\_done\_at, completed\_at, delivered\_at, sla\_due\_at, is\_sla\_met, last\_activity\_at | F05, F07, F08, F09, F14 |
| **6\. ticket\_evidences** | id (PK) | ticket\_id (FK \-\> repair\_tickets.id), stage (INTAKE/REPAIRING/HANDOVER), file\_url, file\_hash, exterior\_note, uploaded\_by (FK \-\> users.id), uploaded\_at | F06, F20 |
| **7\. ticket\_notes** | id (PK) | ticket\_id (FK \-\> repair\_tickets.id), author\_id (FK \-\> users.id), note\_type (DIAGNOSIS/PROGRESS/INTERNAL), content, created\_at | F07 |
| **8\. ticket\_status\_histories** | id (PK) | ticket\_id (FK \-\> repair\_tickets.id), from\_status, to\_status, changed\_by (FK \-\> users.id), reason, changed\_at | F08, F20 |
| **9\. quotations** | id (PK) | ticket\_id (FK \-\> repair\_tickets.id), version, status (DRAFT/SENT/APPROVED/REJECTED/SUPERSEDED), subtotal, discount, total\_amount, note, confirmed\_by, confirmed\_at, created\_at | F10 |
| **10\. quotation\_items** | id (PK) | quotation\_id (FK \-\> quotations.id), part\_id (FK \-\> spare\_parts.id, nullable), item\_name, item\_type (PART/SERVICE), quantity, unit\_price, line\_total | F10 |
| **11\. spare\_parts** | id (PK) | part\_code (UNIQUE), name, compatible\_model, unit, unit\_price, stock\_qty, min\_stock\_qty, warranty\_months, is\_deleted, updated\_at | F11 |
| **12\. ticket\_part\_usages** | id (PK) | ticket\_id (FK \-\> repair\_tickets.id), part\_id (FK \-\> spare\_parts.id), quantity, unit\_price\_snapshot, total\_price, recorded\_by (FK \-\> users.id), recorded\_at | F11, F07 |
| **13\. warranties** | id (PK) | warranty\_code (UNIQUE), ticket\_id (FK \-\> repair\_tickets.id), device\_id (FK \-\> devices.id), start\_date, end\_date, status (ACTIVE/EXPIRED/VOIDED), note, created\_at | F12, F13 |
| **14\. warranty\_claims** | id (PK) | warranty\_id (FK \-\> warranties.id), claim\_date, issue\_reported, resolution, days\_extended, handled\_by (FK \-\> users.id) | F12, F13 |
| **15\. sla\_configs & backlog\_alerts** | id (PK) | sla\_configs(priority, max\_hours, warning\_percent); backlog\_alerts(ticket\_id, alert\_type, priority\_level, stagnant\_hours, status, notified\_at, resolved\_at) | F14, F15 |
| **16\. notifications & service\_reviews** | id (PK) | notifications(user\_id, type, title, content, ref\_ticket\_id, is\_read, created\_at); service\_reviews(ticket\_id UNIQUE, rating\_score, tags, comment, created\_at) | F16, F18 |
| **17\. audit\_logs** | id (PK) | actor\_id (FK \-\> users.id), actor\_role, action, entity\_name, entity\_id, old\_value\_json, new\_value\_json, ip\_address, created\_at | F02, F20 |

| PHẦN 5: YÊU CẦU PHI CHỨC NĂNG (NFR) *Tiêu chuẩn bảo mật, hiệu năng, độ tin cậy và trải nghiệm người dùng* |
| :---- |

| Mã NFR | Hạng mục chất lượng | Yêu cầu kỹ thuật & Chỉ số đo lường cụ thể |
| :---- | :---- | :---- |
| **NFR-SEC-01** | Xác thực & Phân quyền API | Tất cả API nội bộ bắt buộc xác thực qua Bearer JWT (HTTPS). Phân quyền kiểm tra tại tầng Controller/Service bằng Spring Security; mật khẩu lưu trữ bằng hàm băm BCrypt (cost \>= 10). |
| **NFR-SEC-02** | Bảo vệ dữ liệu khách hàng & Portal | Trang tra cứu khách hàng (F17) áp dụng Rate Limiting (tối đa 15 request/phút/IP) và che một phần mã IMEI/SĐT hiển thị công khai để chống thu thập dữ liệu trái phép. |
| **NFR-SEC-03** | Tính chống chối bỏ bằng chứng | Ảnh bằng chứng tiếp nhận/bàn giao (F06) và lịch sử Audit Log (F20) lưu kèm dấu thời gian máy chủ và mã băm SHA-256, không cho phép chỉnh sửa hoặc xóa sau khi đã khóa phiếu. |
| **NFR-PERF-01** | Thời gian phản hồi truy vấn | Các API tra cứu IMEI/Serial (F13), tìm kiếm khách hàng (F03) và tra cứu trạng thái phiếu (F17) phải đạt thời gian phản hồi trung bình \<= 500ms với quy mô 100.000 bản ghi phiếu. |
| **NFR-PERF-02** | Tối ưu lưu trữ hình ảnh | Hình ảnh tải lên từ quầy tiếp nhận được nén tự động (chiều rộng tối đa 1920px, dung lượng \<= 800KB/ảnh) đảm bảo hiển thị sắc nét vết trầy xước nhưng tiết kiệm băng thông. |
| **NFR-REL-01** | Toàn vẹn giao dịch ACID | Các nghiệp vụ đồng thời (duyệt báo giá, xuất kho trừ tồn linh kiện, đóng phiếu & kích hoạt bảo hành) phải bọc trong @Transactional; tự động rollback toàn bộ nếu phát sinh lỗi. |
| **NFR-REL-02** | Độ tin cậy tác vụ chạy ngầm | Scheduler kiểm tra SLA (F14) và quét phiếu tồn đọng (F15) vận hành ổn định 24/7 với cơ chế chống chạy trùng lặp (Idempotent) và ghi log giám sát. |
| **NFR-USA-01** | Thiết kế tương thích đa thiết bị | Giao diện nhân viên tối ưu cho màn hình Desktop/Laptop (\>= 1280px); giao diện Customer Portal (F17, F18) và giao diện chụp ảnh tiếp nhận tương thích tốt trên trình duyệt di động/tablet. |

| PHẦN 6: MA TRẬN TRUY XUẤT YÊU CẦU & LỘ TRÌNH TRIỂN KHAI *Đối chiếu 20 tính năng (F01 – F20), kế hoạch 10 tuần và kiểm soát rủi ro* |
| :---- |

**6.1. Ma trận truy xuất yêu cầu (Requirement Traceability Matrix – RTM)**

| Mã | Tên tính năng | Phân hệ | Ưu tiên | Trạng thái | Mục tiêu | Tham chiếu SRS |
| :---: | :---- | :---- | :---: | :---: | :---: | :---- |
| **F01** | Đăng nhập & Phân quyền | Tài khoản | **Bắt buộc** | Đang thiết kế | Tuần 2 | Mục 2.3 & Mục 3.1 (F01) |
| **F02** | Quản lý người dùng | Tài khoản | **Bắt buộc** | Chưa bắt đầu | Tuần 3 | Mục 3.1 (F02) |
| **F03** | Quản lý khách hàng | Khách hàng | **Bắt buộc** | Chưa bắt đầu | Tuần 3 | Mục 3.2 (F03) |
| **F04** | Quản lý thiết bị | Thiết bị | **Bắt buộc** | Chưa bắt đầu | Tuần 5 | Mục 3.2 (F04) |
| **F05** | Tiếp nhận thiết bị sửa chữa | Tiếp nhận | **Bắt buộc** | Chưa bắt đầu | Tuần 6 | Mục 3.3 (F05) |
| **F06** | Quản lý bằng chứng tiếp nhận | Tiếp nhận | **Bắt buộc** | Chưa bắt đầu | Tuần 8 | Mục 3.3 (F06) |
| **F07** | Quản lý phiếu sửa chữa | Sửa chữa | **Bắt buộc** | Chưa bắt đầu | Kế hoạch chung | Mục 3.4 (F07) |
| **F08** | Quản lý quy trình sửa chữa | Workflow | **Nên có** | Chưa bắt đầu | Kế hoạch chung | Mục 2.4 & Mục 3.4 (F08) |
| **F09** | Phân công kỹ thuật viên | Nhân sự | **Nên có** | Chưa bắt đầu | Kế hoạch chung | Mục 3.4 (F09) |
| **F10** | Quản lý báo giá sửa chữa | Báo giá | **Nên có** | Chưa bắt đầu | Kế hoạch chung | Mục 3.5 (F10) |
| **F11** | Quản lý linh kiện thay thế | Kho linh kiện | **Bắt buộc** | Chưa bắt đầu | Tuần 2 | Mục 3.5 (F11) |
| **F12** | Quản lý bảo hành | Bảo hành | **Nên có** | Chưa bắt đầu | Tuần 9 | Mục 3.6 (F12) |
| **F13** | Kiểm tra hiệu lực bảo hành | Bảo hành | **Bắt buộc** | Chưa bắt đầu | Tuần 3 | Mục 3.6 (F13) |
| **F14** | SLA & Quá hạn xử lý | Monitoring | **Bắt buộc** | Chưa bắt đầu | Tuần 4 | Mục 3.7 (F14) |
| **F15** | Cảnh báo phiếu tồn đọng | Monitoring | **Bắt buộc** | Chưa bắt đầu | Tuần 5 | Mục 3.7 (F15) |
| **F16** | Notification Center | Thông báo | **Bắt buộc** | Chưa bắt đầu | Tuần 6 | Mục 3.7 (F16) |
| **F17** | Tra cứu trạng thái cho khách hàng | Customer Portal | **Bắt buộc** | Chưa bắt đầu | Tuần 6 | Mục 3.8 (F17) |
| **F18** | Đánh giá dịch vụ & phản hồi | CSKH | **Nên có** | Chưa bắt đầu | Tuần 7 | Mục 3.8 (F18) |
| **F19** | Dashboard & Báo cáo vận hành | Báo cáo | **Nên có** | Chưa bắt đầu | Tuần 8 | Mục 3.8 (F19) |
| **F20** | Device Journey & Dispute Prevention | Theo dõi thiết bị | **Nên có** | Chưa bắt đầu | Tuần 8 | Mục 3.8 (F20) |

**6.2. Lộ trình triển khai 10 tuần và Quản trị rủi ro kỹ thuật**

Dự án được triển khai trong khung thời gian 10 tuần (từ 07/12/2026 đến 14/02/2027, quỹ thời gian cam kết 10 giờ/tuần) với chiến lược ưu tiên hoàn thành nhóm tính năng Bắt buộc trước giai đoạn thi cuối kỳ (Tuần 5–6):

| Giai đoạn | Thời gian | Mục tiêu bàn giao & Tính năng trọng tâm |
| :---- | :---- | :---- |
| **Giai đoạn 1(Tuần 1 – Tuần 2\)** | 07/12/2026 – 20/12/2026 | Chốt phạm vi & SRS, dựng khung Spring Boot \+ React \+ Docker, thiết kế CSDL (ERD), hoàn thiện Đăng nhập & Phân quyền JWT (F01) và Kho linh kiện (F11). |
| **Giai đoạn 2(Tuần 3 – Tuần 4\)** | 21/12/2026 – 03/01/2027 | Phát triển Quản lý người dùng (F02), Quản lý khách hàng (F03), Kiểm tra hiệu lực bảo hành (F13), Giám sát SLA & Quá hạn (F14) và kiểm thử bản chạy thử v0.1. |
| **Giai đoạn 3(Tuần 5 – Tuần 6\)** | 04/01/2027 – 17/01/2027 | Hoàn thiện Quản lý thiết bị (F04), Tiếp nhận thiết bị (F05), Cảnh báo tồn đọng (F15), Notification Center (F16) và Cổng tra cứu khách hàng (F17). |
| **Giai đoạn 4(Tuần 7 – Tuần 8\)** | 18/01/2027 – 31/01/2027 | Triển khai Quản lý sửa chữa, Workflow, Phân công & Báo giá (F07–F10), Quản lý bằng chứng ảnh (F06), Đánh giá dịch vụ (F18), Dashboard KPI (F19) và Device Journey (F20). |
| **Giai đoạn 5(Tuần 9 – Tuần 10\)** | 01/02/2027 – 14/02/2027 | Hoàn thiện Quản lý bảo hành mở rộng (F12), kiểm thử tích hợp toàn luồng (End-to-End Testing), tối ưu hiệu năng, viết tài liệu hướng dẫn và đóng gói bản hoàn chỉnh v1.0. |

| Mã rủi ro | Mô tả rủi ro dự án | Mức độ | Phương án phòng ngừa & giảm thiểu |
| :---- | :---- | :---- | :---- |
| **R01** | Lịch thi cuối kỳ làm giảm thời gian triển khai trong tuần 5–6 | Trung bình | Dồn toàn bộ các tính năng Bắt buộc cốt lõi lên trước tuần 5; điều chỉnh định mức giờ tuần thi xuống 4 giờ/tuần để giữ nhịp tiến độ. |
| **R02** | Chưa quen cấu hình JWT / Spring Security phân quyền phức tạp | Cao | Dành 3 giờ nghiên cứu và dựng mẫu xác thực JWT ngay trong tuần 1–2 trước khi phát triển các module nghiệp vụ. |
| **R03** | Phạm vi chức năng phình to (Scope Creep) trong quá trình code | Trung bình | Kiểm soát chặt chẽ phạm vi theo 20 tính năng F01–F20 trong tài liệu SRS này; mọi ý tưởng mở rộng mới đưa vào danh mục Để sau. |

[image1]: <data:image/png;base64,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>

[image2]: <data:image/png;base64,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>