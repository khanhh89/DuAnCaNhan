import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import {
  ArrowRight,
  Award,
  Building2,
  Camera,
  CheckCircle2,
  ChevronDown,
  Clock,
  Cpu,
  FileCheck2,
  KeyRound,
  Laptop,
  MapPin,
  PenTool,
  Phone,
  QrCode,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Tablet,
  Video,
  Wrench,
  X,
} from "lucide-react";
import { useToast } from "../../context/ToastContext";

const fadeUpVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 260, damping: 24 },
  },
};

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const WORKFLOW_STEPS = [
  {
    step: "Bước 1",
    badgeClass: "bg-gradient-to-r from-[#146c60] to-[#0d9488] text-white shadow-xs",
    iconBg: "bg-teal-50 text-[#146c60] border-teal-200",
    icon: Camera,
    title: "Tiếp nhận & Chụp ảnh ngoại quan",
    description: "Ghi nhận hiện trạng, chụp ảnh 4 góc máy, xác nhận phụ kiện đi kèm.",
  },
  {
    step: "Bước 2",
    badgeClass: "bg-gradient-to-r from-[#0f766e] to-[#14b8a6] text-white shadow-xs",
    iconBg: "bg-emerald-50 text-emerald-700 border-emerald-200",
    icon: PenTool,
    title: "Kiểm tra & Ký tên linh kiện",
    description:
      "Kỹ thuật viên kiểm tra trực tiếp, khách hàng ký tên lên linh kiện chính (Pin, Main, Màn hình).",
  },
  {
    step: "Bước 3",
    badgeClass: "bg-gradient-to-r from-[#c84b11] to-[#ea580c] text-white shadow-xs",
    iconBg: "bg-orange-50 text-[#c84b11] border-orange-200",
    icon: FileCheck2,
    title: "Báo giá trực tuyến & Phê duyệt",
    description:
      "Gửi báo giá minh bạch qua SMS/Zalo. Chỉ sửa khi khách hàng bấm duyệt online.",
  },
  {
    step: "Bước 4",
    badgeClass: "bg-gradient-to-r from-[#1d6fa5] to-[#0284c7] text-white shadow-xs",
    iconBg: "bg-sky-50 text-[#1d6fa5] border-sky-200",
    icon: Wrench,
    title: "Sửa chữa & Kiểm định chất lượng QC",
    description:
      "Thay thế linh kiện chính hãng, kiểm tra 12 hạng mục tiêu chuẩn trước khi xuất xưởng.",
  },
  {
    step: "Bước 5",
    badgeClass: "bg-gradient-to-r from-[#146c60] to-[#059669] text-white shadow-xs",
    iconBg: "bg-teal-50 text-teal-700 border-teal-200",
    icon: ShieldCheck,
    title: "Trả máy & Kích hoạt Bảo hành điện tử",
    description:
      "Khách kiểm tra, nhận máy kèm tem QR Hộ chiếu và bảo hành điện tử từ 6 - 12 tháng.",
  },
];

const QUICK_PRICE_LIST = [
  { service: "Thay pin chính hãng", price: "Từ 450.000 đ", tagColor: "text-[#146c60]" },
  { service: "Ép kính / Thay màn hình", price: "Từ 850.000 đ", tagColor: "text-[#c84b11]" },
  { service: "Sửa nguồn / Lỗi IC Mainboard", price: "Từ 600.000 đ", tagColor: "text-[#1d6fa5]" },
  { service: "Vệ sinh máy & Tra keo tản nhiệt", price: "Chỉ 150.000 đ", tagColor: "text-emerald-700" },
];

type DeviceCategory = "SMARTPHONE" | "LAPTOP" | "TABLET";

const DETAILED_PRICING: Record<
  DeviceCategory,
  Array<{ name: string; warranty: string; duration: string; price: string }>
> = {
  SMARTPHONE: [
    {
      name: "Thay Pin dung lượng chuẩn Apple / Samsung",
      warranty: "12 tháng",
      duration: "30 - 45 phút",
      price: "450.000 đ - 1.250.000 đ",
    },
    {
      name: "Ép kính ngoài giữ nguyên phôi màn zin",
      warranty: "12 tháng (bọt/keo)",
      duration: "60 - 90 phút",
      price: "550.000 đ - 1.400.000 đ",
    },
    {
      name: "Thay cụm màn hình OLED chính hãng",
      warranty: "12 tháng",
      duration: "45 - 60 phút",
      price: "1.850.000 đ - 6.800.000 đ",
    },
    {
      name: "Sửa lỗi IC nguồn, mất sóng, không nhận sạc",
      warranty: "06 tháng",
      duration: "Trong ngày",
      price: "600.000 đ - 1.900.000 đ",
    },
  ],
  LAPTOP: [
    {
      name: "Vệ sinh toàn diện & Tra keo tản nhiệt MX-6 / PTM7950",
      warranty: "06 tháng",
      duration: "45 phút",
      price: "150.000 đ - 250.000 đ",
    },
    {
      name: "Thay Pin MacBook / Laptop Windows chính hãng",
      warranty: "12 tháng",
      duration: "45 - 60 phút",
      price: "950.000 đ - 3.850.000 đ",
    },
    {
      name: "Thay bàn phím / Sửa cụm Trackpad",
      warranty: "12 tháng",
      duration: "60 - 90 phút",
      price: "650.000 đ - 2.200.000 đ",
    },
    {
      name: "Nâng cấp SSD NVMe tốc độ cao & Cài đặt bản quyền",
      warranty: "36 tháng",
      duration: "30 phút",
      price: "790.000 đ - 2.950.000 đ",
    },
  ],
  TABLET: [
    {
      name: "Thay mặt kính cảm ứng iPad / Galaxy Tab",
      warranty: "12 tháng",
      duration: "90 - 120 phút",
      price: "750.000 đ - 1.850.000 đ",
    },
    {
      name: "Thay Pin iPad Pro / Air / Gen chính hãng",
      warranty: "12 tháng",
      duration: "60 - 90 phút",
      price: "790.000 đ - 1.950.000 đ",
    },
    {
      name: "Sửa chân sạc Type-C / Lightning, lỗi IC sạc",
      warranty: "06 tháng",
      duration: "Trong ngày",
      price: "550.000 đ - 1.250.000 đ",
    },
  ],
};

