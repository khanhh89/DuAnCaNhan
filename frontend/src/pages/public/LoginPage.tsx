import { FormEvent, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Phone,
  ShieldCheck,
  User,
  Wrench,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { loginCustomerAccount, registerCustomerAccount } from "../../api/portal";
import SocialLoginButtons from "../../components/SocialLoginButtons";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) || "/api";

const INTERNAL_ROLES = [
  {
    role: "Quản trị viên (Admin)",
    desc: "Cấu hình chi nhánh, phân quyền nhân sự, giám sát SLA và báo cáo doanh thu.",
  },
  {
    role: "Lễ tân & Điều phối",
    desc: "Tiếp nhận thiết bị, chụp ảnh ngoại quan, xuất mã QR Hộ chiếu và hẹn trả máy.",
  },
  {
    role: "Kỹ thuật viên (KTV)",
    desc: "Chẩn đoán lỗi, lập báo giá linh kiện trực tuyến và cập nhật tiến độ QC.",
  },
  {
    role: "Thủ kho linh kiện",
    desc: "Quản lý tồn kho theo SKU, xuất linh kiện theo phiếu sửa và kiểm soát bảo hành.",
  },
];

export default function LoginPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const auth = useAuth() as Record<string, unknown>;

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [custName, setCustName] = useState("");
  const [custPhone, setCustPhone] = useState("");
  const [custEmail, setCustEmail] = useState("");
  const [custPassword, setCustPassword] = useState("");

  if (auth?.user) {
    return <Navigate to="/staff" replace />;
  }

  async function handleRegisterSubmit(e: FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const account = await registerCustomerAccount({
        fullName: custName.trim(),
        phone: custPhone.trim(),
        email: custEmail.trim() || undefined,
        password: custPassword,
      });
      localStorage.setItem("repairhub.customerAccount", JSON.stringify(account));
      toast.success("Đăng ký thành công!", `Xin chào ${account.fullName}.`);
      navigate("/tra-cuu", { replace: true });
    } catch (err) {
      toast.error(
        "Đăng ký thất bại",
        err instanceof Error ? err.message : "Vui lòng kiểm tra lại thông tin.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setUsernameError(null);
    setPasswordError(null);

    const cleanUser = username.trim();
    let hasError = false;
    if (!cleanUser) {
      setUsernameError("Vui lòng nhập tên đăng nhập hoặc email công việc.");
      hasError = true;
    }
    if (!password) {
      setPasswordError("Vui lòng nhập mật khẩu đăng nhập.");
      hasError = true;
    }
    if (hasError) return;

    setIsSubmitting(true);
    try {
      const authLoginFn = auth?.login as
        | ((...args: unknown[]) => Promise<unknown> | unknown)
        | undefined;

      // Trường hợp AuthContext có hàm login(username, password)
      if (typeof authLoginFn === "function" && authLoginFn.length >= 2) {
        const result = await authLoginFn(cleanUser, password);
        if (result !== false) {
          toast.success("Đăng nhập thành công!", "Đang chuyển vào không gian vận hành...");
          navigate("/staff", { replace: true });
          return;
        }
      }

      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          username: cleanUser,
          email: cleanUser,
          password,
        }),
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        try {
          const customerAcc = await loginCustomerAccount({
            identifier: cleanUser,
            password,
          });
          localStorage.setItem("repairhub.customerAccount", JSON.stringify(customerAcc));
          toast.success("Đăng nhập thành công!", `Xin chào ${customerAcc.fullName}.`);
          navigate("/tra-cuu", { replace: true });
          return;
        } catch {
          const message =
            payload?.message ||
            (response.status === 401 || response.status === 403
              ? "Tài khoản hoặc mật khẩu không chính xác."
              : "Đăng nhập thất bại. Vui lòng kiểm tra lại kết nối máy chủ.");
          toast.error("Đăng nhập thất bại", message);
          return;
        }
      }

      const data = payload?.data ?? payload;
      const token = data?.accessToken || data?.token || data?.jwt;
      const userProfile = data?.user ?? {
        username: cleanUser,
        fullName: data?.fullName || cleanUser,
        role: data?.role || "ADMIN",
      };

      if (token) {
        const storage = rememberMe ? localStorage : sessionStorage;
        storage.setItem("accessToken", String(token));
        storage.setItem("token", String(token));
        storage.setItem("currentUser", JSON.stringify(userProfile));
      }

      if (typeof authLoginFn === "function" && authLoginFn.length < 2) {
        await authLoginFn(data);
      } else if (typeof auth?.setUser === "function") {
        (auth.setUser as (u: unknown) => void)(userProfile);
      }

      toast.success("Đăng nhập thành công!", "Đang chuyển vào không gian vận hành...");
      navigate("/staff", { replace: true });
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : "Không thể kết nối đến máy chủ xác thực. Vui lòng thử lại sau.";
      toast.error("Đăng nhập thất bại", message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans flex flex-col selection:bg-[#146c60] selection:text-white">
      {/* ==================== TOP HEADER ==================== */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-[74px] flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 shrink-0 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#146c60] to-[#0d9488] text-white flex items-center justify-center shadow-md shadow-teal-800/25">
              <Wrench size={20} />
            </div>
            <div>
              <div className="text-[15px] font-extrabold tracking-tight text-slate-900 leading-none">
                REPAIRHUB <span className="text-[#146c60]">ENTERPRISE</span>
              </div>
              <div className="text-[11px] font-medium text-slate-500 mt-1">
                Cổng Vận hành &amp; Điều phối Nội bộ
              </div>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:border-[#146c60] text-slate-700 hover:text-[#146c60] text-xs sm:text-[13px] font-bold transition-colors whitespace-nowrap"
            >
              <ArrowLeft size={14} />
              Về Trang chủ
            </Link>
            <a
              href="tel:19006868"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-orange-300 text-[13px] font-extrabold text-[#c84b11] hover:bg-orange-50 transition-colors whitespace-nowrap"
            >
              <Phone size={14} />
              IT Helpdesk: 1900 6868
            </a>
          </div>
        </div>
      </header>

      {/* ==================== MAIN CONTENT ==================== */}
      <main className="flex-1 flex items-center py-10 sm:py-14 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* LEFT COLUMN: SYSTEM & ROLE OVERVIEW (6 cols) */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-teal-300 text-[#146c60] text-xs font-bold">
                  <ShieldCheck size={14} className="text-[#c84b11]" />
                  <span>Hệ thống phân quyền RBAC &amp; Giám sát SLA</span>
                </div>

                <h1 className="text-2xl sm:text-[34px] font-extrabold text-slate-900 leading-[1.18] tracking-tight">
                  Không gian làm việc
                  <span className="block mt-1 bg-gradient-to-r from-[#146c60] via-[#0d9488] to-[#c84b11] bg-clip-text text-transparent">
                    Trung tâm Sửa chữa &amp; Bảo hành
                  </span>
                </h1>

                <p className="text-sm text-slate-600 leading-relaxed max-w-lg">
                  Đăng nhập bằng tài khoản nội bộ được cấp để quản lý phiếu tiếp nhận, điều phối kỹ
                  thuật viên, xuất kho linh kiện và theo dõi cam kết thời gian xử lý (SLA).
                </p>
              </div>

              {/* Role Matrix Card */}
              <div className="bg-white border-[1.5px] border-slate-300 rounded-2xl p-5 space-y-3.5 shadow-2xs">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-slate-800 flex items-center gap-2">
                    <Building2 size={15} className="text-[#146c60]" />
                    Phân hệ nghiệp vụ tích hợp
                  </span>
                  <span className="text-[11px] font-bold text-[#146c60]">Toàn chuỗi chi nhánh</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {INTERNAL_ROLES.map((item) => (
                    <div
                      key={item.role}
                      className="p-3 rounded-xl bg-white border border-slate-200 hover:border-teal-300 transition-colors"
                    >
                      <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900">
                        <CheckCircle2 size={14} className="text-[#146c60] shrink-0" />
                        <span>{item.role}</span>
                      </div>
                      <p className="text-[11.5px] text-slate-600 mt-1 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* RIGHT COLUMN: LOGIN CARD (6 cols) */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: 0.05 }}
              className="lg:col-span-6"
            >
              <div className="bg-white border-[1.5px] border-slate-300 rounded-2xl p-6 sm:p-8 shadow-sm max-w-md mx-auto lg:ml-auto lg:mr-0 relative overflow-hidden">
                {/* Top brand accent bar */}
                <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#146c60] via-[#0d9488] to-[#c84b11]" />

                <div className="mb-6">
                  <div className="w-11 h-11 rounded-xl bg-teal-50 border border-teal-200 text-[#146c60] flex items-center justify-center mb-3.5">
                    <KeyRound size={20} />
                  </div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                    {isRegisterMode ? "Đăng ký tài khoản" : "Đăng nhập RepairHub"}
                  </h2>
                  <p className="text-xs sm:text-[13px] text-slate-500 mt-1">
                    {isRegisterMode
                      ? "Tạo tài khoản khách hàng để đặt lịch và theo dõi tiến độ sửa chữa."
                      : "Đăng nhập chung cho Khách hàng, Kỹ thuật viên, Lễ tân & Quản trị viên."}
                  </p>
                </div>

                {isRegisterMode ? (
                  <form onSubmit={(e) => void handleRegisterSubmit(e)} className="space-y-3.5 text-xs">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Họ và tên *</label>
                      <input
                        required
                        value={custName}
                        onChange={(e) => setCustName(e.target.value)}
                        placeholder="Nguyễn Văn An"
                        className="w-full h-10 px-3 rounded-xl border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Số điện thoại *</label>
                      <input
                        required
                        value={custPhone}
                        onChange={(e) => setCustPhone(e.target.value)}
                        placeholder="0912345678"
                        className="w-full h-10 px-3 rounded-xl border border-slate-300 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Email (tùy chọn)</label>
                      <input
                        type="email"
                        value={custEmail}
                        onChange={(e) => setCustEmail(e.target.value)}
                        placeholder="an.nv@gmail.com"
                        className="w-full h-10 px-3 rounded-xl border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Mật khẩu *</label>
                      <input
                        required
                        type="password"
                        value={custPassword}
                        onChange={(e) => setCustPassword(e.target.value)}
                        placeholder="Nhập mật khẩu..."
                        className="w-full h-10 px-3 rounded-xl border border-slate-300"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full h-11 rounded-xl bg-[#146c60] hover:bg-[#0f544b] text-white font-bold text-sm cursor-pointer disabled:opacity-50"
                    >
                      {isSubmitting ? "Đang xử lý..." : "Đăng ký tài khoản"}
                    </button>
                    <div className="text-center pt-1">
                      <button
                        type="button"
                        onClick={() => setIsRegisterMode(false)}
                        className="font-bold text-[#146c60] hover:underline cursor-pointer"
                      >
                        Đã có tài khoản? Đăng nhập ngay
                      </button>
                    </div>
                    <SocialLoginButtons
                      disabled={isSubmitting}
                      onError={(msg) => toast.error("Đăng nhập thất bại", msg)}
                    />
                  </form>
                ) : (
                <form onSubmit={handleLogin} noValidate className="space-y-4">
                  {/* Username / Email */}
                  <div>
                    <label
                      htmlFor="login-username"
                      className="block text-xs font-bold text-slate-700 mb-1.5"
                    >
                      Tên đăng nhập hoặc Email
                    </label>
                    <div className="relative">
                      <User
                        size={16}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        id="login-username"
                        type="text"
                        autoComplete="username"
                        value={username}
                        onChange={(e) => {
                          setUsername(e.target.value);
                          if (usernameError) setUsernameError(null);
                        }}
                        placeholder="Ví dụ: admin hoặc nam.ktv@repairhub.vn"
                        className={`w-full h-11 pl-10 pr-3.5 rounded-xl border bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:ring-3 outline-none transition-all ${
                          usernameError
                            ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/15"
                            : "border-slate-300 focus:border-[#146c60] focus:ring-[#146c60]/15"
                        }`}
                      />
                    </div>
                    {usernameError && (
                      <p className="mt-1.5 text-[11.5px] font-semibold text-rose-600">{usernameError}</p>
                    )}
                  </div>

                  {/* Password */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="login-password"
                        className="block text-xs font-bold text-slate-700"
                      >
                        Mật khẩu
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          toast.info(
                            "Khôi phục mật khẩu nội bộ",
                            "Vui lòng liên hệ Quản trị viên chi nhánh hoặc gọi IT Helpdesk 1900 6868 để cấp lại mật khẩu.",
                          )
                        }
                        className="text-[11.5px] font-bold text-[#146c60] hover:text-[#c84b11] transition-colors cursor-pointer"
                      >
                        Quên mật khẩu?
                      </button>
                    </div>

                    <div className="relative">
                      <Lock
                        size={16}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        id="login-password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (passwordError) setPasswordError(null);
                        }}
                        placeholder="Nhập mật khẩu..."
                        className={`w-full h-11 pl-10 pr-11 rounded-xl border bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:ring-3 outline-none transition-all ${
                          passwordError
                            ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/15"
                            : "border-slate-300 focus:border-[#146c60] focus:ring-[#146c60]/15"
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    {passwordError && (
                      <p className="mt-1.5 text-[11.5px] font-semibold text-rose-600">{passwordError}</p>
                    )}
                  </div>

                  {/* Remember Me */}
                  <div className="flex items-center justify-between pt-0.5">
                    <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="w-4 h-4 rounded border-slate-300 accent-[#146c60]"
                      />
                      <span>Ghi nhớ phiên đăng nhập trên thiết bị này</span>
                    </label>
                  </div>

                  {/* Submit Button */}
                  <motion.button
                    whileTap={{ scale: 0.985 }}
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full h-11 mt-2 rounded-xl bg-gradient-to-r from-[#146c60] to-[#0d9488] hover:from-[#115e54] hover:to-[#0f766e] disabled:opacity-60 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-md shadow-teal-800/20 transition-all cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={17} className="animate-spin" />
                        Đang xác thực tài khoản...
                      </>
                    ) : (
                      <>
                        Đăng nhập hệ thống
                        <ArrowRight size={16} />
                      </>
                    )}
                  </motion.button>

                  <div className="text-center text-xs pt-1">
                    <button
                      type="button"
                      onClick={() => setIsRegisterMode(true)}
                      className="font-bold text-[#146c60] hover:underline cursor-pointer"
                    >
                      Chưa có tài khoản khách hàng? Đăng ký ngay
                    </button>
                  </div>

                  <SocialLoginButtons
                    disabled={isSubmitting}
                    onError={(msg) => toast.error("Đăng nhập thất bại", msg)}
                  />
                </form>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
}