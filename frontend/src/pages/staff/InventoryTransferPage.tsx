import { FormEvent, useMemo, useState } from "react";
import {
  ArrowRightLeft,
  Building2,
  CheckCircle2,
  Package,
  Plus,
  Search,
  Truck,
  X,
} from "lucide-react";

type StockLevel = "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";
type TransferStatus = "PENDING" | "IN_TRANSIT" | "RECEIVED";

interface InventorySkuItem {
  id: string;
  sku: string;
  name: string;
  category: "Màn hình" | "Pin" | "Linh kiện / Bo mạch";
  branchName: string;
  onHand: number;
  minStock: number;
  unitPrice: number;
  status: StockLevel;
}

interface TransferOrder {
  id: string;
  code: string;
  sku: string;
  partName: string;
  fromBranch: string;
  toBranch: string;
  quantity: number;
  status: TransferStatus;
  createdAt: string;
  createdBy: string;
}

const BRANCH_LIST = [
  "Chi nhánh Cầu Giấy (Master Hub)",
  "Chi nhánh Hà Đông",
  "Chi nhánh Đống Đa",
  "Chi nhánh Thanh Xuân",
];

const INITIAL_INVENTORY: InventorySkuItem[] = [
  {
    id: "inv-1",
    sku: "LCD-IP13-OLED",
    name: "Màn hình OLED iPhone 13 chính hãng",
    category: "Màn hình",
    branchName: "Chi nhánh Cầu Giấy (Master Hub)",
    onHand: 18,
    minStock: 8,
    unitPrice: 2350000,
    status: "IN_STOCK",
  },
  {
    id: "inv-2",
    sku: "LCD-IP13-OLED-HD",
    name: "Màn hình OLED iPhone 13 chính hãng",
    category: "Màn hình",
    branchName: "Chi nhánh Hà Đông",
    onHand: 3,
    minStock: 6,
    unitPrice: 2350000,
    status: "LOW_STOCK",
  },
  {
    id: "inv-3",
    sku: "BAT-MBP-M2-14",
    name: "Pin zin MacBook Pro M2 14\"",
    category: "Pin",
    branchName: "Chi nhánh Cầu Giấy (Master Hub)",
    onHand: 11,
    minStock: 5,
    unitPrice: 2850000,
    status: "IN_STOCK",
  },
  {
    id: "inv-4",
    sku: "LCD-MBA-M1-13",
    name: "Cụm màn hình LCD MacBook Air M1 13\"",
    category: "Màn hình",
    branchName: "Chi nhánh Hà Đông",
    onHand: 0,
    minStock: 4,
    unitPrice: 5400000,
    status: "OUT_OF_STOCK",
  },
  {
    id: "inv-5",
    sku: "CHG-S24U-USBC",
    name: "Cụm chân sạc USB-C Galaxy S24 Ultra",
    category: "Linh kiện / Bo mạch",
    branchName: "Chi nhánh Đống Đa",
    onHand: 2,
    minStock: 5,
    unitPrice: 620000,
    status: "LOW_STOCK",
  },
  {
    id: "inv-6",
    sku: "BAT-IP15P-OEM",
    name: "Pin chuẩn iPhone 15 Pro",
    category: "Pin",
    branchName: "Chi nhánh Thanh Xuân",
    onHand: 2,
    minStock: 5,
    unitPrice: 1250000,
    status: "LOW_STOCK",
  },
];

