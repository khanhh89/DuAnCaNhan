import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { exchangeOAuthCode } from "../../api/auth";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

export default function OAuthCallbackPage() {
  const { provider = "" } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const auth = useAuth() as Record<string, unknown>;
  const toast = useToast();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const code = searchParams.get("code") || hashParams.get("code") || undefined;
    const idToken = searchParams.get("id_token") || hashParams.get("id_token") || undefined;
    const errParam = searchParams.get("error") || hashParams.get("error");

    if (errParam) {
      setError(`Đăng nhập bị từ chối: ${errParam}`);
      return;
    }
    if (!code && !idToken) {
      setError("Không nhận được mã xác thực từ nhà cung cấp.");
      return;
    }

    const redirectUri = `${window.location.origin}/auth/callback/${provider.toLowerCase()}`;
    exchangeOAuthCode(provider, { code, redirectUri, idToken })
      .then((data) => {
        localStorage.setItem("accessToken", data.accessToken);
        localStorage.setItem("token", data.accessToken);
        localStorage.setItem("repairhub.accessToken", data.accessToken);
        if (data.refreshToken) {
          localStorage.setItem("repairhub.refreshToken", data.refreshToken);
        }
        localStorage.setItem("repairhub.user", JSON.stringify(data.user));
        localStorage.setItem("currentUser", JSON.stringify(data.user));
        if (typeof auth?.setUser === "function") {
          (auth.setUser as (u: unknown) => void)(data.user);
        }
        toast.success("Đăng nhập thành công!", `Xin chào ${data.user.fullName}`);
        navigate("/staff", { replace: true });
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Xác thực OAuth thất bại.");
      });
  }, [provider, searchParams, navigate, auth, toast]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-sm w-full text-center space-y-3 shadow-sm">
        {error ? (
          <>
            <p className="text-sm font-bold text-rose-600">{error}</p>
            <button
              type="button"
              onClick={() => navigate("/login", { replace: true })}
              className="h-9 px-4 rounded-xl bg-[#146c60] text-white text-xs font-bold cursor-pointer"
            >
              Quay lại đăng nhập
            </button>
          </>
        ) : (
          <>
            <Loader2 size={24} className="animate-spin text-[#146c60] mx-auto" />
            <p className="text-xs font-bold text-slate-700">
              Đang xác thực tài khoản {provider.toUpperCase()}...
            </p>
          </>
        )}
      </div>
    </div>
  );
}
