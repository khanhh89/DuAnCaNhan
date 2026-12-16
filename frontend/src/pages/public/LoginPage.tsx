import { FormEvent, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [logoutMessage] = useState(() => {
    const savedMessage = sessionStorage.getItem("repairhub.logoutMessage");
    sessionStorage.removeItem("repairhub.logoutMessage");
    return savedMessage ?? (location.state as { logoutMessage?: string } | null)?.logoutMessage;
  });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    try {
      await login(String(form.get("email")), String(form.get("password")));
      navigate("/staff");
    } catch {
      setError("Không thể đăng nhập. Vui lòng kiểm tra email, mật khẩu và kết nối API.");
    } finally {
      setLoading(false);
    }
  }

  return <main className="login-page"><section className="login-card"><span className="brand-mark login-mark">R</span><span className="eyebrow">REPAIRHUB ENTERPRISE</span><h1>Chào mừng trở lại</h1><p className="muted">Đăng nhập để tiếp tục công việc của bạn.</p>
    {logoutMessage && <div className="inline-notice" role="status">{logoutMessage}</div>}
    <form onSubmit={submit} className="form-stack"><label>Email công việc<input name="email" type="email" placeholder="ten@repairhub.vn" required autoComplete="username" /></label><label>Mật khẩu<input name="password" type="password" placeholder="Nhập mật khẩu" required autoComplete="current-password" /></label>
      {error && <div className="form-error" role="alert">{error}</div>}<button className="button button-primary button-wide" disabled={loading}>{loading ? "Đang xác thực..." : "Đăng nhập"}</button></form>
    <div className="login-footer"><Link to="/">← Quay lại trang chủ</Link><span>Phiên đăng nhập được bảo vệ</span></div>
  </section></main>;
}
