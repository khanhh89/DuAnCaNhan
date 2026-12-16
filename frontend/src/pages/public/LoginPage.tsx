import { FormEvent, useEffect, useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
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

  // Nếu đã có phiên đăng nhập thì chuyển thẳng vào đúng trang của vai trò đó
  if (user) {
    return <Navigate to={defaultRouteForRole(user.role)} replace />;
  }

  function validate(email: string, password: string): boolean {
    if (!email) {
      toast.warning("Thiếu thông tin", "Email công việc không được để trống.");
      return false;
    }

    if (!EMAIL_REGEX.test(email)) {
      toast.warning("Email không hợp lệ", "Vui lòng nhập đúng định dạng email (ví dụ: ten@repairhub.vn).");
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
    <main className="login-page">
      <section className="login-card">
        <span className="brand-mark login-mark">R</span>
        <span className="eyebrow">REPAIRHUB ENTERPRISE</span>
        <h1>Chào mừng trở lại</h1>
        <p className="muted">Đăng nhập để tiếp tục công việc của bạn.</p>

        <form onSubmit={submit} className="form-stack" noValidate>
          <label>
            Email công việc
            <input
              name="email"
              type="email"
              placeholder="ten@repairhub.vn"
              autoComplete="username"
            />
          </label>

          <label>
            Mật khẩu
            <input
              name="password"
              type="password"
              placeholder="Nhập mật khẩu"
              autoComplete="current-password"
            />
          </label>

          <button className="button button-primary button-wide" disabled={loading}>
            {loading ? "Đang xác thực..." : "Đăng nhập"}
          </button>
        </form>

        <div className="login-footer">
          <Link to="/">← Quay lại trang chủ</Link>
          <span>Phiên đăng nhập được bảo vệ</span>
        </div>
      </section>
    </main>
  );
}