const ENTERPRISE_PERKS = [
  {
    icon: Video,
    title: "Xem Camera trực tiếp",
    desc: "Theo dõi trực tiếp bàn thao tác của kỹ thuật viên thông qua liên kết bảo mật trên phiếu.",
    cardAccent: "hover:border-teal-500",
    iconBox: "bg-gradient-to-br from-teal-500 to-emerald-600 text-white shadow-teal-500/25",
  },
  {
    icon: QrCode,
    title: "Tem QR Hộ chiếu máy",
    desc: "Mỗi thiết bị được cấp mã định danh QR lưu trọn bộ lịch sử thay thế linh kiện và bảo hành.",
    cardAccent: "hover:border-orange-400",
    iconBox: "bg-gradient-to-br from-[#c84b11] to-amber-500 text-white shadow-orange-500/25",
  },
  {
    icon: Cpu,
    title: "Linh kiện chuẩn nguồn gốc",
    desc: "Kiểm tra tem xuất kho, quét mã vạch linh kiện mới nguyên seal trước khi lắp vào thiết bị.",
    cardAccent: "hover:border-sky-400",
    iconBox: "bg-gradient-to-br from-[#1d6fa5] to-cyan-500 text-white shadow-sky-500/25",
  },
  {
    icon: Building2,
    title: "Bảo hành liên chi nhánh",
    desc: "Hỗ trợ tiếp nhận bảo hành điện tử nhanh chóng tại mọi trung tâm thuộc hệ thống RepairHub.",
    cardAccent: "hover:border-emerald-500",
    iconBox: "bg-gradient-to-br from-emerald-600 to-teal-500 text-white shadow-emerald-500/25",
  },
];

