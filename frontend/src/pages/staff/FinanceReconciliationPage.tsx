import { useMemo, useState } from "react";
import {
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  FileSpreadsheet,
  QrCode,
  RefreshCw,
  Search,
  Wallet,
} from "lucide-react";

type PaymentMethod = "VIETQR" | "CASH" | "BANK_TRANSFER";
type ReconStatus = "MATCHED" | "PENDING" | "MISMATCH";

interface FinanceTransaction {
  id: string;
  txCode: string;
  ticketCode: string;
  customerName: string;
  branchName: string;
  method: PaymentMethod;
  amount: number;
  status: ReconStatus;
  paidAt: string;
  note: string;
}

interface BranchFinanceSummary {
  branchName: string;
  tier: "MASTER_HUB" | "BRANCH";
  recordedRevenue: number;
  vietQrCollected: number;
  cashCollected: number;
  pendingAmount: number;
  reconRate: string;
}

const INITIAL_TRANSACTIONS: FinanceTransaction[] = [
  {
    id: "tx-1",
    txCode: "VQR-20261217-0930",
    ticketCode: "SC-2026-0412",
    customerName: "Nguyễn Minh Tuấn",
    branchName: "Chi nhánh Hà Đông",
    method: "VIETQR",
    amount: 4450000,
    status: "MATCHED",
    paidAt: "17/12/2026 09:30",
    note: "Tự động gạch nợ qua VietQR Webhook",
  },
  {
    id: "tx-2",
    txCode: "VQR-20261217-1052",
    ticketCode: "SC-2026-0428",
    customerName: "Nguyễn Minh Tuấn",
    branchName: "Chi nhánh Hà Đông",
    method: "VIETQR",
    amount: 4450000,
    status: "PENDING",
    paidAt: "17/12/2026 10:52",
    note: "Đang chờ đối chiếu sao kê ngân hàng ca sáng",
  },
  {
    id: "tx-3",
    txCode: "CASH-20261217-014",
    ticketCode: "SC-2026-0398",
    customerName: "Lê Hoàng Long",
    branchName: "Chi nhánh Đống Đa",
    method: "CASH",
    amount: 850000,
    status: "MATCHED",
    paidAt: "17/12/2026 11:05",
    note: "Đã bàn giao tiền mặt vào két trạm Đống Đa",
  },
  {
    id: "tx-4",
    txCode: "BNK-20261217-009",
    ticketCode: "SC-2026-0421",
    customerName: "Trần Thị Lan Anh",
    branchName: "Chi nhánh Cầu Giấy (Master Hub)",
    method: "BANK_TRANSFER",
    amount: 2800000,
    status: "MISMATCH",
    paidAt: "17/12/2026 11:40",
    note: "Khách chuyển thiếu 50.000đ phí kiểm tra, cần xác nhận lại",
  },
  {
    id: "tx-5",
    txCode: "VQR-20261216-1820",
    ticketCode: "SC-2026-0418",
    customerName: "Phạm Gia Huy",
    branchName: "Chi nhánh Thanh Xuân",
    method: "VIETQR",
    amount: 6800000,
    status: "PENDING",
    paidAt: "16/12/2026 18:20",
    note: "Đã đặt cọc linh kiện màn hình, chờ quyết toán cuối",
  },
];

const BRANCH_FINANCE: BranchFinanceSummary[] = [
  {
    branchName: "Chi nhánh Hà Đông",
    tier: "BRANCH",
    recordedRevenue: 438000000,
    vietQrCollected: 312000000,
    cashCollected: 117100000,
    pendingAmount: 8900000,
    reconRate: "98.0%",
  },
  {
    branchName: "Chi nhánh Cầu Giấy (Master Hub)",
    tier: "MASTER_HUB",
    recordedRevenue: 486500000,
    vietQrCollected: 354000000,
    cashCollected: 120500000,
    pendingAmount: 12000000,
    reconRate: "97.5%",
  },
  {
    branchName: "Chi nhánh Đống Đa",
    tier: "BRANCH",
    recordedRevenue: 204000000,
    vietQrCollected: 138000000,
    cashCollected: 61500000,
    pendingAmount: 4500000,
    reconRate: "97.8%",
  },
  {
    branchName: "Chi nhánh Thanh Xuân",
    tier: "BRANCH",
    recordedRevenue: 120000000,
    vietQrCollected: 76000000,
    cashCollected: 37200000,
    pendingAmount: 6800000,
    reconRate: "94.3%",
  },
];

