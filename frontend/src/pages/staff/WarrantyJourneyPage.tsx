import { FormEvent, useEffect, useState } from "react";
import { Search, ShieldCheck } from "lucide-react";
import { getDeviceJourney } from "../../api/tickets";
import {
  createWarrantyClaim,
  listWarrantyClaims,
  listWarranties,
  lookupWarranties,
  resolveWarrantyClaim,
  updateWarranty,
} from "../../api/warranty";
import type { DeviceJourney, PortalWarranty, Warranty, WarrantyClaim } from "../../api/types";
import StatusBadge from "../../components/StatusBadge";
import { useAuth } from "../../context/AuthContext";

function messageOf(error: unknown, fallback: string): string {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = (error as { response?: { data?: unknown } }).response;
    const data = response?.data;
    if (typeof data === "object" && data !== null && "message" in data) {
      const message = (data as { message?: unknown }).message;
      if (typeof message === "string" && message.trim()) return message;
    }
  }
  return error instanceof Error && error.message ? error.message : fallback;
}

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString("vi-VN");
}

function todayLocal(): string {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
}

function effectiveWarrantyStatus(warranty: Pick<Warranty, "status" | "endDate">): string {
  return warranty.status === "ACTIVE" && warranty.endDate < todayLocal() ? "EXPIRED" : warranty.status;
}