const INITIAL_TRANSFERS: TransferOrder[] = [
  {
    id: "tr-1",
    code: "DC-2026-0084",
    sku: "LCD-MBA-M1-13",
    partName: "Cụm màn hình LCD MacBook Air M1 13\"",
    fromBranch: "Chi nhánh Cầu Giấy (Master Hub)",
    toBranch: "Chi nhánh Hà Đông",
    quantity: 3,
    status: "PENDING",
    createdAt: "17/12/2026 10:45",
    createdBy: "Đào Xuân Khánh",
  },
  {
    id: "tr-2",
    code: "DC-2026-0081",
    sku: "BAT-IP15P-OEM",
    partName: "Pin chuẩn iPhone 15 Pro",
    fromBranch: "Chi nhánh Cầu Giấy (Master Hub)",
    toBranch: "Chi nhánh Thanh Xuân",
    quantity: 5,
    status: "IN_TRANSIT",
    createdAt: "17/12/2026 08:20",
    createdBy: "Lê Thu Hà",
  },
  {
    id: "tr-3",
    code: "DC-2026-0076",
    sku: "LCD-IP13-OLED",
    partName: "Màn hình OLED iPhone 13 chính hãng",
    fromBranch: "Chi nhánh Cầu Giấy (Master Hub)",
    toBranch: "Chi nhánh Đống Đa",
    quantity: 6,
    status: "RECEIVED",
    createdAt: "15/12/2026 16:10",
    createdBy: "Trần Minh Đức",
  },
];

function formatVnd(amount: number) {
  return amount.toLocaleString("vi-VN") + " đ";
}

function renderStockBadge(status: StockLevel) {
  if (status === "IN_STOCK") {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10.5px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
        Đủ tồn
      </span>
    );
  }
  if (status === "LOW_STOCK") {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10.5px] font-bold bg-amber-50 text-[#c84b11] border border-amber-200 whitespace-nowrap">
        Sắp hết
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10.5px] font-bold bg-red-50 text-red-700 border border-red-200 whitespace-nowrap">
      Hết hàng
    </span>
  );
}

function renderTransferBadge(status: TransferStatus) {
  if (status === "RECEIVED") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
        <CheckCircle2 size={12} /> Đã nhập trạm
      </span>
    );
  }
  if (status === "IN_TRANSIT") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sky-50 text-sky-700 border border-sky-200 whitespace-nowrap">
        <Truck size={12} /> Đang giao liên trạm
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-[#c84b11] border border-amber-200 whitespace-nowrap">
      Chờ duyệt xuất
    </span>
  );
}

