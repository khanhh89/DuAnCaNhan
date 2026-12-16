import { FormEvent, useEffect, useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Search,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { useAuth, type User } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function defaultRouteForRole(role: User["role"]): string {
  switch (role) {
    case "ADMIN":
      return "/staff/phan-quyen";
    case "MANAGER":
      return "/staff";
    case "RECEPTIONIST":
      return "/staff/tiep-nhan";
    case "TECHNICIAN":
      return "/staff/workflow";
  }
}

export default function LoginPage() {
  const { user, login } = useAuth();
  const toast = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [logoutMessage] = useState(() => {
    const savedMessage = sessionStorage.getItem("repairhub.logoutMessage");
    sessionStorage.removeItem("repairhub.logoutMessage");
    return savedMessage ?? (location.state as { logoutMessage?: string } | null)?.logoutMessage;
  });

  const notifiedLogoutRef = useRef(false);
  useEffect(() => {
    if (logoutMessage && !notifiedLogoutRef.current) {
      notifiedLogoutRef.current = true;
      toast.info("Thông báo phiên làm việc", logoutMessage);
    }
  }, [logoutMessage, toast]);

  if (user) {
    return <Navigate to={defaultRouteForRole(user.role)} replace />;
  }

  function validate(email: string, password: string): boolean {
    if (!email) {
      toast.warning("Thiếu thông tin", "Email công việc không được để trống.");
      return false;
    }

    if (!EMAIL_REGEX.test(email)) {
      toast.warning(
        "Email không hợp lệ",
        "Vui lòng nhập đúng định dạng email (ví dụ: ten@repairhub.vn).",
      );
      return false;
    }

    if (!password) {
      toast.warning("Thiếu thông tin", "Mật khẩu không được để trống.");
      return false;
    }

    if (password.length < 6) {
      toast.warning("Mật khẩu quá ngắn", "Mật khẩu phải có tối thiểu 6 ký tự.");
      return false;
    }

    return true;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");

    if (!validate(email, password)) {
      return;
    }

    setLoading(true);
    try {
      const profile = await login(email, password);
      toast.success("Đăng nhập thành công", `Xin chào ${profile.fullName}!`);
      navigate(defaultRouteForRole(profile.role), { replace: true });
    } catch (cause) {
      const serverMessage =
        cause instanceof Error && cause.message
          ? cause.message
          : "Không thể đăng nhập. Vui lòng kiểm tra email, mật khẩu và kết nối API.";

      if (serverMessage.toLowerCase().includes("khóa")) {
        toast.warning("Tài khoản bị hạn chế truy cập", serverMessage);
      } else {
        toast.error("Đăng nhập thất bại", serverMessage);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="sd-login-page">
      <div className="sd-login-shell">
        {/* CỘT TRÁI: THÔNG TIN HỆ THỐNG (NAVY DARK) */}
        <aside className="sd-login-aside">
          <div>
            <Link to="/" className="sd-login-brand">
              <span className="sd-brand-icon">
                <Wrench size={18} />
              </span>
              <span className="sd-login-brand-name">ServiceDesk</span>
            </Link>

            <div className="sd-login-badge">
              <ShieldCheck size={14} />
              <span>HỆ THỐNG VẬN HÀNH NỘI BỘ</span>
            </div>

            <h2>Không gian làm việc tập trung cho đội ngũ kỹ thuật</h2>
            <p className="sd-login-aside-desc">
              Điều phối tiếp nhận, chẩn đoán sửa chữa, xuất kho linh kiện và giám sát cam kết SLA
              theo thời gian thực.
            </p>

            <ul className="sd-login-perks">
              <li>
                <CheckCircle2 size={16} />
                <span>Phân quyền chặt chẽ theo 4 vai trò vận hành</span>
              </li>
              <li>
                <Clock size={16} />
                <span>Cảnh báo tự động khi phiếu sắp chạm ngưỡng SLA</span>
              </li>
              <li>
                <ShieldCheck size={16} />
                <span>Bảo mật phiên đăng nhập bằng JWT &amp; HttpOnly Cookie</span>
              </li>
            </ul>
          </div>

          <div className="sd-login-aside-footer">
            <span>Khách hàng cần kiểm tra tiến độ thiết bị?</span>
            <Link to="/tra-cuu" className="sd-login-portal-link">
              <Search size={14} />
              Mở cổng tra cứu phiếu
            </Link>
          </div>
        </aside>

        {/* CỘT PHẢI: FORM ĐĂNG NHẬP */}
        <section className="sd-login-form-panel" aria-labelledby="login-heading">
          <div className="sd-login-top-nav">
            <Link to="/" className="sd-login-back">
              <ArrowLeft size={15} />
              Quay lại trang chủ
            </Link>
          </div>

          <div className="sd-login-form-wrap">
            <span className="sd-eyebrow">CỔNG NHÂN VIÊN</span>
            <h1 id="login-heading">Đăng nhập hệ thống</h1>
            <p className="sd-login-sub">
              Nhập email công việc và mật khẩu được cấp để truy cập bàn làm việc.
            </p>

            <form onSubmit={(e) => void submit(e)} className="sd-login-form" noValidate>
              <div className="sd-field">
                <label htmlFor="login-email">Email công việc</label>
                <div className="sd-input-box">
                  <Mail size={16} className="sd-input-icon" />
                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    placeholder="nhanvien@repairhub.vn"
                    autoComplete="username"
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="sd-field">
                <div className="sd-field-label-row">
                  <label htmlFor="login-password">Mật khẩu</label>
                  <span className="sd-field-hint">Tối thiểu 6 ký tự</span>
                </div>
                <div className="sd-input-box">
                  <Lock size={16} className="sd-input-icon" />
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    disabled={loading}
                  />
                  <button
                    type="button"
                    className="sd-eye-btn"
                    aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                    onClick={() => setShowPassword((prev) => !prev)}
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="sd-btn sd-btn-primary sd-btn-lg sd-login-submit"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 size={17} className="sd-spin" />
                    Đang xác thực...
                  </>
                ) : (
                  <>
                    Đăng nhập hệ thống
                    <ArrowRight size={17} />
                  </>
                )}
              </button>
            </form>

            <div className="sd-login-security-note">
              <Lock size={13} />
              <span>
                Tài khoản sẽ tự động tạm khóa 15 phút nếu nhập sai mật khẩu quá 5 lần liên tiếp.
              </span>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}