export default function WarrantyJourneyPage() {
  const { user } = useAuth();
  const [query, setQuery] = useState("");
  const [searchedIdentifier, setSearchedIdentifier] = useState("");
  const [warranties, setWarranties] = useState<PortalWarranty[]>([]);
  const [selectedWarranty, setSelectedWarranty] = useState<PortalWarranty | null>(null);
  const [managedWarranty, setManagedWarranty] = useState<Warranty | null>(null);
  const [claims, setClaims] = useState<WarrantyClaim[]>([]);
  const [journey, setJourney] = useState<DeviceJourney | null>(null);
  const [loading, setLoading] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [error, setError] = useState("");
  const [detailsError, setDetailsError] = useState("");
  const [actionError, setActionError] = useState("");
  const [success, setSuccess] = useState("");
  const [actionBusy, setActionBusy] = useState(false);
  const [reloadId, setReloadId] = useState(0);
  const [issue, setIssue] = useState("");
  const [resolutionByClaim, setResolutionByClaim] = useState<Record<string, string>>({});
  const [warrantyStatus, setWarrantyStatus] = useState("ACTIVE");
  const [warrantyEndDate, setWarrantyEndDate] = useState("");
  const [warrantyReason, setWarrantyReason] = useState("");

  useEffect(() => {
    if (!selectedWarranty) {
      setManagedWarranty(null);
      setClaims([]);
      setJourney(null);
      setDetailsError("");
      setDetailsLoading(false);
      return;
    }
    let active = true;
    setDetailsLoading(true);
    setDetailsError("");
    setManagedWarranty(null);
    setClaims([]);
    setJourney(null);

    Promise.allSettled([
      listWarranties(selectedWarranty.deviceId),
      getDeviceJourney(selectedWarranty.deviceId),
    ]).then(async ([warrantyResult, journeyResult]) => {
      if (!active) return;
      if (warrantyResult.status === "fulfilled") {
        const managed = warrantyResult.value.find((item) => item.warrantyCode === selectedWarranty.warrantyCode) ?? null;
        setManagedWarranty(managed);
        if (managed) {
          setWarrantyStatus(effectiveWarrantyStatus(managed));
          setWarrantyEndDate(managed.endDate);
          try {
            const result = await listWarrantyClaims(managed.id);
            if (active) setClaims(result);
          } catch (cause) {
            if (active) setDetailsError(messageOf(cause, "Không thể tải yêu cầu bảo hành."));
          }
        } else {
          setDetailsError("Không thể tải hồ sơ quản lý bảo hành trong phạm vi tài khoản.");
        }
      } else {
        setDetailsError(messageOf(warrantyResult.reason, "Không thể tải hồ sơ quản lý bảo hành."));
      }
      if (journeyResult.status === "fulfilled") {
        if (active) setJourney(journeyResult.value);
      } else if (active) {
        const journeyError = messageOf(journeyResult.reason, "Không thể tải hành trình thiết bị.");
        setDetailsError((current) => current ? `${current} ${journeyError}` : journeyError);
      }
      if (active) setDetailsLoading(false);
    });

    return () => {
      active = false;
    };
  }, [selectedWarranty, reloadId]);

  async function lookup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const identifier = query.trim();
    setLoading(true);
    setError("");
    setDetailsError("");
    setActionError("");
    setSuccess("");
    setWarranties([]);
    setSelectedWarranty(null);
    try {
      const result = await lookupWarranties(identifier);
      setSearchedIdentifier(identifier);
      setWarranties(result);
      setSelectedWarranty(result[0] ?? null);
      if (result[0]) {
        setWarrantyStatus(result[0].status);
        setWarrantyEndDate(result[0].endDate);
      }
      if (result.length === 0) setError("Không tìm thấy hồ sơ bảo hành cho thiết bị này.");
    } catch (cause) {
      setSearchedIdentifier(identifier);
      setError(messageOf(cause, "Không thể tra cứu bảo hành. Vui lòng thử lại."));
    } finally {
      setLoading(false);
    }
  }

  async function refreshWarranty() {
    if (!searchedIdentifier) return;
    const result = await lookupWarranties(searchedIdentifier);
    setWarranties(result);
    const refreshed = result.find((item) => item.warrantyCode === selectedWarranty?.warrantyCode) ?? result[0] ?? null;
    setSelectedWarranty(refreshed);
    if (refreshed) {
      setWarrantyStatus(refreshed.status);
      setWarrantyEndDate(refreshed.endDate);
    }
  }

  async function submitClaim(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!managedWarranty) {
      setActionError("Tài khoản không có quyền thao tác trên hồ sơ bảo hành này.");
      return;
    }
    if (managedWarranty.status !== "ACTIVE" || managedWarranty.endDate < todayLocal()) {
      setActionError("Chỉ có thể tạo yêu cầu khi bảo hành còn hiệu lực.");
      return;
    }
    setActionBusy(true);
    setActionError("");
    setSuccess("");
    try {
      await createWarrantyClaim(managedWarranty.id, issue.trim());
      setIssue("");
      setSuccess("Đã ghi nhận yêu cầu bảo hành.");
      setReloadId((current) => current + 1);
    } catch (cause) {
      setActionError(messageOf(cause, "Không thể tạo yêu cầu bảo hành."));
    } finally {
      setActionBusy(false);
    }
  }

  async function resolveClaim(event: FormEvent<HTMLFormElement>, claim: WarrantyClaim) {
    event.preventDefault();
    const resolution = resolutionByClaim[claim.id]?.trim() ?? "";
    if (resolution.length < 5) {
      setActionError("Kết quả xử lý cần có ít nhất 5 ký tự.");
      return;
    }
    setActionBusy(true);
    setActionError("");
    setSuccess("");
    try {
      await resolveWarrantyClaim(claim.id, resolution);
      setSuccess("Đã cập nhật kết quả xử lý yêu cầu.");
      setReloadId((current) => current + 1);
    } catch (cause) {
      setActionError(messageOf(cause, "Không thể xử lý yêu cầu bảo hành."));
    } finally {
      setActionBusy(false);
    }
  }

  async function saveWarranty(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!managedWarranty) return;
    setActionBusy(true);
    setActionError("");
    setSuccess("");
    try {
      await updateWarranty(managedWarranty.id, {
        status: warrantyStatus,
        endDate: warrantyEndDate || undefined,
        reason: warrantyReason.trim(),
      });
      setSuccess("Đã cập nhật hồ sơ bảo hành.");
      setWarrantyReason("");
      try {
        await refreshWarranty();
      } catch (cause) {
        setActionError(`Đã lưu thay đổi nhưng chưa tải được hồ sơ mới: ${messageOf(cause, "vui lòng thử lại.")}`);
      }
    } catch (cause) {
      setActionError(messageOf(cause, "Không thể cập nhật hồ sơ bảo hành."));
    } finally {
      setActionBusy(false);
    }
  }

  const canUpdateWarranty = user?.role === "ADMIN" || user?.role === "MANAGER" || user?.role === "RECEPTIONIST";
  const canOpenClaim = managedWarranty?.status === "ACTIVE" && managedWarranty.endDate >= todayLocal();

  return <>
    <div className="page-heading">
      <div><span className="eyebrow">HẬU MÃI / F12 · F13 · F20</span><h1>Bảo hành & hành trình thiết bị</h1><p>Tra cứu bảo hành theo IMEI/Serial, quản lý yêu cầu và xem lịch sử xử lý thực tế.</p></div>
    </div>
    <section className="panel warranty-search">
      <span className="feature-icon blue-bg"><ShieldCheck size={20} /></span>
      <div><h2>Kiểm tra bảo hành</h2><p className="muted">Tra cứu bằng IMEI hoặc số Serial của thiết bị.</p></div>
      <form onSubmit={(event) => void lookup(event)}>
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Nhập IMEI / Serial..." required />
        <button className="button button-primary" type="submit" disabled={loading}><Search size={16} />{loading ? "Đang tra cứu..." : "Kiểm tra"}</button>
      </form>
    </section>
    {error && <div className="form-error" role="alert">{error}</div>}
    {loading && <div className="inline-notice" role="status">Đang tra cứu bảo hành...</div>}

    {warranties.length > 0 && <section className="panel warranty-results">
      <div className="panel-heading"><div><h2>Hồ sơ bảo hành</h2><p>Kết quả cho mã định danh {searchedIdentifier}</p></div></div>
      <div className="warranty-cards">
        {warranties.map((warranty) => <button
          className={`warranty-card${selectedWarranty?.warrantyCode === warranty.warrantyCode ? " selected" : ""}`}
          key={warranty.warrantyCode}
          type="button"
          onClick={() => { setSelectedWarranty(warranty); setWarrantyStatus(warranty.status); setWarrantyEndDate(warranty.endDate); }}
        >
          <strong>{warranty.warrantyCode}</strong><StatusBadge status={warranty.status} />
          <span>{formatDate(warranty.startDate)} – {formatDate(warranty.endDate)}</span>
        </button>)}
      </div>

      {selectedWarranty && <>
        {detailsLoading && <div className="inline-notice" role="status">Đang tải hành trình và yêu cầu bảo hành...</div>}
        {detailsError && <div className="form-error" role="alert">{detailsError} <button className="text-button" type="button" onClick={() => setReloadId((current) => current + 1)}>Thử lại</button></div>}
        {actionError && <div className="form-error" role="alert">{actionError}</div>}
        {success && <div className="inline-notice" role="status">{success}</div>}

        {canUpdateWarranty && managedWarranty && <form className="panel warranty-update-form" onSubmit={(event) => void saveWarranty(event)}>
          <h3>Cập nhật hồ sơ</h3>
          <label>Trạng thái<select value={warrantyStatus} onChange={(event) => setWarrantyStatus(event.target.value)}>
            <option value="ACTIVE">Đang hiệu lực</option><option value="VOIDED">Đã hủy</option><option value="EXPIRED">Hết hạn</option>
          </select></label>
          <label>Ngày hết hạn mới<input type="date" value={warrantyEndDate} onChange={(event) => setWarrantyEndDate(event.target.value)} min={managedWarranty.startDate} /></label>
          <label>Lý do cập nhật<input value={warrantyReason} onChange={(event) => setWarrantyReason(event.target.value)} required /></label>
          <button className="button button-outline" type="submit" disabled={actionBusy}>{actionBusy ? "Đang lưu..." : "Lưu thay đổi"}</button>
        </form>}

        {user && managedWarranty && canOpenClaim && <form className="panel warranty-claim-form" onSubmit={(event) => void submitClaim(event)}>
          <h3>Tạo yêu cầu bảo hành</h3>
          <label>Mô tả sự cố<input value={issue} onChange={(event) => setIssue(event.target.value)} minLength={5} required /></label>
          <button className="button button-primary" type="submit" disabled={actionBusy}>{actionBusy ? "Đang gửi..." : "Gửi yêu cầu"}</button>
        </form>}
        {managedWarranty && !canOpenClaim && <div className="inline-notice" role="status">Bảo hành không còn hiệu lực để tạo yêu cầu mới.</div>}

        {managedWarranty && <section className="panel warranty-claims">
          <div className="panel-heading"><div><h3>Yêu cầu bảo hành</h3><p>Yêu cầu của hồ sơ {managedWarranty.warrantyCode}</p></div></div>
          {claims.length === 0 && <div className="inline-notice" role="status">Chưa có yêu cầu bảo hành.</div>}
          {claims.map((claim) => <article className="warranty-claim" key={claim.id}>
            <div className="panel-heading"><div><b>{claim.issueDescription}</b><small>{formatDate(claim.receivedAt)}</small></div><StatusBadge status={claim.status} /></div>
            {claim.resolution && <p>{claim.resolution}</p>}
            {claim.status === "OPEN" && <form className="form-stack" onSubmit={(event) => void resolveClaim(event, claim)}>
              <label>Kết quả xử lý<input value={resolutionByClaim[claim.id] ?? ""} onChange={(event) => setResolutionByClaim({ ...resolutionByClaim, [claim.id]: event.target.value })} minLength={5} required /></label>
              <button className="button button-outline" type="submit" disabled={actionBusy}>{actionBusy ? "Đang lưu..." : "Hoàn tất yêu cầu"}</button>
            </form>}
          </article>)}
        </section>}

        <section className="panel journey-panel">
          <div className="panel-heading"><div><h2>Device Journey</h2><p>Lịch sử phiếu sửa chữa và các mốc xử lý của thiết bị.</p></div></div>
          {!journey && !detailsLoading && !detailsError && <div className="inline-notice" role="status">Chưa có dữ liệu hành trình cho thiết bị này.</div>}
          {journey?.journey.map((entry) => <article className="journey-ticket" key={entry.ticket.id}>
            <div className="panel-heading"><div><b>{entry.ticket.ticketCode}</b><small>{entry.ticket.issueDescription}</small></div><StatusBadge status={entry.ticket.status} /></div>
            {entry.timeline.map((item) => <div className="ticket-detail-row" key={item.id}>
              <span>{item.fromStatus ? `${item.fromStatus} → ` : ""}{item.toStatus}</span>
              <span>{item.note || "—"} · {new Date(item.occurredAt).toLocaleString("vi-VN")}</span>
            </div>)}
            {entry.evidence.length > 0 && <small className="muted">{entry.evidence.length} ảnh/bằng chứng được lưu.</small>}
          </article>)}
        </section>
      </>}
    </section>}
  </>;
}