export default function InventoryTransferPage() {
  const [activeTab, setActiveTab] = useState<"STOCK" | "TRANSFERS">("STOCK");
  const [inventory, setInventory] = useState<InventorySkuItem[]>(INITIAL_INVENTORY);
  const [transfers, setTransfers] = useState<TransferOrder[]>(INITIAL_TRANSFERS);

  const [keyword, setKeyword] = useState("");
  const [branchFilter, setBranchFilter] = useState<string>("ALL");
  const [stockFilter, setStockFilter] = useState<"ALL" | StockLevel>("ALL");
  const [showTransferModal, setShowTransferModal] = useState(false);

  // Form tạo phiếu điều chuyển
  const [selectedSkuId, setSelectedSkuId] = useState<string>(INITIAL_INVENTORY[0].id);
  const [fromBranch, setFromBranch] = useState<string>(BRANCH_LIST[0]);
  const [toBranch, setToBranch] = useState<string>(BRANCH_LIST[1]);
  const [quantity, setQuantity] = useState<string>("2");
  const [formError, setFormError] = useState<string | null>(null);

  const filteredInventory = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return inventory.filter((item) => {
      const matchBranch = branchFilter === "ALL" || item.branchName === branchFilter;
      const matchStock = stockFilter === "ALL" || item.status === stockFilter;
      const matchQuery =
        !q ||
        item.sku.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.branchName.toLowerCase().includes(q);
      return matchBranch && matchStock && matchQuery;
    });
  }, [inventory, keyword, branchFilter, stockFilter]);

  const filteredTransfers = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return transfers.filter((tr) => {
      if (!q) return true;
      return (
        tr.code.toLowerCase().includes(q) ||
        tr.sku.toLowerCase().includes(q) ||
        tr.partName.toLowerCase().includes(q) ||
        tr.fromBranch.toLowerCase().includes(q) ||
        tr.toBranch.toLowerCase().includes(q)
      );
    });
  }, [transfers, keyword]);

  const summary = useMemo(() => {
    const totalUnits = inventory.reduce((acc, i) => acc + i.onHand, 0);
    const alertSkus = inventory.filter(
      (i) => i.status === "LOW_STOCK" || i.status === "OUT_OF_STOCK",
    ).length;
    const pendingTransfers = transfers.filter((t) => t.status !== "RECEIVED").length;
    const totalValue = inventory.reduce((acc, i) => acc + i.onHand * i.unitPrice, 0);
    return { totalUnits, alertSkus, pendingTransfers, totalValue };
  }, [inventory, transfers]);

  function openTransferWithItem(item?: InventorySkuItem) {
    setFormError(null);
    if (item) {
      setSelectedSkuId(item.id);
      setFromBranch("Chi nhánh Cầu Giấy (Master Hub)");
      setToBranch(item.branchName);
    }
    setQuantity("2");
    setShowTransferModal(true);
  }

  function handleAdvanceTransfer(orderId: string) {
    setTransfers((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        if (order.status === "PENDING") return { ...order, status: "IN_TRANSIT" };
        if (order.status === "IN_TRANSIT") return { ...order, status: "RECEIVED" };
        return order;
      }),
    );
  }

  function handleCreateTransfer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);

    const qty = Number(quantity);
    if (!Number.isFinite(qty) || qty <= 0) {
      setFormError("Số lượng điều chuyển phải lớn hơn 0.");
      return;
    }
    if (fromBranch === toBranch) {
      setFormError("Trạm xuất kho và trạm nhận kho phải khác nhau.");
      return;
    }

    const chosenSku = inventory.find((i) => i.id === selectedSkuId) ?? inventory[0];
    const newOrder: TransferOrder = {
      id: `tr-${Date.now()}`,
      code: `DC-2026-${String(85 + transfers.length).padStart(4, "0")}`,
      sku: chosenSku.sku,
      partName: chosenSku.name,
      fromBranch,
      toBranch,
      quantity: qty,
      status: "PENDING",
      createdAt: "17/12/2026 14:10",
      createdBy: "Đào Xuân Khánh",
    };

    setTransfers((prev) => [newOrder, ...prev]);
    setShowTransferModal(false);
    setActiveTab("TRANSFERS");
  }

  return (
    <div className="space-y-4">
      {/* KPI STRIP */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Tổng linh kiện khả dụng
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1.5">
            {summary.totalUnits} đơn vị
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Phân bổ across 4 trạm &amp; Master Hub
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            SKU sắp hết / hết hàng (F11)
          </div>
          <div className="text-2xl font-extrabold text-[#c84b11] mt-1.5">
            {summary.alertSkus} mã SKU
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Cần ưu tiên điều chuyển hoặc nhập bổ sung
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Phiếu điều chuyển đang chạy
          </div>
          <div className="text-2xl font-extrabold text-[#146c60] mt-1.5">
            {summary.pendingTransfers} phiếu
          </div>
          <div className="text-[11px] text-emerald-700 font-semibold mt-1">
            Chờ duyệt &amp; đang giao liên trạm
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Giá trị tồn kho ước tính
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1.5">
            {formatVnd(summary.totalValue)}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Tính theo đơn giá linh kiện chuẩn
          </div>
        </div>
      </div>

      {/* TABS + FILTER + CREATE TRANSFER BUTTON */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex p-1 rounded-lg bg-slate-100 border border-slate-200">
            <button
              type="button"
              onClick={() => setActiveTab("STOCK")}
              className={`px-3.5 py-1.5 rounded-md text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                activeTab === "STOCK"
                  ? "bg-white text-[#146c60] shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Package size={14} />
              Tồn kho theo trạm
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("TRANSFERS")}
              className={`px-3.5 py-1.5 rounded-md text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                activeTab === "TRANSFERS"
                  ? "bg-white text-[#146c60] shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <ArrowRightLeft size={14} />
              Phiếu điều chuyển ({transfers.length})
            </button>
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Tìm mã SKU, tên linh kiện, mã phiếu..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-800 focus:bg-white focus:border-[#146c60] outline-none"
            />
          </div>

          {activeTab === "STOCK" && (
            <>
              <select
                value={branchFilter}
                onChange={(e) => setBranchFilter(e.target.value)}
                className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 outline-none focus:border-[#146c60]"
              >
                <option value="ALL">Tất cả trạm</option>
                {BRANCH_LIST.map((br) => (
                  <option key={br} value={br}>
                    {br}
                  </option>
                ))}
              </select>

              <select
                value={stockFilter}
                onChange={(e) => setStockFilter(e.target.value as "ALL" | StockLevel)}
                className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 outline-none focus:border-[#146c60]"
              >
                <option value="ALL">Mọi mức tồn</option>
                <option value="IN_STOCK">Đủ tồn</option>
                <option value="LOW_STOCK">Sắp hết</option>
                <option value="OUT_OF_STOCK">Hết hàng</option>
              </select>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => openTransferWithItem()}
          className="h-9 px-3.5 rounded-lg bg-[#c84b11] hover:bg-[#b03f0c] text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer shadow-2xs self-start lg:self-auto"
        >
          <Plus size={15} />
          Tạo phiếu điều chuyển
        </button>
      </div>

      {/* TAB 1: STOCK TABLE */}
      {activeTab === "STOCK" && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-[12.5px] font-extrabold uppercase tracking-wider text-slate-900 flex items-center gap-2">
              <Package size={15} className="text-[#146c60]" />
              Danh mục linh kiện &amp; tồn kho liên trạm
            </h2>
            <span className="text-xs text-slate-500 font-semibold">
              {filteredInventory.length} dòng tồn kho
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10.5px] font-bold uppercase text-slate-500">
                  <th className="py-3 px-4">Mã SKU &amp; Linh kiện</th>
                  <th className="py-3 px-3">Trạm / Kho</th>
                  <th className="py-3 px-3 text-right">Tồn thực tế</th>
                  <th className="py-3 px-3 text-right">Định mức tối thiểu</th>
                  <th className="py-3 px-3 text-right">Đơn giá</th>
                  <th className="py-3 px-3">Trạng thái</th>
                  <th className="py-3 px-4 text-right">Điều chuyển</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredInventory.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-extrabold text-slate-900">{item.name}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        <strong className="font-mono text-[#146c60]">{item.sku}</strong> •{" "}
                        {item.category}
                      </div>
                    </td>

                    <td className="py-3.5 px-3">
                      <span className="inline-flex items-center gap-1.5 text-slate-700 font-medium">
                        <Building2 size={14} className="text-slate-400 shrink-0" />
                        {item.branchName}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 text-right font-extrabold text-slate-900">
                      {item.onHand}
                    </td>

                    <td className="py-3.5 px-3 text-right text-slate-500">{item.minStock}</td>

                    <td className="py-3.5 px-3 text-right font-semibold text-slate-700">
                      {formatVnd(item.unitPrice)}
                    </td>

                    <td className="py-3.5 px-3">{renderStockBadge(item.status)}</td>

                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => openTransferWithItem(item)}
                        className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:border-[#146c60] hover:text-[#146c60] text-[11px] font-bold text-slate-700 cursor-pointer transition-colors"
                      >
                        Điều chuyển
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: TRANSFER ORDERS */}
      {activeTab === "TRANSFERS" && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-[12.5px] font-extrabold uppercase tracking-wider text-slate-900 flex items-center gap-2">
              <ArrowRightLeft size={15} className="text-[#146c60]" />
              Danh sách phiếu điều chuyển linh kiện liên trạm
            </h2>
            <span className="text-xs text-slate-500 font-semibold">
              {filteredTransfers.length} phiếu
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10.5px] font-bold uppercase text-slate-500">
                  <th className="py-3 px-4">Mã phiếu &amp; Linh kiện</th>
                  <th className="py-3 px-3">Tuyến điều chuyển</th>
                  <th className="py-3 px-3 text-right">Số lượng</th>
                  <th className="py-3 px-3">Trạng thái</th>
                  <th className="py-3 px-3">Người tạo / Thời gian</th>
                  <th className="py-3 px-4 text-right">Cập nhật</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTransfers.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-mono text-[11px] font-extrabold text-[#146c60]">
                        #{order.code}
                      </div>
                      <div className="font-bold text-slate-900 mt-0.5">{order.partName}</div>
                      <div className="text-[11px] font-mono text-slate-500">{order.sku}</div>
                    </td>

                    <td className="py-3.5 px-3">
                      <div className="font-semibold text-slate-800">{order.fromBranch}</div>
                      <div className="text-[11px] text-[#146c60] font-bold">
                        → {order.toBranch}
                      </div>
                    </td>

                    <td className="py-3.5 px-3 text-right font-extrabold text-slate-900">
                      {order.quantity}
                    </td>

                    <td className="py-3.5 px-3">{renderTransferBadge(order.status)}</td>

                    <td className="py-3.5 px-3 text-slate-500">
                      <div className="font-semibold text-slate-700">{order.createdBy}</div>
                      <div className="text-[11px]">{order.createdAt}</div>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      {order.status === "PENDING" && (
                        <button
                          type="button"
                          onClick={() => handleAdvanceTransfer(order.id)}
                          className="px-2.5 py-1 rounded-lg bg-[#146c60] hover:bg-[#10584e] text-white text-[11px] font-bold cursor-pointer"
                        >
                          Duyệt xuất kho
                        </button>
                      )}
                      {order.status === "IN_TRANSIT" && (
                        <button
                          type="button"
                          onClick={() => handleAdvanceTransfer(order.id)}
                          className="px-2.5 py-1 rounded-lg bg-[#c84b11] hover:bg-[#b03f0c] text-white text-[11px] font-bold cursor-pointer"
                        >
                          Xác nhận nhận hàng
                        </button>
                      )}
                      {order.status === "RECEIVED" && (
                        <span className="text-[11px] font-semibold text-slate-400">
                          Hoàn tất
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL TẠO PHIẾU ĐIỀU CHUYỂN */}
      {showTransferModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <h3 className="text-base font-extrabold text-slate-900">
                Tạo phiếu điều chuyển linh kiện liên trạm
              </h3>
              <button
                type="button"
                onClick={() => setShowTransferModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {formError && (
              <div className="mb-3 p-3 rounded-lg bg-orange-50 border border-orange-200 text-xs font-semibold text-[#9a3412]">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateTransfer} className="space-y-3.5 text-xs" noValidate>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Linh kiện / Mã SKU</label>
                <select
                  value={selectedSkuId}
                  onChange={(e) => setSelectedSkuId(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white focus:border-[#146c60] outline-none"
                >
                  {inventory.map((item) => (
                    <option key={item.id} value={item.id}>
                      [{item.sku}] {item.name} — ({item.branchName}: tồn {item.onHand})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Trạm xuất kho</label>
                  <select
                    value={fromBranch}
                    onChange={(e) => setFromBranch(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white focus:border-[#146c60] outline-none"
                  >
                    {BRANCH_LIST.map((br) => (
                      <option key={br} value={br}>
                        {br}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Trạm nhận kho</label>
                  <select
                    value={toBranch}
                    onChange={(e) => setToBranch(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white focus:border-[#146c60] outline-none"
                  >
                    {BRANCH_LIST.map((br) => (
                      <option key={br} value={br}>
                        {br}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Số lượng điều chuyển *</label>
                <input
                  type="number"
                  min={1}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 focus:border-[#146c60] outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowTransferModal(false)}
                  className="h-9 px-4 rounded-lg border border-slate-300 font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="h-9 px-4 rounded-lg bg-[#146c60] hover:bg-[#10584e] font-bold text-white cursor-pointer"
                >
                  Tạo phiếu điều chuyển
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}