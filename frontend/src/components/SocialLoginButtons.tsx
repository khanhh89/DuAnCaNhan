const GOOGLE_CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined) || "";
const FACEBOOK_APP_ID = (import.meta.env.VITE_FACEBOOK_APP_ID as string | undefined) || "";
const APPLE_CLIENT_ID = (import.meta.env.VITE_APPLE_CLIENT_ID as string | undefined) || "";

export default function SocialLoginButtons({
  disabled,
  onError,
}: {
  disabled?: boolean;
  onError: (message: string) => void;
}) {
  function redirectGoogle() {
    if (!GOOGLE_CLIENT_ID) {
      onError("Chưa cấu hình VITE_GOOGLE_CLIENT_ID");
      return;
    }
    const redirectUri = `${window.location.origin}/auth/callback/google`;
    window.location.href =
      `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(GOOGLE_CLIENT_ID)}` +
      `&redirect_uri=${encodeURIComponent(redirectUri)}` +
      `&response_type=code&scope=${encodeURIComponent("openid email profile")}&prompt=select_account`;
  }

  function redirectFacebook() {
    if (!FACEBOOK_APP_ID) {
      onError("Chưa cấu hình VITE_FACEBOOK_APP_ID");
      return;
    }
    const redirectUri = `${window.location.origin}/auth/callback/facebook`;
    window.location.href =
      `https://www.facebook.com/v19.0/dialog/oauth?client_id=${encodeURIComponent(FACEBOOK_APP_ID)}` +
      `&redirect_uri=${encodeURIComponent(redirectUri)}` +
      `&response_type=code&scope=${encodeURIComponent("public_profile,email")}`;
  }

  function redirectApple() {
    if (!APPLE_CLIENT_ID) {
      onError("Chưa cấu hình VITE_APPLE_CLIENT_ID");
      return;
    }
    const redirectUri =
      (import.meta.env.VITE_APPLE_REDIRECT_URI as string | undefined) ||
      `${window.location.origin}/auth/callback/apple`;
    window.location.href =
      `https://appleid.apple.com/auth/authorize?client_id=${encodeURIComponent(APPLE_CLIENT_ID)}` +
      `&redirect_uri=${encodeURIComponent(redirectUri)}` +
      `&response_type=${encodeURIComponent("code id_token")}&scope=${encodeURIComponent("name email")}&response_mode=fragment`;
  }

  return (
    <div className="space-y-2.5 pt-2">
      <div className="relative flex items-center">
        <div className="flex-grow border-t border-slate-200" />
        <span className="px-2.5 text-[10.5px] font-bold uppercase text-slate-400">
          Hoặc đăng nhập bằng
        </span>
        <div className="flex-grow border-t border-slate-200" />
      </div>

      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          disabled={disabled}
          onClick={redirectGoogle}
          className="h-9 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer disabled:opacity-50"
        >
          Google
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={redirectFacebook}
          className="h-9 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-bold text-[#1877F2] cursor-pointer disabled:opacity-50"
        >
          Facebook
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={redirectApple}
          className="h-9 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-900 cursor-pointer disabled:opacity-50"
        >
          Apple ID
        </button>
      </div>
    </div>
  );
}
