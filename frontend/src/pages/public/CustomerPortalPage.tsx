import { FormEvent, useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  Award,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Cpu,
  FileCheck2,
  KeyRound,
  Loader2,
  MapPin,
  PenTool,
  Phone,
  QrCode,
  RefreshCw,
  Search,
  ShieldCheck,
  Smartphone,
  UserCheck,
  Video,
  Wrench,
  X,
} from "lucide-react";
import { useToast } from "../../context/ToastContext";

type TicketStage = 1 | 2 | 3 | 4 | 5;

export interface QuoteItem {
  id: string;
  partName: string;
  partCode: string;
  warranty: string;
  price: number;
  selected: boolean;
}

export interface LookupRecord {
  type: "TICKET" | "WARRANTY";
  code: string;
  phoneLast4?: string;
  customerName: string;
  deviceName: string;
  imeiOrSerial: string;
  receivedAt: string;
  estimatedDone: string;
  branchName: string;
  branchAddress: string;
  technicianName: string;
  currentStage: TicketStage;
  statusLabel: string;
  issueDescription: string;
  signedComponents: string[];
  exteriorNotes: string[];
  quoteStatus?: "PENDING_APPROVAL" | "APPROVED" | "REJECTED";
  quoteItems?: QuoteItem[];
  warrantyValidUntil?: string;
  warrantyHistory?: Array<{
    date: string;
    ticketCode: string;
    service: string;
    branch: string;
    warrantyPeriod: string;
  }>;
  timeline: Array<{
    stage: TicketStage;
    title: string;
    time: string;
    note: string;
  }>;
  liveCameraUrl?: string;
}

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) || "/api";

const STAGE_META = [
  { step: 1, label: "Tiếp nhận & Ảnh 4 góc", icon: Camera },
  { step: 2, label: "Ký tên linh kiện", icon: PenTool },
  { step: 3, label: "Duyệt báo giá", icon: FileCheck2 },
  { step: 4, label: "Sửa chữa & QC", icon: Wrench },
  { step: 5, label: "Trả máy & Bảo hành", icon: ShieldCheck },
] as const;

function formatVnd(amount: number) {
  return amount.toLocaleString("vi-VN") + " đ";
}

function stageFromStatus(status: string): TicketStage {
  switch (status) {
    case "RECEIVED":
      return 1;
    case "INSPECTING":
      return 2;
    case "QUOTED":
    case "WAITING_CONFIRMATION":
      return 3;
    case "REPAIRING":
    case "QA_CHECKING":
    case "ON_HOLD":
      return 4;
    case "COMPLETED":
    case "DELIVERED":
      return 5;
    default:
      return 1;
  }
}

