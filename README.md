# RepairHub Enterprise

RepairHub Enterprise is a monorepo starter for a multi-branch device repair and warranty service platform. It is designed around the requirements in [SRS_ServiceDesk_v1.0.docx.md](./SRS_ServiceDesk_v1.0.docx.md) and covers the F01-F20 workflow plus branch transfers, VietQR callbacks, device passports, OCR, and observability.

## Components

- `backend/`: Java 21, Spring Boot, PostgreSQL, Redis, Flyway, JWT/RBAC, STOMP, MinIO, Prometheus metrics.
- `ai-service/`: Python 3.11, FastAPI OCR endpoint for device serial/IMEI extraction.
- `frontend/`: React, TypeScript, Vite, Tailwind, customer portal and staff workflows.
- `infra/`: Docker Compose dependencies, Prometheus configuration, and k6 smoke scenario.

## Local startup

1. Copy `.env.example` to `.env` and replace the development credentials.
2. Start local dependencies:

   ```powershell
   docker compose up -d
   ```

3. Start the backend from `backend/`:

   ```powershell
   .\mvnw.cmd spring-boot:run
   ```

   The API defaults to `http://localhost:8080`; health and metrics are exposed at `/actuator/health` and `/actuator/prometheus`.

4. Start the AI API from `ai-service/`:

   ```powershell
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```

5. Start the web app from `frontend/`:

   ```powershell
   npm install
   npm run dev
   ```

MinIO console: `http://localhost:9001`; Prometheus: `http://localhost:9090`; Grafana: `http://localhost:3000`. Development-only demo accounts and sample records are seeded by the backend on first startup; change all seeded credentials before deploying anywhere outside a local environment.

## Security and deployment notes

- Never use the example passwords or JWT secret in a shared or production environment. Provide secrets through a vault/CI secret store.
- Public ticket lookup and payment callbacks must be exposed behind TLS, a rate limiter, and provider signature verification.
- Configure real bank account and VietQR provider details before enabling payment collection.
- Persistent data is stored in named Docker volumes. Back up PostgreSQL and MinIO independently.

## Deployment (Vercel + Supabase)

This repository deploys the Vite frontend to Vercel. Supabase provides PostgreSQL; it does not host the current Spring Boot or Python services. Deploy those services to a Java/Python-capable host and configure their runtime environment there.

1. Create a Supabase project and use its **Session pooler** connection details for the backend. Set `DATABASE_URL` to a JDBC URL such as `jdbc:postgresql://<pooler-host>:5432/postgres?sslmode=require`, `DATABASE_USERNAME` to `postgres.<project-ref>`, and `DATABASE_PASSWORD` to the database password. Flyway applies the existing `backend/src/main/resources/db/migration` migrations when the backend starts. Do not expose the database password or Supabase service-role key to the frontend.
2. Deploy the backend and AI service separately. Configure the backend's Redis and MinIO dependencies, production `JWT_SECRET`, and `CORS_ALLOWED_ORIGINS` (include the Vercel production domain). Set `VITE_API_BASE_URL` in the Vercel project's production environment to the backend URL ending in `/api/v1`.
3. In Vercel, create a project linked to this repository with **Root Directory** set to `frontend`. Add GitHub Actions repository secrets named `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`, and `VERCEL_TOKEN`. The `ci-cd.yml` workflow deploys to production on pushes to `main`, after all three CI jobs pass. Disable Vercel's automatic production deployments to avoid deploying twice.

Pull requests run the existing build and verification jobs but do not deploy production.

## Deployment backend lên Render (Blueprint)

Repo đã có sẵn `render.yaml` ở thư mục gốc và `backend/Dockerfile` (Render không còn native Java runtime nên dùng Docker).

1. Push repo lên GitHub, vào Render Dashboard → **New → Blueprint** → chọn repo. Render đọc `render.yaml` và tạo 3 tài nguyên trong vùng `singapore`: web service `repairhub-backend` (Docker, plan free), Postgres `repairhub-db` (free, PG 17), Key Value `repairhub-redis` (free, chỉ kết nối nội bộ).
2. Khi tạo Blueprint, Render hỏi giá trị các biến `sync: false` — hãy điền:
   - `BOOTSTRAP_ADMIN_PASSWORD`: mật khẩu admin khởi tạo lần đầu (tối thiểu 8 ký tự gồm chữ hoa, chữ thường và số; ví dụ dev `Admin@123` — **đổi ngay sau lần đăng nhập đầu**). Email admin mặc định là `admin@repairhub.vn` (đặt sẵn trong Blueprint, sửa được trong Dashboard).
   - `CORS_ALLOWED_ORIGINS`: domain frontend thật, ví dụ `https://repairhub-frontend.onrender.com`.
   - `MINIO_ENDPOINT` / `MINIO_ACCESS_KEY` / `MINIO_SECRET_KEY`: thông tin S3/MinIO bên ngoài. Render không có MinIO sẵn; nếu chưa có, điền endpoint giả như `https://minio.example.com` — backend vẫn khởi động, chỉ tính năng tải bằng chứng lỗi cho tới khi cấu hình đúng.
   Các secret `JWT_SECRET`, `DATA_ENCRYPTION_KEY`, `PAYMENT_WEBHOOK_SECRET` được Render tự sinh (`generateValue: true`); thông tin DB/Redis được lấy tự động từ Postgres/Key Value đã tạo.
3. Sau khi deploy xong, API ở `https://repairhub-backend.onrender.com/api/v1`, kiểm tra khỏe bằng `https://repairhub-backend.onrender.com/actuator/health`. Đăng nhập admin bằng email/số điện thoại đã đặt ở bước 2 (`BOOTSTRAP_ADMIN_*` chỉ tạo tài khoản khi DB chưa có user đó — xem `DataInitializer`).
4. Nhớ trỏ frontend về backend mới: đặt `VITE_API_BASE_URL=https://repairhub-backend.onrender.com/api/v1` cho frontend.

Cơ chế cổng/kết nối: Render cấp cổng qua env `PORT` (backend đã đọc `${PORT:${SERVER_PORT:8080}}`); `DATABASE_URL` của Render dạng `postgresql://...` được `backend/render-entrypoint.sh` tự đổi sang `jdbc:postgresql://...` lúc khởi động, đồng thời bóc `REDIS_URL` của Key Value thành `REDIS_HOST/PORT/USERNAME/PASSWORD`. Health check dùng `/actuator/health`; nếu không dùng Redis/Key Value thì đặt `REDIS_HEALTH_ENABLED=false`.

Lưu ý gói free: web service ngủ đông khi không có request (request đầu tiên sau idle sẽ lạnh), Postgres free có hạn dùng và Key Value free không persist — phù hợp chạy thử/demo, lên production hãy nâng plan và cấu hình backup.

## Load smoke test

With the backend running, use k6:

```powershell
k6 run .\infra\k6\repairhub-smoke.js
```