const FAQ_ITEMS = [
  {
    q: "Tôi có cần tạo tài khoản để theo dõi tiến độ sửa chữa không?",
    a: "Không cần. Ngay khi tiếp nhận máy, hệ thống xuất biên nhận kèm Mã phiếu và tem QR Hộ chiếu. Bạn chỉ cần nhập Mã phiếu + 4 số cuối số điện thoại hoặc quét mã QR để xem tiến độ trực tiếp.",
  },
  {
    q: "Làm sao để đảm bảo linh kiện bên trong máy không bị tráo đổi?",
    a: "Tại Bước 2 của quy trình, kỹ thuật viên mở máy dưới sự quan sát trực tiếp và mời bạn ký tên lên các linh kiện chính (Pin, Mainboard, Màn hình, Camera). Ngoài ra hệ thống còn lưu ảnh chụp ngoại quan 4 góc máy.",
  },
  {
    q: "Bảo hành điện tử hoạt động như thế nào nếu tôi làm mất phiếu giấy?",
    a: "Mọi lịch sử sửa chữa và thời hạn bảo hành (6 - 12 tháng) được gắn trực tiếp với số IMEI/Serial thiết bị và số điện thoại của bạn trên toàn chuỗi chi nhánh RepairHub.",
  },
  {
    q: "Nếu kỹ thuật viên báo giá xong nhưng tôi không đồng ý sửa thì có mất phí không?",
    a: "Hoàn toàn miễn phí kiểm tra và chẩn đoán lỗi. Nếu bạn bấm Từ chối báo giá trực tuyến, kỹ thuật viên sẽ lắp lại nguyên trạng thiết bị và bàn giao lại cho bạn mà không thu bất kỳ chi phí nào.",
  },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const toast = useToast();

  const [activeNav, setActiveNav] = useState<
    "home" | "lookup" | "warranty" | "pricing" | "branches"
  >("home");

  const [lookupMode, setLookupMode] = useState<"TICKET" | "WARRANTY">("TICKET");
  const [ticketCode, setTicketCode] = useState("");
  const [phoneLast4, setPhoneLast4] = useState("");
  const [serialCode, setSerialCode] = useState("");
  const [showQrScanner, setShowQrScanner] = useState(false);

  const [bookingNamePhone, setBookingNamePhone] = useState("");
  const [bookingDevice, setBookingDevice] = useState("");
  const [bookingBranch, setBookingBranch] = useState("");

  const [priceCategory, setPriceCategory] = useState<DeviceCategory>("SMARTPHONE");
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  
  function scrollToSection(id: string) {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function handleHeroLookup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (lookupMode === "TICKET") {
      const code = ticketCode.trim().toUpperCase();
      const last4 = phoneLast4.trim();

      if (!code) {
        toast.warning("Thiếu mã phiếu", "Vui lòng nhập mã phiếu sửa chữa trên biên nhận.");
        return;
      }
      if (!/^\d{4}$/.test(last4)) {
        toast.warning("Chưa hợp lệ", "Vui lòng nhập đúng 4 số cuối số điện thoại.");
        return;
      }

      navigate(`/tra-cuu?code=${encodeURIComponent(code)}&phone=${encodeURIComponent(last4)}`);
      return;
    }

    const serial = serialCode.trim().toUpperCase();
    if (!serial) {
      toast.warning("Thiếu mã thiết bị", "Vui lòng nhập số IMEI, Serial Number hoặc mã QR Hộ chiếu.");
      return;
    }
    navigate(`/tra-cuu?code=${encodeURIComponent(serial)}`);
  }

  function handleQuickBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!bookingNamePhone.trim()) {
      toast.warning("Thiếu thông tin liên hệ", "Vui lòng nhập họ tên và số điện thoại của bạn.");
      return;
    }
    if (!bookingDevice) {
      toast.warning("Chưa chọn thiết bị", "Vui lòng chọn loại thiết bị cần sửa chữa.");
      return;
    }
    if (!bookingBranch) {
      toast.warning("Chưa chọn chi nhánh", "Vui lòng chọn chi nhánh tiếp nhận gần bạn.");
      return;
    }

    toast.success(
      "Đặt lịch sửa chữa thành công!",
      `Điều phối viên tại chi nhánh ${bookingBranch} sẽ gọi xác nhận trong 5 phút.`,
    );
    setBookingNamePhone("");
    setBookingDevice("");
    setBookingBranch("");
  }

  return (
    <div className="min-h-screen w-full bg-white text-slate-900 font-sans selection:bg-[#146c60] selection:text-white">
      {/* ==================== TOP NAVBAR ==================== */}
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-[74px] flex items-center justify-between gap-4">
          <Link
            to="/"
            onClick={() => setActiveNav("home")}
            className="flex items-center gap-3 shrink-0 group"
          >
            <motion.div
              whileHover={{ rotate: 12, scale: 1.05 }}
              className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#146c60] to-[#0d9488] text-white flex items-center justify-center shadow-md shadow-teal-800/25"
            >
              <Wrench size={20} />
            </motion.div>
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
            <button
              type="button"
              onClick={() => {
                setActiveNav("home");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="relative px-3.5 py-1.5 rounded-full text-[13.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              {activeNav === "home" && (
                <motion.span
                  layoutId="navbar-active-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full border-[1.5px] border-[#146c60]"
                />
              )}
              <span
                className={`relative z-10 inline-flex items-center gap-1.5 ${
                  activeNav === "home"
                    ? "font-bold text-[#146c60]"
                    : "text-slate-600 hover:text-[#146c60]"
                }`}
              >
                {activeNav === "home" && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#146c60]" />
                )}
                Trang chủ
              </span>
            </button>

            <Link
              to="/tra-cuu"
              onClick={() => setActiveNav("lookup")}
              className="relative px-3.5 py-1.5 rounded-full text-[13.5px] font-semibold transition-colors whitespace-nowrap"
            >
              {activeNav === "lookup" && (
                <motion.span
                  layoutId="navbar-active-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full border-[1.5px] border-[#146c60]"
                />
              )}
              <span
                className={`relative z-10 ${
                  activeNav === "lookup"
                    ? "font-bold text-[#146c60]"
                    : "text-slate-600 hover:text-[#146c60]"
                }`}
              >
                Tra cứu tiến độ
              </span>
            </Link>

            <button
              type="button"
              onClick={() => {
                setActiveNav("warranty");
                setLookupMode("WARRANTY");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="relative px-3.5 py-1.5 rounded-full text-[13.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              {activeNav === "warranty" && (
                <motion.span
                  layoutId="navbar-active-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full border-[1.5px] border-[#146c60]"
                />
              )}
              <span
                className={`relative z-10 inline-flex items-center gap-1.5 ${
                  activeNav === "warranty"
                    ? "font-bold text-[#146c60]"
                    : "text-slate-600 hover:text-[#146c60]"
                }`}
              >
                {activeNav === "warranty" && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#146c60]" />
                )}
                Kiểm tra bảo hành
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveNav("pricing");
                scrollToSection("bang-gia-chi-tiet");
              }}
              className="relative px-3.5 py-1.5 rounded-full text-[13.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              {activeNav === "pricing" && (
                <motion.span
                  layoutId="navbar-active-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full border-[1.5px] border-[#146c60]"
                />
              )}
              <span
                className={`relative z-10 ${
                  activeNav === "pricing"
                    ? "font-bold text-[#146c60]"
                    : "text-slate-600 hover:text-[#146c60]"
                }`}
              >
                Bảng giá dịch vụ
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveNav("branches");
                scrollToSection("he-thong-chi-nhanh");
              }}
              className="relative px-3.5 py-1.5 rounded-full text-[13.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              {activeNav === "branches" && (
                <motion.span
                  layoutId="navbar-active-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full border-[1.5px] border-[#146c60]"
                />
              )}
              <span
                className={`relative z-10 ${
                  activeNav === "branches"
                    ? "font-bold text-[#146c60]"
                    : "text-slate-600 hover:text-[#146c60]"
                }`}
              >
                Hệ thống chi nhánh
              </span>
            </button>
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

      {/* ==================== HERO SECTION (2 COLUMNS) ==================== */}
      <section className="w-full pt-7 pb-8 sm:pt-9 sm:pb-10 bg-white">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 xl:gap-8 items-start">
            {/* LEFT COLUMN (6 cols) */}
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              className="lg:col-span-6 space-y-5"
            >
              <motion.div variants={fadeUpVariants} className="space-y-3.5">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-teal-300 text-[#146c60] text-xs font-bold">
                  <Sparkles size={14} className="text-[#c84b11] shrink-0" />
                  <span>Chuẩn hóa quy trình sửa chữa thiết bị công nghệ</span>
                </div>

                <div className="space-y-1.5">
                  <h1 className="text-3xl sm:text-[38px] font-extrabold text-slate-900 leading-[1.15] tracking-tight">
                    Sửa chữa thiết bị công nghệ
                  </h1>
                  <p className="text-lg sm:text-[22px] font-extrabold leading-snug bg-gradient-to-r from-[#146c60] via-[#0d9488] to-[#c84b11] bg-clip-text text-transparent">
                    Minh bạch • Chuyên nghiệp • Bảo hành điện tử
                  </p>
                </div>

                <p className="text-[14.5px] sm:text-[15px] text-slate-600 leading-relaxed max-w-xl">
                  Tra cứu tiến độ trực tiếp, kiểm tra thời hạn bảo hành mọi lúc và đặt lịch sửa chữa{" "}
                  <span className="font-semibold text-slate-800 underline decoration-teal-400/70 decoration-2 underline-offset-4">
                    không cần tạo tài khoản
                  </span>
                  .
                </p>
              </motion.div>

              {/* INTERACTIVE LOOKUP CARD */}
              <motion.div
                variants={fadeUpVariants}
                className="bg-white border-[1.5px] border-slate-300 shadow-sm rounded-2xl p-5 sm:p-6 relative overflow-hidden"
              >
                <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#146c60] via-[#0d9488] to-[#c84b11]" />

                <div className="grid grid-cols-2 p-1 rounded-xl bg-white border border-slate-300 mb-5">
                  <button
                    type="button"
                    onClick={() => setLookupMode("TICKET")}
                    className="relative py-2.5 px-3 text-xs sm:text-[13.5px] font-bold rounded-lg transition-colors cursor-pointer"
                  >
                    {lookupMode === "TICKET" && (
                      <motion.span
                        layoutId="hero-lookup-tab"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        className="absolute inset-0 bg-gradient-to-r from-[#146c60] to-[#0d9488] rounded-lg shadow-sm"
                      />
                    )}
                    <span
                      className={`relative z-10 ${
                        lookupMode === "TICKET" ? "text-white" : "text-slate-700"
                      }`}
                    >
                      Tra cứu Phiếu sửa chữa
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setLookupMode("WARRANTY")}
                    className="relative py-2.5 px-3 text-xs sm:text-[13.5px] font-bold rounded-lg transition-colors cursor-pointer"
                  >
                    {lookupMode === "WARRANTY" && (
                      <motion.span
                        layoutId="hero-lookup-tab"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        className="absolute inset-0 bg-gradient-to-r from-[#146c60] to-[#0d9488] rounded-lg shadow-sm"
                      />
                    )}
                    <span
                      className={`relative z-10 ${
                        lookupMode === "WARRANTY" ? "text-white" : "text-slate-700"
                      }`}
                    >
                      Kiểm tra Bảo hành / QR Hộ chiếu
                    </span>
                  </button>
                </div>

                <form onSubmit={handleHeroLookup} noValidate className="space-y-4">
                  <AnimatePresence mode="wait">
                    {lookupMode === "TICKET" ? (
                      <motion.div
                        key="ticket-fields"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.16 }}
                        className="grid grid-cols-1 sm:grid-cols-2 gap-3.5"
                      >
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1.5">
                            Mã phiếu sửa chữa
                          </label>
                          <input
                            type="text"
                            value={ticketCode}
                            onChange={(e) => setTicketCode(e.target.value)}
                            placeholder="Ví dụ: SC-2026-0418..."
                            className="w-full h-11 px-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#146c60] focus:ring-3 focus:ring-[#146c60]/15 outline-none transition-all"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1.5">
                            4 số cuối Số điện thoại
                          </label>
                          <input
                            type="text"
                            inputMode="numeric"
                            maxLength={4}
                            value={phoneLast4}
                            onChange={(e) => setPhoneLast4(e.target.value.replace(/\D/g, ""))}
                            placeholder="Ví dụ: 8899..."
                            className="w-full h-11 px-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#146c60] focus:ring-3 focus:ring-[#146c60]/15 outline-none transition-all"
                          />
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="warranty-fields"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.16 }}
                      >
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Số IMEI / Serial Number hoặc Mã QR Hộ chiếu thiết bị
                        </label>
                        <input
                          type="text"
                          value={serialCode}
                          onChange={(e) => setSerialCode(e.target.value)}
                          placeholder="Ví dụ: 359402110988942 hoặc QR-RH-2026..."
                          className="w-full h-11 px-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#146c60] focus:ring-3 focus:ring-[#146c60]/15 outline-none transition-all"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <motion.button
                      whileTap={{ scale: 0.98 }}
                      type="submit"
                      className="h-11 px-5 rounded-xl bg-[#c84b11] hover:bg-[#b03f0c] text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-md shadow-orange-700/25 transition-colors cursor-pointer"
                    >
                      Tra cứu ngay
                      <ArrowRight size={16} />
                    </motion.button>

                    <motion.button
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.98 }}
                      type="button"
                      onClick={() => setShowQrScanner(true)}
                      className="h-11 px-5 rounded-xl bg-white hover:bg-teal-50/50 text-[#0f4c43] font-bold text-sm border border-teal-300 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <QrCode size={16} className="text-[#146c60]" />
                      Quét mã QR
                    </motion.button>
                  </div>

                  <p className="text-xs text-slate-500 pt-0.5">
                    Nhập mã phiếu trên biên nhận hoặc quét mã QR dán trên máy để xem tiến độ tức
                    thì.
                  </p>
                </form>
              </motion.div>

              {/* 3 TRUST METRICS */}
              <motion.div
                variants={fadeUpVariants}
                className="grid grid-cols-3 gap-2.5 sm:gap-4 pt-1"
              >
                <div className="bg-white border-[1.5px] border-slate-300 rounded-xl p-3 flex items-center gap-2.5 shadow-2xs">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-teal-500 to-emerald-600 text-white flex items-center justify-center shrink-0">
                    <CheckCircle2 size={18} />
                  </div>
                  <div>
                    <div className="text-sm sm:text-base font-extrabold text-slate-900 leading-tight">
                      45.000+
                    </div>
                    <div className="text-[11px] text-slate-500">Thiết bị hoàn thành</div>
                  </div>
                </div>

                <div className="bg-white border-[1.5px] border-slate-300 rounded-xl p-3 flex items-center gap-2.5 shadow-2xs">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center shrink-0">
                    <Star size={18} />
                  </div>
                  <div>
                    <div className="text-sm sm:text-base font-extrabold text-slate-900 leading-tight">
                      98.6%
                    </div>
                    <div className="text-[11px] text-slate-500">Hài lòng</div>
                  </div>
                </div>

                <div className="bg-white border-[1.5px] border-slate-300 rounded-xl p-3 flex items-center gap-2.5 shadow-2xs">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-sky-500 to-indigo-600 text-white flex items-center justify-center shrink-0">
                    <Camera size={18} />
                  </div>
                  <div>
                    <div className="text-sm sm:text-base font-extrabold text-slate-900 leading-tight">
                      100%
                    </div>
                    <div className="text-[11px] text-slate-500">Minh bạch linh kiện</div>
                  </div>
                </div>
              </motion.div>
            </motion.div>

            {/* RIGHT COLUMN: 5-STEP TRANSPARENT PROCESS CARD (6 cols) */}
            <motion.div
              variants={fadeUpVariants}
              initial="hidden"
              animate="visible"
              className="lg:col-span-6 bg-white border-[1.5px] border-slate-300 shadow-sm rounded-2xl p-5 sm:p-6 relative overflow-hidden"
            >
              <div className="flex items-center justify-between gap-2 mb-4">
                <h2 className="text-sm sm:text-[15px] font-extrabold uppercase tracking-wide text-slate-900">
                  QUY TRÌNH SỬA CHỮA MINH BẠCH 5 BƯỚC TẠI REPAIRHUB
                </h2>
                <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold px-3 py-1 rounded-full bg-white text-[#146c60] border border-teal-300 whitespace-nowrap shrink-0">
                  ISO 9001:2015
                </span>
              </div>

              <div className="space-y-3">
                {WORKFLOW_STEPS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <motion.div
                      key={item.step}
                      whileHover={{ x: 4 }}
                      transition={{ type: "spring", stiffness: 350, damping: 25 }}
                      className="bg-white border border-slate-300 hover:border-[#146c60] flex items-start justify-between gap-3.5 p-3.5 rounded-xl transition-colors"
                    >
                      <div className="flex items-start gap-3.5">
                        <div
                          className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${item.iconBg}`}
                        >
                          <Icon size={18} />
                        </div>
                        <div>
                          <h3 className="text-[14px] font-bold text-slate-900">{item.title}</h3>
                          <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                            {item.description}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`text-[11px] font-bold px-2.5 py-1 rounded-md shrink-0 whitespace-nowrap ${item.badgeClass}`}
                      >
                        {item.step}
                      </span>
                    </motion.div>
                  );
                })}
              </div>

              <div className="mt-4 px-3.5 py-2.5 rounded-xl bg-white border border-orange-300 flex items-center gap-2 text-[11.5px] font-medium text-slate-800">
                <Award size={16} className="text-[#c84b11] shrink-0" />
                <span>
                  <strong className="font-extrabold text-[#9a3412]">CAM KẾT:</strong> 100% linh
                  kiện chính hãng • Bảo hành điện tử toàn chuỗi • Không tráo đồ • Xem camera trực
                  tiếp.
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ==================== 3-COLUMN UTILITY ROW ==================== */}
      <section id="he-thong-chi-nhanh" className="w-full pb-14 bg-white">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* CARD 1: ĐẶT LỊCH SỬA CHỮA NHANH */}
            <motion.div
              variants={fadeUpVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="bg-white rounded-2xl p-5 sm:p-6 flex flex-col justify-between border-[1.5px] border-slate-300 border-t-4 border-t-[#c84b11] shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-extrabold text-slate-900">
                    Đặt lịch sửa chữa nhanh (Online)
                  </h2>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-orange-50 text-[#c84b11] border border-orange-200 whitespace-nowrap">
                    Ưu tiên quầy VIP
                  </span>
                </div>

                <form onSubmit={handleQuickBooking} className="space-y-3" noValidate>
                  <input
                    type="text"
                    value={bookingNamePhone}
                    onChange={(e) => setBookingNamePhone(e.target.value)}
                    placeholder="Họ tên & Số điện thoại..."
                    className="w-full h-10 px-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#146c60] focus:ring-2 focus:ring-[#146c60]/15 outline-none"
                  />

                  <div className="relative">
                    <select
                      value={bookingDevice}
                      onChange={(e) => setBookingDevice(e.target.value)}
                      className="w-full h-10 px-3.5 pr-9 rounded-xl border border-slate-300 text-sm text-slate-700 bg-white appearance-none focus:border-[#146c60] focus:ring-2 focus:ring-[#146c60]/15 outline-none"
                    >
                      <option value="">Chọn loại thiết bị (Laptop, Smartphone, Tablet...)</option>
                      <option value="Smartphone (iPhone / Samsung / Xiaomi...)">
                        Smartphone (iPhone / Samsung / Xiaomi...)
                      </option>
                      <option value="Laptop / MacBook">Laptop / MacBook</option>
                      <option value="Tablet (iPad / Galaxy Tab)">Tablet (iPad / Galaxy Tab)</option>
                      <option value="Thiết bị đeo / Phụ kiện">Thiết bị đeo / Phụ kiện</option>
                    </select>
                    <ChevronDown
                      size={16}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                    />
                  </div>

                  <div className="relative">
                    <select
                      value={bookingBranch}
                      onChange={(e) => setBookingBranch(e.target.value)}
                      className="w-full h-10 px-3.5 pr-9 rounded-xl border border-slate-300 text-sm text-slate-700 bg-white appearance-none focus:border-[#146c60] focus:ring-2 focus:ring-[#146c60]/15 outline-none"
                    >
                      <option value="">Chọn chi nhánh (Hà Đông, Cầu Giấy...)</option>
                      <option value="Hà Đông - 124 Nguyễn Trãi">
                        Chi nhánh 1: 124 Nguyễn Trãi, Hà Đông
                      </option>
                      <option value="Cầu Giấy - 85 Cầu Giấy">
                        Chi nhánh 2: 85 Cầu Giấy, Cầu Giấy
                      </option>
                    </select>
                    <ChevronDown
                      size={16}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                    />
                  </div>

                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    className="w-full h-11 mt-1 rounded-xl bg-gradient-to-r from-[#d45215] to-[#b8400b] hover:from-[#e05a1b] hover:to-[#c84b11] text-white font-bold text-sm shadow-md shadow-orange-700/25 transition-all cursor-pointer"
                  >
                    Đặt lịch sửa ngay
                  </motion.button>
                </form>
              </div>
            </motion.div>

            {/* CARD 2: BẢNG GIÁ DỊCH VỤ THAM KHẢO */}
            <motion.div
              variants={fadeUpVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="bg-white rounded-2xl p-5 sm:p-6 flex flex-col justify-between border-[1.5px] border-slate-300 border-t-4 border-t-[#146c60] shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-extrabold text-slate-900">
                    Bảng giá Dịch vụ Tham khảo
                  </h2>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-teal-50 text-[#146c60] border border-teal-200 whitespace-nowrap">
                    Đã gồm công
                  </span>
                </div>

                <div className="space-y-2.5">
                  {QUICK_PRICE_LIST.map((row) => (
                    <div
                      key={row.service}
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-[13.5px]"
                    >
                      <span className="text-slate-700 font-medium">{row.service}</span>
                      <strong className={`font-extrabold ${row.tagColor}`}>{row.price}</strong>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setActiveNav("pricing");
                  scrollToSection("bang-gia-chi-tiet");
                }}
                className="mt-4 inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-bold text-[#146c60] hover:text-[#c84b11] transition-colors cursor-pointer"
              >
                Xem bảng giá chi tiết cho từng dòng máy
                <ArrowRight size={14} />
              </button>
            </motion.div>

            {/* CARD 3: HỆ THỐNG CHI NHÁNH REPAIRHUB */}
            <motion.div
              variants={fadeUpVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="bg-white rounded-2xl p-5 sm:p-6 flex flex-col justify-between border-[1.5px] border-slate-300 border-t-4 border-t-[#1d6fa5] shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-extrabold text-slate-900">
                    Hệ thống Chi nhánh RepairHub
                  </h2>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 whitespace-nowrap">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    Đang mở cửa
                  </span>
                </div>

                <div className="grid grid-cols-12 gap-3 items-center">
                  <div className="col-span-7 space-y-3 text-xs leading-relaxed">
                    <div className="flex items-start gap-2">
                      <MapPin size={15} className="text-[#146c60] shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-slate-900 block">Chi nhánh 1:</strong>
                        <span className="text-slate-600">
                          124 Nguyễn Trãi, Hà Đông, Hà Nội
                        </span>
                        <span className="block text-[#146c60] font-semibold">
                          (Hotline: 1900 6868)
                        </span>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <MapPin size={15} className="text-[#c84b11] shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-slate-900 block">Chi nhánh 2:</strong>
                        <span className="text-slate-600">
                          85 Cầu Giấy, Quan Hoa, Cầu Giấy, Hà Nội
                        </span>
                        <span className="block text-[#c84b11] font-semibold">
                          (Hotline: 1900 6868)
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="col-span-5 h-32 rounded-xl bg-gradient-to-br from-teal-100/70 via-emerald-50 to-sky-100/70 border border-teal-200 relative overflow-hidden p-2.5 flex flex-col justify-between">
                    <div
                      className="absolute inset-0 opacity-35"
                      style={{
                        backgroundImage:
                          "radial-gradient(#146c60 1px, transparent 1px), linear-gradient(to right, #99f6e4 1px, transparent 1px)",
                        backgroundSize: "16px 16px, 32px 32px",
                      }}
                    />
                    <div className="relative z-10 flex items-center gap-1.5 bg-white px-2 py-1 rounded-md shadow-xs border border-orange-200 w-fit">
                      <span className="w-2 h-2 rounded-full bg-[#c84b11] animate-ping" />
                      <span className="text-[10px] font-bold text-slate-800">Cầu Giấy</span>
                    </div>
                    <div className="relative z-10 self-end flex items-center gap-1.5 bg-white px-2 py-1 rounded-md shadow-xs border border-teal-200 w-fit">
                      <span className="w-2 h-2 rounded-full bg-[#146c60]" />
                      <span className="text-[10px] font-bold text-slate-800">Hà Đông</span>
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  toast.info(
                    "Định vị chi nhánh gần nhất",
                    "Chi nhánh 124 Nguyễn Trãi & 85 Cầu Giấy đang mở cửa (08:00 - 21:00).",
                  )
                }
                className="w-full h-10 mt-4 rounded-xl border border-teal-300 bg-white hover:bg-[#146c60] text-[#0f4c43] hover:text-white font-bold text-xs sm:text-[13px] transition-all cursor-pointer"
              >
                Tìm chi nhánh gần bạn
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ==================== BẢNG GIÁ CHI TIẾT THEO DÒNG THIẾT BỊ ==================== */}
      <section id="bang-gia-chi-tiet" className="w-full py-16 bg-white border-t border-slate-200">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <span className="inline-block text-xs font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-md bg-teal-50 text-[#146c60] border border-teal-200">
                MINH BẠCH CHI PHÍ NIÊM YẾT
              </span>
              <h2 className="text-2xl sm:text-[28px] font-extrabold text-slate-900 mt-2 tracking-tight">
                Bảng giá sửa chữa &amp; thay thế linh kiện tiêu chuẩn
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Giá đã bao gồm công tháo lắp, kiểm định QC 12 bước và bảo hành điện tử toàn quốc.
              </p>
            </div>

            <div className="inline-flex p-1.5 rounded-xl bg-white border-[1.5px] border-slate-300 self-start">
              {(
                [
                  { id: "SMARTPHONE", label: "Điện thoại", icon: Smartphone },
                  { id: "LAPTOP", label: "Laptop / MacBook", icon: Laptop },
                  { id: "TABLET", label: "Máy tính bảng", icon: Tablet },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPriceCategory(tab.id)}
                    className="relative px-4 py-2 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    {priceCategory === tab.id && (
                      <motion.span
                        layoutId="pricing-category-pill"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        className="absolute inset-0 bg-gradient-to-r from-[#146c60] to-[#0d9488] rounded-lg shadow-sm"
                      />
                    )}
                    <Icon
                      size={15}
                      className={`relative z-10 ${
                        priceCategory === tab.id ? "text-white" : "text-slate-600"
                      }`}
                    />
                    <span
                      className={`relative z-10 ${
                        priceCategory === tab.id ? "text-white" : "text-slate-700"
                      }`}
                    >
                      {tab.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={priceCategory}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.18 }}
              className="rounded-2xl border-[1.5px] border-slate-300 overflow-hidden shadow-sm bg-white"
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gradient-to-r from-[#0f4c43] to-[#146c60] text-[11.5px] font-extrabold uppercase tracking-wider text-white">
                      <th className="py-3.5 px-5">Hạng mục dịch vụ</th>
                      <th className="py-3.5 px-4">Thời gian xử lý</th>
                      <th className="py-3.5 px-4">Bảo hành điện tử</th>
                      <th className="py-3.5 px-4">Chi phí trọn gói</th>
                      <th className="py-3.5 px-5 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm bg-white">
                    {DETAILED_PRICING[priceCategory].map((item) => (
                      <tr key={item.name} className="hover:bg-teal-50/35 transition-colors">
                        <td className="py-4 px-5 font-bold text-slate-900">{item.name}</td>
                        <td className="py-4 px-4 text-slate-600">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white text-[#146c60] border border-teal-300 px-2.5 py-1 rounded-md">
                            <Clock size={13} />
                            {item.duration}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-slate-700 font-semibold">{item.warranty}</td>
                        <td className="py-4 px-4 font-extrabold text-[#c84b11]">{item.price}</td>
                        <td className="py-4 px-5 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setBookingDevice(
                                priceCategory === "SMARTPHONE"
                                  ? "Smartphone (iPhone / Samsung / Xiaomi...)"
                                  : priceCategory === "LAPTOP"
                                    ? "Laptop / MacBook"
                                    : "Tablet (iPad / Galaxy Tab)",
                              );
                              scrollToSection("he-thong-chi-nhanh");
                              toast.info(
                                "Đã chọn hạng mục",
                                `Điền họ tên & SĐT để đặt lịch "${item.name}".`,
                              );
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-orange-300 hover:bg-[#c84b11] text-[#c84b11] hover:text-white text-xs font-bold transition-colors cursor-pointer"
                          >
                            Đặt lịch <ArrowRight size={13} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* ==================== ĐẶC QUYỀN KHÁCH HÀNG ENTERPRISE ==================== */}
      <section className="w-full py-16 bg-white border-t border-slate-200">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="inline-block text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-white text-[#c84b11] border border-orange-300">
              TIÊU CHUẨN ENTERPRISE
            </span>
            <h2 className="text-2xl sm:text-[28px] font-extrabold text-slate-900 mt-2.5 tracking-tight">
              Đặc quyền khách hàng tại RepairHub
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Số hóa toàn bộ vòng đời sửa chữa giúp bạn hoàn toàn an tâm khi gửi gắm thiết bị công
              nghệ giá trị cao.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {ENTERPRISE_PERKS.map((card) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.title}
                  whileHover={{ y: -5 }}
                  className={`bg-white rounded-2xl p-5 border-[1.5px] border-slate-300 shadow-sm transition-colors ${card.cardAccent}`}
                >
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 shadow-md ${card.iconBox}`}
                  >
                    <Icon size={20} />
                  </div>
                  <h3 className="text-[15px] font-extrabold text-slate-900 mb-1.5">{card.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{card.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== CÂU HỎI THƯỜNG GẶP (ACCORDION) ==================== */}
      <section className="w-full py-16 bg-white border-t border-slate-200">
        <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <span className="inline-block text-xs font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-md bg-white text-[#146c60] border border-teal-300">
              GIẢI ĐÁP NHANH
            </span>
            <h2 className="text-2xl font-extrabold text-slate-900 mt-2">
              Câu hỏi thường gặp khi gửi sửa thiết bị
            </h2>
          </div>

          <div className="space-y-3">
            {FAQ_ITEMS.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div
                  key={faq.q}
                  className={`rounded-2xl border-[1.5px] transition-colors overflow-hidden bg-white ${
                    isOpen
                      ? "border-[#146c60] shadow-xs"
                      : "border-slate-300 hover:border-slate-400"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-bold text-sm text-slate-900 hover:text-[#146c60] transition-colors cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      size={18}
                      className={`shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-[#146c60]" : "text-slate-400"
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-4 text-xs sm:text-[13.5px] text-slate-600 leading-relaxed border-t border-slate-200 pt-3">
                          {faq.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== FOOTER ==================== */}
      <footer className="w-full rh-footer-dark text-slate-300 pt-12 pb-8">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-white/10">
            <div className="md:col-span-2 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl rh-logo-badge text-white flex items-center justify-center">
                  <Wrench size={18} />
                </div>
                <span className="text-base font-extrabold text-white tracking-tight">
                  REPAIRHUB ENTERPRISE
                </span>
              </div>
              <p className="text-xs text-slate-400 max-w-md leading-relaxed">
                Hệ thống quản lý vận hành trung tâm sửa chữa &amp; bảo hành điện tử minh bạch. Kết
                nối trực tiếp kỹ thuật viên và khách hàng theo thời gian thực.
              </p>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-bold text-amber-400">
                <Phone size={14} /> Tổng đài hỗ trợ 24/7: 1900 6868
              </div>
            </div>

            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-white mb-3">
                Dịch vụ khách hàng
              </h3>
              <ul className="space-y-2 text-xs text-slate-400">
                <li>
                  <Link to="/tra-cuu" className="hover:text-teal-300 transition-colors">
                    Tra cứu tiến độ phiếu sửa
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection("bang-gia-chi-tiet")}
                    className="hover:text-teal-300 transition-colors cursor-pointer"
                  >
                    Bảng giá dịch vụ niêm yết
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection("he-thong-chi-nhanh")}
                    className="hover:text-teal-300 transition-colors cursor-pointer"
                  >
                    Đặt lịch sửa chữa trực tuyến
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-white mb-3">
                Giờ làm việc toàn chuỗi
              </h3>
              <ul className="space-y-2 text-xs text-slate-400">
                <li>Thứ 2 - Thứ 7: 08:00 - 21:00</li>
                <li>Chủ nhật &amp; Ngày lễ: 08:30 - 19:30</li>
                <li>
                  <Link to="/login" className="text-teal-400 hover:underline font-semibold">
                    Đăng nhập Cổng nội bộ →
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
            <p>© {new Date().getFullYear()} RepairHub Enterprise. Bảo lưu mọi quyền.</p>
            <div className="flex items-center gap-5">
              <span>Chính sách bảo hành</span>
              <span>Bảo mật dữ liệu thiết bị</span>
            </div>
          </div>
        </div>
      </footer>

      {/* ==================== MODAL QUÉT MÃ QR HỘ CHIẾU ==================== */}
      <AnimatePresence>
        {showQrScanner && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-300"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 font-extrabold text-slate-900 text-base">
                  <QrCode size={18} className="text-[#146c60]" />
                  Quét mã QR Hộ chiếu / Biên nhận
                </div>
                <button
                  type="button"
                  onClick={() => setShowQrScanner(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="aspect-square rounded-2xl bg-slate-900 relative overflow-hidden flex flex-col items-center justify-center p-6 text-center mb-4">
                <div className="w-44 h-44 border-2 border-teal-400 rounded-2xl relative flex items-center justify-center">
                  <motion.div
                    animate={{ y: [-70, 70, -70] }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                    className="w-40 h-0.5 bg-teal-400 shadow-[0_0_12px_#2dd4bf]"
                  />
                  <Search size={28} className="text-teal-300/70" />
                </div>
                <p className="text-xs text-slate-300 mt-4">
                  Đưa mã QR trên biên nhận hoặc tem dán sau lưng máy vào khung quét
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowQrScanner(false);
                  navigate("/tra-cuu");
                }}
                className="w-full h-10 rounded-xl rh-btn-teal text-white font-bold text-xs cursor-pointer"
              >
                Chuyển sang nhập mã thủ công
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}