function normalizeLookupPayload(raw: Record<string, unknown>, fallbackType: "TICKET" | "WARRANTY"): LookupRecord {
  const statusStr = String(raw.status ?? "RECEIVED");
  const stageNum = raw.currentStage != null ? Number(raw.currentStage) : stageFromStatus(statusStr);
  const clampedStage = (stageNum >= 1 && stageNum <= 5 ? stageNum : 1) as TicketStage;

  const brand = raw.brand ? String(raw.brand) : "";
  const model = raw.model ? String(raw.model) : "";
  const deviceName = String(raw.deviceName ?? ([brand, model].filter(Boolean).join(" ") || "Thiết bị công nghệ"));

  const rawQuotes = Array.isArray(raw.quotations) ? (raw.quotations as Array<Record<string, unknown>>) : [];
  const latestQuote = rawQuotes[0];
  const quoteStatus =
    (raw.quoteStatus as LookupRecord["quoteStatus"]) ??
    (latestQuote?.status === "SENT"
      ? "PENDING_APPROVAL"
      : latestQuote?.status === "APPROVED"
        ? "APPROVED"
        : latestQuote?.status === "REJECTED"
          ? "REJECTED"
          : undefined);

  return {
    type: (raw.type as "TICKET" | "WARRANTY") || fallbackType,
    code: String(raw.ticketCode ?? raw.code ?? ""),
    phoneLast4: raw.phoneLast4 ? String(raw.phoneLast4) : undefined,
    customerName: String(raw.customerName ?? "Khách hàng"),
    deviceName,
    imeiOrSerial: String(raw.maskedIdentifier ?? raw.imeiOrSerial ?? "—"),
    receivedAt: raw.receivedAt ? new Date(String(raw.receivedAt)).toLocaleString("vi-VN") : "—",
    estimatedDone: raw.expectedCompletionAt
      ? new Date(String(raw.expectedCompletionAt)).toLocaleString("vi-VN")
      : String(raw.estimatedDone ?? "Đang cập nhật"),
    branchName: String(raw.branchName ?? "Trung tâm RepairHub"),
    branchAddress: String(raw.branchAddress ?? "—"),
    technicianName: String(raw.technicianName ?? "Đang phân công"),
    currentStage: clampedStage,
    statusLabel: String(raw.statusLabel ?? statusStr),
    issueDescription: String(raw.issueDescription ?? "Đang kiểm tra & xử lý."),
    signedComponents: Array.isArray(raw.signedComponents) ? raw.signedComponents.map(String) : [],
    exteriorNotes: Array.isArray(raw.exteriorNotes) ? raw.exteriorNotes.map(String) : [],
    quoteStatus,
    quoteItems: Array.isArray(raw.quoteItems)
      ? raw.quoteItems.map((item: Record<string, unknown>, idx) => ({
          id: String(item.id ?? `item-${idx}`),
          partName: String(item.partName ?? ""),
          partCode: String(item.partCode ?? ""),
          warranty: String(item.warranty ?? "06 tháng"),
          price: Number(item.price ?? 0),
          selected: item.selected !== undefined ? Boolean(item.selected) : true,
        }))
      : undefined,
    warrantyValidUntil: raw.warrantyValidUntil ? String(raw.warrantyValidUntil) : undefined,
    warrantyHistory: Array.isArray(raw.warrantyHistory)
      ? raw.warrantyHistory.map((h: Record<string, unknown>) => ({
          date: String(h.date ?? ""),
          ticketCode: String(h.ticketCode ?? ""),
          service: String(h.service ?? ""),
          branch: String(h.branch ?? ""),
          warrantyPeriod: String(h.warrantyPeriod ?? ""),
        }))
      : undefined,
    timeline: Array.isArray(raw.timeline)
      ? raw.timeline.map((t: Record<string, unknown>, idx) => ({
          stage: Number(t.stage ?? idx + 1) as TicketStage,
          title: String(t.title ?? ""),
          time: String(t.time ?? ""),
          note: String(t.note ?? ""),
        }))
      : [],
    liveCameraUrl: raw.liveCameraUrl ? String(raw.liveCameraUrl) : undefined,
  };
}

