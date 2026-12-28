import { FormEvent, useEffect, useMemo, useState } from "react";
import { Building2, Crosshair, Edit2, ExternalLink, Eye, MapPin, Phone, Plus, Search, Trash2, Users, X } from "lucide-react";
import { createBranch, deleteBranch, listBranches, listUsers, updateBranch } from "../../api/directory";
import type { Branch, UserProfile } from "../../api/types";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";

const COORDS_REGEX = /(-?\d{1,3}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)/;

function extractMapQuery(b: Branch): string {
  const raw = b.address || "";
  const match = raw.match(COORDS_REGEX);
  if (match) return `${match[1]},${match[2]}`;
  return raw || b.name;
}

export default function BranchManagementPage() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Branch | null>(null);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [coordinates, setCoordinates] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [mapBranch, setMapBranch] = useState<Branch | null>(null);
  const [detailBranch, setDetailBranch] = useState<Branch | null>(null);
  const [branchUsers, setBranchUsers] = useState<UserProfile[]>([]);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [addressQuery, setAddressQuery] = useState("");
  const [addressResults, setAddressResults] = useState<Array<{ display_name: string; lat: string; lon: string }>>([]);
  const [, setSearchingAddress] = useState(false);
  const debouncedSearch = useDebouncedValue(search, 3000);
  const debouncedAddressQuery = useDebouncedValue(addressQuery, 3000);

  async function loadBranches() {
    setLoading(true);
    setError(null);
    try {
      const data = await listBranches();
      setBranches(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải danh sách chi nhánh.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadBranches();
  }, []);

  useEffect(() => {
    const q = debouncedAddressQuery.trim();
    if (!modalOpen || !q) return;
    void handleSearchAddress(q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedAddressQuery, modalOpen]);

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    if (!q) return branches;
    return branches.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.code.toLowerCase().includes(q) ||
        (b.address ?? "").toLowerCase().includes(q),
    );
  }, [branches, debouncedSearch]);

  async function openDetail(b: Branch) {
    setDetailBranch(b);
    setLoadingDetail(true);
    try {
      const allUsers = await listUsers();
      setBranchUsers(allUsers.filter((u) => u.branchId === b.id));
    } catch {
      setBranchUsers([]);
    } finally {
      setLoadingDetail(false);
    }
  }

  function openCreate() {
    setEditing(null);
    setCode("");
    setName("");
    setAddress("");
    setCoordinates("");
    setAddressQuery("");
    setAddressResults([]);
    setPhone("");
    setModalOpen(true);
  }

  function openEdit(b: Branch) {
    setEditing(b);
    setCode(b.code);
    setName(b.name);
    const rawAddr = b.address ?? "";
    const match = rawAddr.match(COORDS_REGEX);
    if (match) {
      setCoordinates(`${match[1]}, ${match[2]}`);
      setAddress(rawAddr.replace(/\s*\([^)]*\)\s*$/, "").replace(COORDS_REGEX, "").trim());
    } else {
      setCoordinates("");
      setAddress(rawAddr);
    }
    setAddressQuery("");
    setAddressResults([]);
    setPhone(b.phone ?? "");
    setModalOpen(true);
  }

  async function handleSearchAddress(queryOverride?: string) {
    const q = (queryOverride ?? addressQuery ?? address).trim();
    if (!q) return;
    setSearchingAddress(true);
    setError(null);
    try {
      const res = await fetch(
        `https://photon.komoot.io/api/?limit=5&q=${encodeURIComponent(q)}`,
      );
      if (!res.ok) throw new Error("Không thể tìm kiếm địa chỉ.");
      const json = (await res.json()) as {
        features?: Array<{
          geometry?: { coordinates?: [number, number] };
          properties?: {
            name?: string;
            housenumber?: string;
            street?: string;
            district?: string;
            city?: string;
            state?: string;
            country?: string;
          };
        }>;
      };
      const data = (json.features ?? [])
        .map((f) => {
          const [lon, lat] = f.geometry?.coordinates ?? [0, 0];
          const p = f.properties ?? {};
          const parts = [
            p.housenumber && p.street ? `${p.housenumber} ${p.street}` : p.street || p.name,
            p.district,
            p.city || p.state,
            p.country,
          ].filter(Boolean);
          return {
            display_name: parts.join(", ") || q,
            lat: String(lat),
            lon: String(lon),
          };
        })
        .filter((item) => item.lat !== "0" || item.lon !== "0");
      setAddressResults(data);
      if (data.length === 0) {
        setError("Không tìm thấy địa chỉ phù hợp. Hãy thử nhập chi tiết hơn.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi tìm kiếm địa chỉ.");
    } finally {
      setSearchingAddress(false);
    }
  }

  function handleGetCurrentLocation() {
    if (!navigator.geolocation) {
      setError("Trình duyệt không hỗ trợ định vị GPS.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = `${pos.coords.latitude.toFixed(6)}, ${pos.coords.longitude.toFixed(6)}`;
        setCoordinates(coords);
        if (!address.trim()) {
          setAddress(coords);
        }
      },
      () => {
        setError("Không thể lấy vị trí hiện tại. Vui lòng cấp quyền vị trí hoặc nhập tọa độ thủ công.");
      },
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const cleanAddr = address.trim();
    const cleanCoords = coordinates.trim();
    const finalAddress =
      cleanAddr && cleanCoords
        ? `${cleanAddr} (${cleanCoords})`
        : cleanAddr || cleanCoords || undefined;
    try {
      if (editing) {
        await updateBranch(editing.id, {
          code: code.trim(),
          name: name.trim(),
          address: finalAddress,
          phone: phone.trim() || undefined,
        });
      } else {
        await createBranch({
          code: code.trim(),
          name: name.trim(),
          address: finalAddress,
          phone: phone.trim() || undefined,
        });
      }
      setModalOpen(false);
      await loadBranches();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể lưu chi nhánh.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(b: Branch) {
    if (!window.confirm(`Ngừng hoạt động chi nhánh ${b.name}?`)) return;
    try {
      await deleteBranch(b.id);
      await loadBranches();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể xóa chi nhánh.");
    }
  }

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-teal-50 text-[#146c60] flex items-center justify-center">
            <Building2 size={18} />
          </div>
          <div>
            <h1 className="text-base font-extrabold text-slate-900">Quản lý chi nhánh</h1>
            <p className="text-xs text-slate-500">Thêm mới, cập nhật và quản lý các trạm sửa chữa trong hệ thống</p>
          </div>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="h-9 px-4 rounded-lg bg-[#c84b11] hover:bg-[#b03f0c] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus size={14} /> Thêm chi nhánh
        </button>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-2.5 rounded-xl text-xs font-semibold">
          {error}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-3">
        <div className="relative max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo mã, tên, địa chỉ..."
            className="w-full h-9 pl-8 pr-3 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#146c60]"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {filtered.map((b) => (
            <div key={b.id} className="border border-slate-200 rounded-xl p-4 space-y-2.5 hover:border-[#146c60]/50 transition-colors">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                    {b.code}
                  </span>
                  <h3 className="text-sm font-extrabold text-slate-900 mt-1">{b.name}</h3>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(b)}
                    className="p-1.5 rounded-md border border-slate-200 hover:bg-slate-100 text-slate-700 cursor-pointer"
                    title="Chỉnh sửa"
                  >
                    <Edit2 size={12} />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(b)}
                    className="p-1.5 rounded-md border border-rose-200 hover:bg-rose-50 text-rose-600 cursor-pointer"
                    title="Ngừng hoạt động"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
              <div className="text-xs text-slate-600 space-y-1">
                <div className="flex items-start gap-1.5">
                  <MapPin size={13} className="shrink-0 mt-0.5 text-slate-400" />
                  <span>{b.address || "Chưa cập nhật địa chỉ"}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Phone size={13} className="shrink-0 text-slate-400" />
                  <span>{b.phone || "Chưa có số điện thoại"}</span>
                </div>
              </div>
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => void openDetail(b)}
                  className="text-[11px] font-bold text-slate-700 hover:text-[#146c60] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Eye size={12} /> Chi tiết
                </button>
                <button
                  type="button"
                  onClick={() => setMapBranch(b)}
                  className="text-[11px] font-bold text-[#146c60] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <MapPin size={12} /> Google Maps
                </button>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(extractMapQuery(b))}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] font-bold text-slate-500 hover:text-slate-800 inline-flex items-center gap-1"
                >
                  Chỉ đường <ExternalLink size={11} />
                </a>
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <p className="text-xs text-slate-500 py-8 text-center">
            {loading ? "Đang tải danh sách chi nhánh..." : "Chưa có chi nhánh nào."}
          </p>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 w-full max-w-md p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-slate-900">
                {editing ? "Cập nhật chi nhánh" : "Thêm chi nhánh mới"}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Mã chi nhánh *</label>
                <input
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="VD: CN-HD-01"
                  className="w-full h-9 px-3 rounded-lg border border-slate-200"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Tên chi nhánh *</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="VD: Chi nhánh Hà Đông"
                  className="w-full h-9 px-3 rounded-lg border border-slate-200"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Tìm kiếm địa chỉ</label>
                <div className="flex gap-1.5">
                  <input
                    value={addressQuery}
                    onChange={(e) => setAddressQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        void handleSearchAddress();
                      }
                    }}
                    placeholder="VD: 124 Nguyễn Trãi, Hà Đông, Hà Nội"
                    className="flex-1 h-9 px-3 rounded-lg border border-slate-200"
                  />
                </div>
                {addressResults.length > 0 && (
                  <div className="mt-1.5 border border-slate-200 rounded-lg divide-y divide-slate-100 max-h-36 overflow-y-auto bg-white">
                    {addressResults.map((item, idx) => (
                      <button
                        key={`${item.lat}-${item.lon}-${idx}`}
                        type="button"
                        onClick={() => {
                          setAddress(item.display_name);
                          setCoordinates(`${Number(item.lat).toFixed(6)}, ${Number(item.lon).toFixed(6)}`);
                          setAddressResults([]);
                        }}
                        className="w-full px-3 py-2 text-left hover:bg-teal-50 text-[11px] text-slate-700 cursor-pointer"
                      >
                        {item.display_name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Địa chỉ chi tiết</label>
                <input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Địa chỉ sẽ tự điền khi chọn kết quả tìm kiếm..."
                  className="w-full h-9 px-3 rounded-lg border border-slate-200"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-bold text-slate-700">Tọa độ chính xác (Lat, Lng)</label>
                  <button
                    type="button"
                    onClick={handleGetCurrentLocation}
                    className="text-[11px] font-bold text-[#146c60] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Crosshair size={12} /> Lấy vị trí GPS hiện tại
                  </button>
                </div>
                <input
                  value={coordinates}
                  onChange={(e) => setCoordinates(e.target.value)}
                  placeholder="VD: 21.028511, 105.804817"
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 font-mono"
                />
              </div>
              {(coordinates.trim() || address.trim()) && (
                <div className="w-full h-40 rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                  <iframe
                    title="Xem trước vị trí chi nhánh"
                    src={`https://maps.google.com/maps?q=${encodeURIComponent(coordinates.trim() || address.trim())}&t=&z=16&ie=UTF8&iwloc=&output=embed`}
                    className="w-full h-full border-0"
                    loading="lazy"
                  />
                </div>
              )}
              <div>
                <label className="block font-bold text-slate-700 mb-1">Số điện thoại</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-9 px-4 rounded-lg border border-slate-200 font-bold text-slate-700 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-9 px-4 rounded-lg bg-[#146c60] hover:bg-[#0f544b] text-white font-bold cursor-pointer disabled:opacity-50"
                >
                  {submitting ? "Đang lưu..." : editing ? "Lưu thay đổi" : "Tạo chi nhánh"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {detailBranch && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white z-10">
              <div>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-teal-50 text-[#146c60]">
                  {detailBranch.code}
                </span>
                <h2 className="text-base font-extrabold text-slate-900 mt-1">{detailBranch.name}</h2>
              </div>
              <button
                type="button"
                onClick={() => setDetailBranch(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <div>
                  <div className="text-[10px] font-bold uppercase text-slate-400">Địa chỉ</div>
                  <div className="font-semibold text-slate-800 mt-0.5">{detailBranch.address || "Chưa cập nhật"}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase text-slate-400">Số điện thoại</div>
                  <div className="font-semibold text-slate-800 mt-0.5">{detailBranch.phone || "Chưa cập nhật"}</div>
                </div>
              </div>

              <div className="w-full h-48 rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                <iframe
                  title={`Map - ${detailBranch.name}`}
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(extractMapQuery(detailBranch))}&t=&z=16&ie=UTF8&iwloc=&output=embed`}
                  className="w-full h-full border-0"
                  loading="lazy"
                />
              </div>

              <div>
                <h3 className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5 mb-2">
                  <Users size={14} className="text-[#146c60]" />
                  Nhân sự trực thuộc ({branchUsers.length})
                </h3>
                {loadingDetail ? (
                  <p className="text-slate-500 py-3">Đang tải danh sách nhân sự...</p>
                ) : branchUsers.length === 0 ? (
                  <p className="text-slate-500 py-3">Chưa có nhân sự nào được gán vào chi nhánh này.</p>
                ) : (
                  <div className="border border-slate-200 rounded-lg divide-y divide-slate-100">
                    {branchUsers.map((u) => (
                      <div key={u.id} className="px-3 py-2 flex items-center justify-between">
                        <div>
                          <div className="font-bold text-slate-900">{u.fullName}</div>
                          <div className="text-[11px] text-slate-500">{u.email}</div>
                        </div>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                          {u.role}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {mapBranch && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 w-full max-w-2xl overflow-hidden shadow-xl">
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-extrabold text-slate-900">{mapBranch.name}</h2>
                <p className="text-xs text-slate-500">{mapBranch.address || mapBranch.name}</p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(extractMapQuery(mapBranch))}`}
                  target="_blank"
                  rel="noreferrer"
                  className="h-8 px-3 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5"
                >
                  Mở Google Maps <ExternalLink size={12} />
                </a>
                <button
                  type="button"
                  onClick={() => setMapBranch(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
            <div className="w-full h-[380px] bg-slate-100">
              <iframe
                title={`Google Map - ${mapBranch.name}`}
                src={`https://maps.google.com/maps?q=${encodeURIComponent(extractMapQuery(mapBranch))}&t=&z=16&ie=UTF8&iwloc=&output=embed`}
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
