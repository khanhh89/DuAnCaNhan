# AGENTS.md — Quy tắc phát triển RepairHub Enterprise

Tài liệu này quy định các nguyên tắc chung cho lập trình viên và AI coding agent khi làm việc trên repository **RepairHub Enterprise**.

## 1. Cấu trúc dự án
- `frontend/`: React + TypeScript + Vite + Tailwind CSS.
- `backend/`: Java Spring Boot + Maven (`pom.xml`).
- `ai-service/`: Python FastAPI (`main.py`, `ocr_service.py`).
- `infra/`: Cấu hình hạ tầng và triển khai.

## 2. Quy tắc Git & Vệ sinh mã nguồn
- **Tuyệt đối không commit** các file nhạy cảm hoặc sinh ra tự động: `.env`, `.env.*` (trừ `.env.example`), `node_modules/`, `dist/`, `target/`, `.venv/`, `__pycache__/`, `*.pyc`, `*.log`, `.idea/`, `.vscode/`.
- Không lưu file nháp, ảnh chụp màn hình tạm, hoặc dữ liệu test rác trong thư mục source.
- Luôn kiểm tra `git status` trước khi commit để đảm bảo chỉ có mã nguồn và cấu hình cần thiết.

## 3. Quy tắc viết code

### Chung
- **Không lặp logic (DRY)**: Tách helper/component dùng chung thay vì sao chép giữa nhiều file.
- **Hàm ngắn gọn, rõ trách nhiệm**: Ưu tiên early return, tránh lồng ghép `if/else` quá sâu.
- **Xử lý lỗi tường minh**: Không nuốt lỗi âm thầm; trả về thông báo rõ ràng cho người dùng hoặc log có ngữ cảnh.
- **Bảo mật**: Không hardcode API key, mật khẩu, token trong mã nguồn; luôn đọc từ biến môi trường.

### Frontend (`frontend/`)
- Sử dụng TypeScript chặt chẽ, tránh `any` không cần thiết.
- Giao diện người dùng sử dụng tiếng Việt nhất quán; tên file, component, biến, type dùng tiếng Anh.
- Tái sử dụng hệ thống CSS và component hiện có (`src/styles.css`, `src/enterprise.css`, `src/components/*`).
- Mọi lời gọi API phải đi qua `src/api/client.ts`, không hardcode URL backend.

### Backend (`backend/`)
- Tuân thủ kiến trúc phân tầng: `Controller` → `Service` → `Repository`.
- Validate dữ liệu đầu vào tại boundary (DTO / Controller) và kiểm tra quyền (RBAC / branch scope) đầy đủ.
- Không sửa trực tiếp các file migration đã chạy; tạo migration mới khi thay đổi schema.

### AI Service (`ai-service/`)
- Tách biệt endpoint (`main.py`) và logic xử lý (`ocr_service.py`).
- Khai báo đầy đủ dependency trong `requirements.txt`.

## 4. Kiểm tra trước khi hoàn thành
- **Frontend**: Chạy `npm run build` trong `frontend/` để đảm bảo không lỗi TypeScript và Vite build thành công.
- **Backend**: Chạy `mvn test` (hoặc `mvn compile`) trong `backend/` khi có thay đổi Java.
- Chỉ báo cáo hoàn thành sau khi đã chạy kiểm tra thực tế và xác nhận không có lỗi.