export default function LookupPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const toast = useToast();

  const initialCode = searchParams.get("code") || "";
  const initialPhone = searchParams.get("phone") || "";
  const initialMode = searchParams.get("mode")?.toUpperCase();

  const [mode, setMode] = useState<"TICKET" | "WARRANTY">(
    initialMode === "WARRANTY" || (initialCode && !initialPhone) ? "WARRANTY" : "TICKET",
  );
  const [codeInput, setCodeInput] = useState(initialCode);
  const [phoneInput, setPhoneInput] = useState(initialPhone);

  const [record, setRecord] = useState<LookupRecord | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmittingQuote, setIsSubmittingQuote] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showLiveCam, setShowLiveCam] = useState(false);

  const switchLookupMode = useCallback(
    (nextMode: "TICKET" | "WARRANTY") => {
      setMode(nextMode);
      setCodeInput("");
      setPhoneInput("");
      setRecord(null);
      setErrorMessage(null);
      setSearchParams(nextMode === "WARRANTY" ? { mode: "warranty" } : {});
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [setSearchParams],
  );

  const fetchLookupFromApi = useCallback(
    async (
      targetCode: string,
      targetPhone: string,
      targetMode: "TICKET" | "WARRANTY",
      signal?: AbortSignal,
    ) => {
      const cleanCode = targetCode.trim().toUpperCase();
      if (!cleanCode) return;

      setIsLoading(true);
      setErrorMessage(null);

      try {
        const cleanPhone = targetPhone.trim();
        const isTicket = targetMode === "TICKET";
        const endpoint = isTicket
          ? `${API_BASE_URL}/portal/lookup`
          : `${API_BASE_URL}/portal/warranty?identifier=${encodeURIComponent(cleanCode)}`;

        const response = await fetch(endpoint, {
          method: isTicket ? "POST" : "GET",
          headers: {
            Accept: "application/json",
            ...(isTicket ? { "Content-Type": "application/json" } : {}),
          },
          ...(isTicket
            ? { body: JSON.stringify({ ticketCode: cleanCode, phoneLast4: cleanPhone }) }
            : {}),
          signal,
        });

        const payload = await response.json().catch(() => null);

        if (!response.ok) {
          const serverMsg =
            payload?.message ||
            (response.status === 404
              ? `Không tìm thấy dữ liệu cho mã "${cleanCode}".`
              : "Không thể tải thông tin tra cứu từ máy chủ.");
          setRecord(null);
          setErrorMessage(serverMsg);
          return;
        }

        const dataObj = payload?.data ?? payload;
        if (!dataObj || typeof dataObj !== "object") {
          setRecord(null);
          setErrorMessage(`Không có dữ liệu trả về cho mã "${cleanCode}".`);
          return;
        }

        setRecord(normalizeLookupPayload(dataObj as Record<string, unknown>, targetMode));
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setRecord(null);
        setErrorMessage("Lỗi kết nối đến máy chủ. Vui lòng kiểm tra mạng và thử lại.");
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    const urlCode = searchParams.get("code") || searchParams.get("ticket");
    const urlPhone = searchParams.get("phone") || "";
    const urlMode = searchParams.get("mode")?.toUpperCase();

    if (!urlCode) {
      if (urlMode === "WARRANTY") {
        setMode("WARRANTY");
      }
      return;
    }

    const detectedMode: "TICKET" | "WARRANTY" =
      urlMode === "WARRANTY" || !urlPhone ? "WARRANTY" : "TICKET";
    setMode(detectedMode);
    setCodeInput(urlCode);
    setPhoneInput(urlPhone);

    const controller = new AbortController();
    fetchLookupFromApi(urlCode, urlPhone, detectedMode, controller.signal);
    return () => controller.abort();
  }, [searchParams, fetchLookupFromApi]);

  function handleSearchSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const cleanCode = codeInput.trim().toUpperCase();
    const cleanPhone = phoneInput.trim();

    if (!cleanCode) {
      toast.warning("Thiếu thông tin", "Vui lòng nhập mã phiếu hoặc mã QR Hộ chiếu.");
      return;
    }
    if (mode === "TICKET" && !/^\d{4}$/.test(cleanPhone)) {
      toast.warning("Chưa hợp lệ", "Vui lòng nhập đúng 4 số cuối số điện thoại.");
      return;
    }

    if (mode === "TICKET") {
      setSearchParams({ code: cleanCode, phone: cleanPhone });
    } else {
      setSearchParams({ mode: "warranty", code: cleanCode });
    }
  }

  function toggleQuoteItem(itemId: string) {
    if (!record || !record.quoteItems || record.quoteStatus !== "PENDING_APPROVAL") return;
    setRecord({
      ...record,
      quoteItems: record.quoteItems.map((it) =>
        it.id === itemId ? { ...it, selected: !it.selected } : it,
      ),
    });
  }

  async function submitQuoteDecision(decision: "APPROVED" | "REJECTED") {
    if (!record) return;

    const selectedIds =
      record.quoteItems?.filter((item) => item.selected).map((item) => item.id) ?? [];

    if (decision === "APPROVED" && selectedIds.length === 0) {
      toast.warning("Chưa chọn hạng mục", "Vui lòng chọn ít nhất 1 hạng mục hoặc bấm Từ chối sửa.");
      return;
    }

    setIsSubmittingQuote(true);
    try {
      const response = await fetch(
        `${API_BASE_URL}/public/tickets/${encodeURIComponent(record.code)}/quote-decision`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            phoneLast4: phoneInput.trim() || record.phoneLast4,
            decision,
            selectedItemIds: decision === "APPROVED" ? selectedIds : [],
          }),
        },
      );

      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        toast.error("Thao tác thất bại", payload?.message || "Không thể gửi xác nhận báo giá.");
        return;
      }

      if (payload?.data || payload?.code) {
        setRecord(
          normalizeLookupPayload((payload.data ?? payload) as Record<string, unknown>, record.type),
        );
      } else {
        await fetchLookupFromApi(record.code, phoneInput.trim() || record.phoneLast4 || "", record.type);
      }

      if (decision === "APPROVED") {
        toast.success(
          "Đã phê duyệt báo giá!",
          "Lệnh sửa chữa đã được chuyển ngay tới kỹ thuật viên.",
        );
      } else {
        toast.info(
          "Đã ghi nhận từ chối báo giá",
          "Kỹ thuật viên sẽ lắp lại nguyên trạng thiết bị và bàn giao miễn phí kiểm tra.",
        );
      }
    } catch {
      toast.error("Lỗi kết nối", "Không thể kết nối tới máy chủ để cập nhật báo giá.");
    } finally {
      setIsSubmittingQuote(false);
    }
  }

  const totalApprovedPrice =
    record?.quoteItems?.reduce((sum, item) => (item.selected ? sum + item.price : sum), 0) ?? 0;

  return (
    <div className="min-h-screen w-full bg-white text-slate-900 font-sans selection:bg-[#146c60] selection:text-white">
      {/* ==================== TOP NAVBAR ==================== */}
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs">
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
                Hệ thống Bảo hành &amp; Sửa chữa
              </div>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-1" aria-label="Điều hướng chính">
            <Link
              to="/"
              className="px-3.5 py-1.5 rounded-full text-[13.5px] font-semibold text-slate-600 hover:text-[#146c60] transition-colors whitespace-nowrap"
            >
              Trang chủ
            </Link>

            <button
              type="button"
              onClick={() => switchLookupMode("TICKET")}
              className={`px-3.5 py-1.5 rounded-full text-[13.5px] transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap ${
                mode === "TICKET"
                  ? "font-bold text-[#146c60] border-[1.5px] border-[#146c60]"
                  : "font-semibold text-slate-600 hover:text-[#146c60]"
              }`}
            >
              {mode === "TICKET" && <span className="w-1.5 h-1.5 rounded-full bg-[#146c60]" />}
              Tra cứu tiến độ
            </button>

            <Link
              to="/#bang-gia-chi-tiet"
              className="px-3.5 py-1.5 rounded-full text-[13.5px] font-semibold text-slate-600 hover:text-[#146c60] transition-colors whitespace-nowrap"
            >
              Bảng giá dịch vụ
            </Link>

            <Link
              to="/#he-thong-chi-nhanh"
              className="px-3.5 py-1.5 rounded-full text-[13.5px] font-semibold text-slate-600 hover:text-[#146c60] transition-colors whitespace-nowrap"
            >
              Hệ thống chi nhánh
            </Link>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-teal-300 bg-white text-[#0f4c43] text-xs sm:text-[13px] font-bold hover:bg-[#146c60] hover:text-white hover:border-[#146c60] transition-all whitespace-nowrap"
            >
              <KeyRound size={14} className="text-[#c84b11]" />
              Cổng nội bộ
            </Link>
            <a
              href="tel:19006868"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-orange-300 text-[13.5px] font-extrabold text-[#c84b11] hover:bg-orange-50 transition-colors whitespace-nowrap"
            >
              <Phone size={14} />
              1900 6868
            </a>
          </div>
        </div>
      </header>

      {/* ==================== SEARCH BAR HEADER ==================== */}
      <section className="w-full pt-7 pb-6 bg-white border-b border-slate-200">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-5">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#146c60] hover:text-[#c84b11] mb-1.5 transition-colors"
            >
              <ArrowLeft size={14} />
              Quay lại Trang chủ
            </Link>
            <h1 className="text-2xl sm:text-[28px] font-extrabold text-slate-900 tracking-tight">
              Tra cứu Tiến độ Sửa chữa &amp; Hộ chiếu Bảo hành
            </h1>
          </div>

          <form
            onSubmit={handleSearchSubmit}
            className="bg-white border-[1.5px] border-slate-300 rounded-2xl p-4 sm:p-5 shadow-xs"
            noValidate
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-end">
              <div className="lg:col-span-3">
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Loại tra cứu
                </label>
                <div className="grid grid-cols-2 p-1 rounded-xl bg-white border border-slate-300 h-11">
                  <button
                    type="button"
                    onClick={() => switchLookupMode("TICKET")}
                    className={`rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      mode === "TICKET"
                        ? "bg-[#146c60] text-white"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Phiếu sửa chữa
                  </button>
                  <button
                    type="button"
                    onClick={() => switchLookupMode("WARRANTY")}
                    className={`rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      mode === "WARRANTY"
                        ? "bg-[#146c60] text-white"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Bảo hành / QR
                  </button>
                </div>
              </div>

              <div className={mode === "TICKET" ? "lg:col-span-4" : "lg:col-span-6"}>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {mode === "TICKET"
                    ? "Mã phiếu sửa chữa"
                    : "Số IMEI / Serial hoặc Mã QR Hộ chiếu"}
                </label>
                <div className="relative">
                  <Search
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value)}
                    placeholder={
                      mode === "TICKET"
                        ? "Nhập mã phiếu trên biên nhận..."
                        : "Nhập IMEI / Serial / Mã QR..."
                    }
                    className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900 focus:border-[#146c60] focus:ring-3 focus:ring-[#146c60]/15 outline-none"
                  />
                </div>
              </div>

              {mode === "TICKET" && (
                <div className="lg:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    4 số cuối SĐT
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value.replace(/\D/g, ""))}
                    placeholder="4 số cuối"
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900 focus:border-[#146c60] focus:ring-3 focus:ring-[#146c60]/15 outline-none"
                  />
                </div>
              )}

              <div className="lg:col-span-3">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-11 px-5 rounded-xl bg-gradient-to-r from-[#c84b11] to-[#ea580c] hover:opacity-95 disabled:opacity-60 text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                >
                  {isLoading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Đang tải dữ liệu...
                    </>
                  ) : (
                    <>
                      <RefreshCw size={15} />
                      Tra cứu tiến độ
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* ==================== MAIN RESULT CONTENT ==================== */}
      <main className="w-full py-8 bg-white">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          {isLoading ? (
            <div className="bg-white border-[1.5px] border-slate-300 rounded-2xl p-12 text-center max-w-xl mx-auto">
              <Loader2 size={28} className="animate-spin text-[#146c60] mx-auto mb-3" />
              <p className="text-sm font-bold text-slate-800">
                Đang đồng bộ dữ liệu từ hệ thống RepairHub...
              </p>
            </div>
          ) : errorMessage ? (
            <div className="bg-white border-[1.5px] border-slate-300 rounded-2xl p-10 text-center max-w-xl mx-auto">
              <div className="w-12 h-12 rounded-2xl bg-orange-50 border border-orange-200 text-[#c84b11] flex items-center justify-center mx-auto mb-3">
                <AlertCircle size={24} />
              </div>
              <h2 className="text-lg font-extrabold text-slate-900">Không thể hiển thị kết quả</h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                {errorMessage}
              </p>
            </div>
          ) : !record ? (
            <div className="bg-white border-[1.5px] border-slate-300 rounded-2xl p-10 text-center max-w-xl mx-auto">
              <div className="w-12 h-12 rounded-2xl bg-teal-50 border border-teal-200 text-[#146c60] flex items-center justify-center mx-auto mb-3">
                <Search size={22} />
              </div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                Nhập thông tin để tra cứu
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                Điền mã phiếu sửa chữa kèm 4 số cuối số điện thoại, hoặc nhập số IMEI / Serial để
                xem trạng thái trực tiếp từ hệ thống.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* TOP DEVICE & STATUS SUMMARY CARD */}
              <div className="bg-white border-[1.5px] border-slate-300 rounded-2xl p-5 sm:p-6 shadow-xs relative overflow-hidden">
                <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#146c60] via-[#0d9488] to-[#c84b11]" />

                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-1 rounded-md bg-teal-50 border border-teal-300 text-xs font-extrabold text-[#146c60]">
                        {record.type === "TICKET"
                          ? `MÃ PHIẾU: ${record.code}`
                          : `HỘ CHIẾU QR: ${record.code}`}
                      </span>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold border ${
                          record.quoteStatus === "PENDING_APPROVAL"
                            ? "bg-orange-50 text-[#c84b11] border-orange-300"
                            : record.quoteStatus === "REJECTED"
                              ? "bg-slate-100 text-slate-700 border-slate-300"
                              : "bg-emerald-50 text-emerald-700 border-emerald-300"
                        }`}
                      >
                        {record.statusLabel}
                      </span>
                    </div>

                    <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
                      <Smartphone size={22} className="text-[#146c60] shrink-0" />
                      {record.deviceName}
                    </h2>
                    <p className="text-xs text-slate-500">
                      IMEI / Serial:{" "}
                      <strong className="text-slate-800">{record.imeiOrSerial}</strong> • Khách
                      hàng: <strong className="text-slate-800">{record.customerName}</strong>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setShowLiveCam(true)}
                      className="px-4 py-2.5 rounded-xl bg-white border-[1.5px] border-teal-400 hover:bg-teal-50 text-[#146c60] text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer transition-colors"
                    >
                      <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                      <Video size={15} />
                      Xem Camera bàn kỹ thuật
                    </button>
                  </div>
                </div>

                {/* 5-STEP HORIZONTAL PROGRESS BAR */}
                <div className="pt-5">
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                    {STAGE_META.map((st) => {
                      const Icon = st.icon;
                      const isDone = record.currentStage > st.step;
                      const isCurrent = record.currentStage === st.step;

                      return (
                        <div
                          key={st.step}
                          className={`rounded-xl p-3 border-[1.5px] transition-all ${
                            isCurrent
                              ? "bg-white border-[#146c60] shadow-xs"
                              : isDone
                                ? "bg-white border-teal-300"
                                : "bg-white border-slate-200 opacity-65"
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div
                              className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                                isCurrent
                                  ? "bg-[#146c60] text-white"
                                  : isDone
                                    ? "bg-teal-50 text-[#146c60] border border-teal-200"
                                    : "bg-slate-100 text-slate-500"
                              }`}
                            >
                              {isDone ? <Check size={16} /> : <Icon size={16} />}
                            </div>
                            <span
                              className={`text-[10.5px] font-extrabold px-2 py-0.5 rounded ${
                                isCurrent
                                  ? "bg-[#c84b11] text-white"
                                  : isDone
                                    ? "bg-teal-50 text-[#146c60]"
                                    : "bg-slate-100 text-slate-500"
                              }`}
                            >
                              Bước {st.step}
                            </span>
                          </div>
                          <div className="text-xs font-bold text-slate-900">{st.label}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 2-COLUMN DETAIL GRID */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* LEFT 7 COLS */}
                <div className="lg:col-span-7 space-y-6">
                  {record.type === "TICKET" && record.quoteItems && record.quoteItems.length > 0 && (
                    <div className="bg-white border-[1.5px] border-slate-300 rounded-2xl p-5 sm:p-6 shadow-xs">
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <div>
                          <h3 className="text-base font-extrabold text-slate-900">
                            Bảng báo giá linh kiện &amp; dịch vụ
                          </h3>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Chỉ tiến hành thay thế sau khi bạn bấm xác nhận phê duyệt trực tuyến.
                          </p>
                        </div>
                        <span
                          className={`text-[11px] font-extrabold px-2.5 py-1 rounded-md border whitespace-nowrap ${
                            record.quoteStatus === "PENDING_APPROVAL"
                              ? "bg-orange-50 text-[#c84b11] border-orange-300"
                              : record.quoteStatus === "APPROVED"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                                : "bg-slate-100 text-slate-700 border-slate-300"
                          }`}
                        >
                          {record.quoteStatus === "PENDING_APPROVAL"
                            ? "Chờ khách duyệt"
                            : record.quoteStatus === "APPROVED"
                              ? "Đã phê duyệt"
                              : "Đã từ chối"}
                        </span>
                      </div>

                      <div className="space-y-2.5">
                        {record.quoteItems.map((item) => (
                          <div
                            key={item.id}
                            onClick={() => toggleQuoteItem(item.id)}
                            className={`p-3.5 rounded-xl border-[1.5px] flex items-start justify-between gap-3 transition-colors ${
                              record.quoteStatus === "PENDING_APPROVAL" ? "cursor-pointer" : ""
                            } ${
                              item.selected
                                ? "bg-white border-[#146c60]"
                                : "bg-white border-slate-200 opacity-60"
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <input
                                type="checkbox"
                                checked={item.selected}
                                disabled={record.quoteStatus !== "PENDING_APPROVAL"}
                                onChange={() => {}}
                                className="mt-1 w-4 h-4 accent-[#146c60]"
                              />
                              <div>
                                <div className="text-xs sm:text-sm font-bold text-slate-900">
                                  {item.partName}
                                </div>
                                <div className="text-[11px] text-slate-500 mt-0.5">
                                  Mã kho: <span className="font-semibold">{item.partCode}</span> •
                                  Bảo hành:{" "}
                                  <span className="font-semibold text-[#146c60]">
                                    {item.warranty}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="text-sm font-extrabold text-[#c84b11] whitespace-nowrap">
                              {formatVnd(item.price)}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="mt-4 pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <span className="text-xs text-slate-500 block">
                            Tổng chi phí trọn gói (Đã gồm công):
                          </span>
                          <span className="text-xl font-extrabold text-slate-900">
                            {formatVnd(totalApprovedPrice)}
                          </span>
                        </div>

                        {record.quoteStatus === "PENDING_APPROVAL" && (
                          <div className="flex items-center gap-2.5">
                            <button
                              type="button"
                              disabled={isSubmittingQuote}
                              onClick={() => submitQuoteDecision("REJECTED")}
                              className="px-4 py-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 disabled:opacity-50 text-slate-700 text-xs font-bold cursor-pointer"
                            >
                              Từ chối sửa
                            </button>
                            <button
                              type="button"
                              disabled={isSubmittingQuote}
                              onClick={() => submitQuoteDecision("APPROVED")}
                              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#146c60] to-[#0d9488] hover:opacity-95 disabled:opacity-50 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
                            >
                              {isSubmittingQuote ? (
                                <Loader2 size={15} className="animate-spin" />
                              ) : (
                                <CheckCircle2 size={15} />
                              )}
                              Phê duyệt sửa chữa
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {record.type === "WARRANTY" &&
                    record.warrantyHistory &&
                    record.warrantyHistory.length > 0 && (
                      <div className="bg-white border-[1.5px] border-slate-300 rounded-2xl p-5 sm:p-6 shadow-xs">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h3 className="text-base font-extrabold text-slate-900">
                              Lịch sử Bảo hành Điện tử Toàn chuỗi
                            </h3>
                            {record.warrantyValidUntil && (
                              <p className="text-xs text-[#146c60] font-bold mt-0.5">
                                Hiệu lực hiện tại: {record.warrantyValidUntil}
                              </p>
                            )}
                          </div>
                          <QrCode size={24} className="text-[#146c60]" />
                        </div>

                        <div className="space-y-3">
                          {record.warrantyHistory.map((h) => (
                            <div
                              key={`${h.ticketCode}-${h.date}`}
                              className="p-3.5 rounded-xl bg-white border border-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                            >
                              <div>
                                <div className="text-xs font-extrabold text-slate-900">
                                  {h.service}
                                </div>
                                <div className="text-[11px] text-slate-500 mt-0.5">
                                  Ngày: {h.date} • Phiếu: {h.ticketCode} • {h.branch}
                                </div>
                              </div>
                              <span className="text-[11px] font-bold px-2.5 py-1 rounded-md bg-teal-50 text-[#146c60] border border-teal-200 whitespace-nowrap w-fit">
                                {h.warrantyPeriod}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  {/* DETAILED TIMELINE CARD */}
                  <div className="bg-white border-[1.5px] border-slate-300 rounded-2xl p-5 sm:p-6 shadow-xs">
                    <h3 className="text-base font-extrabold text-slate-900 mb-4">
                      Nhật ký xử lý theo thời gian thực
                    </h3>

                    {record.timeline.length === 0 ? (
                      <p className="text-xs text-slate-500">Chưa có nhật ký cập nhật.</p>
                    ) : (
                      <div className="space-y-4">
                        {record.timeline.map((item) => {
                          const isCompleted = record.currentStage >= item.stage;
                          return (
                            <div key={`${item.stage}-${item.title}`} className="flex items-start gap-3.5">
                              <div
                                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 mt-0.5 ${
                                  isCompleted
                                    ? "bg-[#146c60] text-white"
                                    : "bg-white border border-slate-300 text-slate-400"
                                }`}
                              >
                                {item.stage}
                              </div>
                              <div className="flex-1 pb-3 border-b border-slate-200 last:border-b-0 last:pb-0">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <h4
                                    className={`text-xs sm:text-sm font-bold ${
                                      isCompleted ? "text-slate-900" : "text-slate-400"
                                    }`}
                                  >
                                    {item.title}
                                  </h4>
                                  <span className="text-[11px] font-semibold text-slate-500 inline-flex items-center gap-1">
                                    <Clock size={12} />
                                    {item.time}
                                  </span>
                                </div>
                                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                                  {item.note}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* RIGHT 5 COLS */}
                <div className="lg:col-span-5 space-y-6">
                  <div className="bg-white border-[1.5px] border-slate-300 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
                    <div className="flex items-center gap-2">
                      <PenTool size={18} className="text-[#146c60]" />
                      <h3 className="text-base font-extrabold text-slate-900">
                        Minh bạch linh kiện &amp; Ngoại quan
                      </h3>
                    </div>

                    <div className="p-3.5 rounded-xl bg-white border border-slate-200 text-xs space-y-1">
                      <span className="font-bold text-slate-500 uppercase text-[10.5px]">
                        Tình trạng lỗi tiếp nhận:
                      </span>
                      <p className="text-slate-800 font-medium leading-relaxed">
                        {record.issueDescription}
                      </p>
                    </div>

                    <div>
                      <h4 className="text-xs font-extrabold text-slate-800 mb-2 flex items-center gap-1.5">
                        <Cpu size={14} className="text-[#c84b11]" />
                        Linh kiện khách đã ký tên niêm phong:
                      </h4>
                      {record.signedComponents.length === 0 ? (
                        <p className="text-xs text-slate-500">Chưa ghi nhận linh kiện ký tên.</p>
                      ) : (
                        <ul className="space-y-1.5">
                          {record.signedComponents.map((comp) => (
                            <li
                              key={comp}
                              className="text-xs text-slate-700 flex items-center gap-2 px-3 py-2 rounded-lg bg-white border border-teal-200"
                            >
                              <CheckCircle2 size={14} className="text-[#146c60] shrink-0" />
                              <span>{comp}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div>
                      <h4 className="text-xs font-extrabold text-slate-800 mb-2 flex items-center gap-1.5">
                        <Camera size={14} className="text-[#146c60]" />
                        Biên bản ảnh chụp ngoại quan 4 góc:
                      </h4>
                      {record.exteriorNotes.length === 0 ? (
                        <p className="text-xs text-slate-500">Chưa có ghi chú ngoại quan.</p>
                      ) : (
                        <ul className="space-y-1.5 text-xs text-slate-600">
                          {record.exteriorNotes.map((note) => (
                            <li key={note} className="flex items-start gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-slate-400 mt-1.5 shrink-0" />
                              <span>{note}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>

                  <div className="bg-white border-[1.5px] border-slate-300 rounded-2xl p-5 sm:p-6 shadow-xs space-y-3.5">
                    <h3 className="text-base font-extrabold text-slate-900">
                      Thông tin Trung tâm phụ trách
                    </h3>

                    <div className="space-y-2.5 text-xs">
                      <div className="flex items-start gap-2.5">
                        <UserCheck size={16} className="text-[#146c60] shrink-0 mt-0.5" />
                        <div>
                          <span className="text-slate-500 block">Kỹ thuật viên đảm nhiệm:</span>
                          <strong className="text-slate-900">{record.technicianName}</strong>
                        </div>
                      </div>

                      <div className="flex items-start gap-2.5">
                        <Clock size={16} className="text-[#c84b11] shrink-0 mt-0.5" />
                        <div>
                          <span className="text-slate-500 block">Thời gian dự kiến hoàn tất:</span>
                          <strong className="text-slate-900">{record.estimatedDone}</strong>
                        </div>
                      </div>

                      <div className="flex items-start gap-2.5">
                        <MapPin size={16} className="text-[#1d6fa5] shrink-0 mt-0.5" />
                        <div>
                          <span className="text-slate-500 block">{record.branchName}:</span>
                          <strong className="text-slate-900">{record.branchAddress}</strong>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 flex items-center gap-2 text-[11px] text-slate-600 border-t border-slate-200">
                      <Award size={15} className="text-[#c84b11] shrink-0" />
                      <span>Cần hỗ trợ gấp? Gọi trực tiếp điều phối viên: 1900 6868</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* ==================== MODAL XEM CAMERA BÀN KỸ THUẬT ==================== */}
      <AnimatePresence>
        {showLiveCam && record && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl max-w-lg w-full p-5 shadow-2xl border border-slate-300"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
                  LIVE CAM • Bàn kỹ thuật ({record.branchName})
                </div>
                <button
                  type="button"
                  onClick={() => setShowLiveCam(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                >
                  <X size={18} />
                </button>
              </div>

              {record.liveCameraUrl ? (
                <div className="aspect-video rounded-xl overflow-hidden border border-slate-300 bg-black">
                  <iframe
                    src={record.liveCameraUrl}
                    title={`Live Camera ${record.code}`}
                    className="w-full h-full border-0"
                    allow="autoplay; fullscreen"
                  />
                </div>
              ) : (
                <div className="aspect-video rounded-xl bg-slate-900 relative overflow-hidden flex flex-col items-center justify-center p-6 text-center border border-slate-700">
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded bg-black/60 text-[11px] font-mono text-emerald-400">
                    REC • {record.code} • 1080P
                  </div>
                  <Video size={36} className="text-teal-400 mb-2" />
                  <p className="text-xs font-bold text-white">
                    Chưa có luồng phát trực tiếp cho phiếu {record.code}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1 max-w-xs">
                    Camera tự động kích hoạt khi thiết bị được đưa lên bàn thao tác kỹ thuật.
                  </p>
                </div>
              )}

              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowLiveCam(false)}
                  className="px-4 py-2 rounded-xl bg-[#146c60] text-white text-xs font-bold cursor-pointer"
                >
                  Đóng cửa sổ Camera
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}