function formatVnd(amount: number) {
  return amount.toLocaleString("vi-VN") + " đ";
}

function renderMethodBadge(method: PaymentMethod) {
  if (method === "VIETQR") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-bold bg-teal-50 text-[#146c60] border border-teal-200 whitespace-nowrap">
        <QrCode size={12} /> VietQR
      </span>
    );
  }
  if (method === "CASH") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
        <Wallet size={12} /> Tiền mặt
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-bold bg-sky-50 text-sky-700 border border-sky-200 whitespace-nowrap">
      <CreditCard size={12} /> Chuyển khoản
    </span>
  );
}

function renderStatusBadge(status: ReconStatus) {
  if (status === "MATCHED") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
        <CheckCircle2 size={12} /> Đã đối soát
      </span>
    );
  }
  if (status === "PENDING") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-[#c84b11] border border-amber-200 whitespace-nowrap">
        <Clock size={12} /> Chờ đối soát
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-50 text-red-700 border border-red-200 whitespace-nowrap">
      Lệch số tiền
    </span>
  );
}

export default function FinanceReconciliationPage() {
  const [activeTab, setActiveTab] = useState<"TRANSACTIONS" | "BRANCHES">("TRANSACTIONS");
  const [transactions, setTransactions] = useState<FinanceTransaction[]>(INITIAL_TRANSACTIONS);
  const [keyword, setKeyword] = useState("");
  const [methodFilter, setMethodFilter] = useState<"ALL" | PaymentMethod>("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | ReconStatus>("ALL");
  const [syncing, setSyncing] = useState(false);

  const filteredTx = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return transactions.filter((tx) => {
      const matchMethod = methodFilter === "ALL" || tx.method === methodFilter;
      const matchStatus = statusFilter === "ALL" || tx.status === statusFilter;
      const matchQuery =
        !q ||
        tx.txCode.toLowerCase().includes(q) ||
        tx.ticketCode.toLowerCase().includes(q) ||
        tx.customerName.toLowerCase().includes(q) ||
        tx.branchName.toLowerCase().includes(q);
      return matchMethod && matchStatus && matchQuery;
    });
  }, [transactions, keyword, methodFilter, statusFilter]);

  const summary = useMemo(() => {
    const totalAmount = transactions.reduce((acc, t) => acc + t.amount, 0);
    const matchedAmount = transactions
      .filter((t) => t.status === "MATCHED")
      .reduce((acc, t) => acc + t.amount, 0);
    const pendingAmount = transactions
      .filter((t) => t.status === "PENDING")
      .reduce((acc, t) => acc + t.amount, 0);
    const mismatchCount = transactions.filter((t) => t.status === "MISMATCH").length;
    return { totalAmount, matchedAmount, pendingAmount, mismatchCount };
  }, [transactions]);

  function handleReconcileOne(id: string) {
    setTransactions((prev) =>
      prev.map((tx) =>
        tx.id === id
          ? {
              ...tx,
              status: "MATCHED",
              note: "Đã xác nhận đối soát & gạch nợ phiếu sửa chữa",
            }
          : tx,
      ),
    );
  }

  function handleSyncVietQr() {
    setSyncing(true);
    window.setTimeout(() => {
      setTransactions((prev) =>
        prev.map((tx) =>
          tx.method === "VIETQR" && tx.status === "PENDING"
            ? {
                ...tx,
                status: "MATCHED",
                note: "Khớp lệnh tự động qua đối soát VietQR",
              }
            : tx,
        ),
      );
      setSyncing(false);
    }, 350);
  }

  return (
    <div className="space-y-4">
      {/* KPI STRIP */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Tổng phát sinh đối soát
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1.5">
            {formatVnd(summary.totalAmount)}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {transactions.length} giao dịch ghi nhận
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Đã đối soát &amp; gạch nợ
          </div>
          <div className="text-2xl font-extrabold text-[#146c60] mt-1.5">
            {formatVnd(summary.matchedAmount)}
          </div>
          <div className="text-[11px] text-emerald-700 font-semibold mt-1">
            Đã đồng bộ vào sổ quỹ trạm
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Chờ đối soát VietQR / Trạm
          </div>
          <div className="text-2xl font-extrabold text-[#c84b11] mt-1.5">
            {formatVnd(summary.pendingAmount)}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Có thể chạy đối soát nhanh 1 chạm
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Giao dịch lệch / cần kiểm tra
          </div>
          <div className="text-2xl font-extrabold text-red-600 mt-1.5">
            {summary.mismatchCount} giao dịch
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Cần đối chiếu biên lai hoặc khách hàng
          </div>
        </div>
      </div>

      {/* TABS + FILTERS + SYNC BUTTON */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex p-1 rounded-lg bg-slate-100 border border-slate-200">
            <button
              type="button"
              onClick={() => setActiveTab("TRANSACTIONS")}
              className={`px-3.5 py-1.5 rounded-md text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                activeTab === "TRANSACTIONS"
                  ? "bg-white text-[#146c60] shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <QrCode size={14} />
              Giao dịch &amp; VietQR
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("BRANCHES")}
              className={`px-3.5 py-1.5 rounded-md text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                activeTab === "BRANCHES"
                  ? "bg-white text-[#146c60] shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <FileSpreadsheet size={14} />
              Tổng hợp theo chi nhánh
            </button>
          </div>

          {activeTab === "TRANSACTIONS" && (
            <>
              <div className="relative w-full sm:w-64">
                <Search
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Tìm mã GD, phiếu SC-..., khách hàng..."
                  className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-800 focus:bg-white focus:border-[#146c60] outline-none"
                />
              </div>

              <select
                value={methodFilter}
                onChange={(e) => setMethodFilter(e.target.value as "ALL" | PaymentMethod)}
                className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 outline-none focus:border-[#146c60]"
              >
                <option value="ALL">Mọi hình thức</option>
                <option value="VIETQR">VietQR</option>
                <option value="CASH">Tiền mặt</option>
                <option value="BANK_TRANSFER">Chuyển khoản</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as "ALL" | ReconStatus)}
                className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 outline-none focus:border-[#146c60]"
              >
                <option value="ALL">Mọi trạng thái</option>
                <option value="MATCHED">Đã đối soát</option>
                <option value="PENDING">Chờ đối soát</option>
                <option value="MISMATCH">Lệch số tiền</option>
              </select>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={handleSyncVietQr}
          disabled={syncing}
          className="h-9 px-3.5 rounded-lg bg-[#c84b11] hover:bg-[#b03f0c] text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer shadow-2xs self-start lg:self-auto"
        >
          <RefreshCw size={14} className={syncing ? "animate-spin" : ""} />
          <span>{syncing ? "Đang đối soát..." : "Đối soát VietQR chờ xử lý"}</span>
        </button>
      </div>

      {/* TAB 1: TRANSACTIONS TABLE */}
      {activeTab === "TRANSACTIONS" && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-[12.5px] font-extrabold uppercase tracking-wider text-slate-900 flex items-center gap-2">
              <CreditCard size={15} className="text-[#146c60]" />
              Bảng kê thanh toán &amp; đối soát phiếu sửa chữa
            </h2>
            <span className="text-xs text-slate-500 font-semibold">
              {filteredTx.length} giao dịch
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10.5px] font-bold uppercase text-slate-500">
                  <th className="py-3 px-4">Mã giao dịch &amp; Phiếu</th>
                  <th className="py-3 px-3">Khách hàng &amp; Trạm</th>
                  <th className="py-3 px-3">Hình thức</th>
                  <th className="py-3 px-3 text-right">Số tiền</th>
                  <th className="py-3 px-3">Trạng thái</th>
                  <th className="py-3 px-4 text-right">Đối soát</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTx.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-mono text-[11px] font-extrabold text-[#146c60]">
                        {tx.txCode}
                      </div>
                      <div className="text-[11px] font-mono text-slate-600 mt-0.5">
                        Phiếu #{tx.ticketCode} • {tx.paidAt}
                      </div>
                      <div className="text-[10.5px] text-slate-400 mt-0.5">{tx.note}</div>
                    </td>

                    <td className="py-3.5 px-3">
                      <div className="font-bold text-slate-900">{tx.customerName}</div>
                      <div className="text-[11px] text-slate-500">{tx.branchName}</div>
                    </td>

                    <td className="py-3.5 px-3">{renderMethodBadge(tx.method)}</td>

                    <td className="py-3.5 px-3 text-right font-extrabold text-slate-900">
                      {formatVnd(tx.amount)}
                    </td>

                    <td className="py-3.5 px-3">{renderStatusBadge(tx.status)}</td>

                    <td className="py-3.5 px-4 text-right">
                      {tx.status !== "MATCHED" ? (
                        <button
                          type="button"
                          onClick={() => handleReconcileOne(tx.id)}
                          className="px-2.5 py-1 rounded-lg bg-[#146c60] hover:bg-[#10584e] text-white text-[11px] font-bold cursor-pointer"
                        >
                          Xác nhận khớp
                        </button>
                      ) : (
                        <span className="text-[11px] font-semibold text-slate-400">
                          Đã khớp
                        </span>
                      )}
                    </td>
                  </tr>
                ))}

                {filteredTx.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-xs text-slate-500">
                      Không tìm thấy giao dịch phù hợp với bộ lọc.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: BRANCH RECONCILIATION SUMMARY */}
      {activeTab === "BRANCHES" && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-[12.5px] font-extrabold uppercase tracking-wider text-slate-900 flex items-center gap-2">
              <Building2 size={15} className="text-[#146c60]" />
              Đối soát doanh thu &amp; dòng tiền theo chi nhánh
            </h2>
            <span className="text-xs text-slate-500 font-semibold">4 chi nhánh / trạm</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10.5px] font-bold uppercase text-slate-500">
                  <th className="py-3 px-4">Chi nhánh / Trạm</th>
                  <th className="py-3 px-3 text-right">Doanh thu ghi nhận</th>
                  <th className="py-3 px-3 text-right">Thu VietQR</th>
                  <th className="py-3 px-3 text-right">Thu tiền mặt</th>
                  <th className="py-3 px-3 text-right">Chờ đối soát</th>
                  <th className="py-3 px-4 text-right">Tỷ lệ khớp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {BRANCH_FINANCE.map((b) => (
                  <tr key={b.branchName} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-slate-900">{b.branchName}</span>
                        {b.tier === "MASTER_HUB" && (
                          <span className="px-1.5 py-0.5 rounded bg-teal-50 border border-teal-200 text-[10px] font-extrabold text-[#146c60]">
                            MASTER HUB
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-3 text-right font-extrabold text-slate-900">
                      {formatVnd(b.recordedRevenue)}
                    </td>

                    <td className="py-3.5 px-3 text-right font-semibold text-[#146c60]">
                      {formatVnd(b.vietQrCollected)}
                    </td>

                    <td className="py-3.5 px-3 text-right font-semibold text-slate-700">
                      {formatVnd(b.cashCollected)}
                    </td>

                    <td className="py-3.5 px-3 text-right font-bold text-[#c84b11]">
                      {formatVnd(b.pendingAmount)}
                    </td>

                    <td className="py-3.5 px-4 text-right font-extrabold text-emerald-700">
                      {b.reconRate}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}