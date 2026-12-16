import { FormEvent, useEffect, useState } from "react";
import { listBranches } from "../../api/directory";
import { getSlaAudit, listSlaPolicies, saveSlaPolicy } from "../../api/monitoring";
import type { Branch, SlaPolicy, TicketView } from "../../api/types";
import { useAuth } from "../../context/AuthContext";

const priorities: Array<{ value: TicketView["priority"]; label: string }> = [
  { value: "LOW", label: "Thấp" },
  { value: "NORMAL", label: "Bình thường" },
  { value: "HIGH", label: "Cao" },
  { value: "URGENT", label: "Khẩn cấp" },
];

function messageOf(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

export default function SlaPolicyPanel() {
  const { user } = useAuth();
  const [policies, setPolicies] = useState<SlaPolicy[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mutationError, setMutationError] = useState("");
  const [success, setSuccess] = useState("");
  const [reloadId, setReloadId] = useState(0);
  const [priority, setPriority] = useState<TicketView["priority"]>("NORMAL");
  const [targetMinutes, setTargetMinutes] = useState("1440");
  const [branchId, setBranchId] = useState("");
  const [saving, setSaving] = useState(false);
  const [auditPolicy, setAuditPolicy] = useState<SlaPolicy | null>(null);
  const [auditItems, setAuditItems] = useState<Awaited<ReturnType<typeof getSlaAudit>>>([]);
  const [auditError, setAuditError] = useState("");
  const [auditLoading, setAuditLoading] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    Promise.all([
      listSlaPolicies(),
      user?.role === "ADMIN" ? listBranches() : Promise.resolve([]),
    ])
      .then(([nextPolicies, nextBranches]) => {
        if (!active) return;
        setPolicies(nextPolicies);
        setBranches(nextBranches);
        setBranchId((current) => current || (user?.role === "ADMIN" ? "" : user?.branchId ?? ""));
      })
      .catch((cause: unknown) => {
        if (active) setError(messageOf(cause, "Không thể tải chính sách SLA."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadId, user]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (user?.role !== "ADMIN" && !user?.branchId) {
      setMutationError("Tài khoản quản lý chưa được gán chi nhánh.");
      return;
    }
    setSaving(true);
    setMutationError("");
    setSuccess("");
    try {
      await saveSlaPolicy({
        priority,
        targetMinutes: Number(targetMinutes),
        branchId: user?.role === "ADMIN" ? branchId || undefined : user?.branchId ?? undefined,
      });
      setSuccess("Đã lưu chính sách SLA.");
      setReloadId((current) => current + 1);
    } catch (cause) {
      setMutationError(messageOf(cause, "Không thể lưu chính sách SLA."));
    } finally {
      setSaving(false);
    }
  }

  async function showAudit(policy: SlaPolicy) {
    setAuditPolicy(policy);
    setAuditItems([]);
    setAuditLoading(true);
    setAuditError("");
    try {
      setAuditItems(await getSlaAudit(policy.id));
    } catch (cause) {
      setAuditError(messageOf(cause, "Không thể tải lịch sử chính sách."));
    } finally {
      setAuditLoading(false);
    }
  }

  const branchNames = new Map(branches.map((branch) => [branch.id, branch.name]));
  const canManage = user?.role === "ADMIN" || user?.role === "MANAGER";

  return <section className="panel sla-panel">
    <div className="panel-heading"><div><h2>Chính sách SLA</h2><p>Thời gian mục tiêu được cấu hình theo mức ưu tiên và chi nhánh.</p></div></div>
    {!canManage && <div className="inline-notice" role="status">Bạn có quyền xem thống kê nhưng không thể thay đổi chính sách SLA.</div>}
    {error && <div className="form-error" role="alert">{error} <button className="text-button" type="button" onClick={() => setReloadId((current) => current + 1)}>Thử lại</button></div>}
    {mutationError && <div className="form-error" role="alert">{mutationError}</div>}
    {success && <div className="inline-notice" role="status">{success}</div>}
    {canManage && <form className="form-grid sla-form" onSubmit={(event) => void submit(event)}>
      <label>Mức ưu tiên<select value={priority} onChange={(event) => setPriority(event.target.value as TicketView["priority"])}>
        {priorities.map((item) => <option value={item.value} key={item.value}>{item.label}</option>)}
      </select></label>
      <label>Mục tiêu (phút)<input type="number" min="1" value={targetMinutes} onChange={(event) => setTargetMinutes(event.target.value)} required /></label>
      {user?.role === "ADMIN" && <label>Phạm vi chi nhánh
        <select value={branchId} onChange={(event) => setBranchId(event.target.value)}>
          <option value="">Mặc định toàn hệ thống</option>
          {branches.map((branch) => <option value={branch.id} key={branch.id}>{branch.name}</option>)}
        </select>
      </label>}
      <button className="button button-primary sla-save" type="submit" disabled={saving || loading}>{saving ? "Đang lưu..." : "Lưu chính sách"}</button>
    </form>}
    {loading && <div className="inline-notice" role="status">Đang tải chính sách SLA...</div>}
    {!loading && !error && policies.length === 0 && <div className="inline-notice" role="status">Chưa có chính sách SLA tùy chỉnh.</div>}
    {!loading && !error && policies.length > 0 && <div className="table-scroll">
      <table><thead><tr><th>Ưu tiên</th><th>Chi nhánh</th><th>Mục tiêu</th><th>Trạng thái</th><th>Lịch sử</th></tr></thead>
        <tbody>{policies.map((policy) => <tr key={policy.id}>
          <td>{priorities.find((item) => item.value === policy.priority)?.label ?? policy.priority}</td>
          <td>{policy.branchId
            ? policy.branchId === user?.branchId ? "Chi nhánh của bạn" : branchNames.get(policy.branchId) ?? "Chi nhánh khác"
            : "Mặc định hệ thống"}</td>
          <td>{policy.targetMinutes} phút</td><td>{policy.active ? "Đang áp dụng" : "Ngừng áp dụng"}</td>
          <td><button className="text-button" type="button" onClick={() => void showAudit(policy)}>Xem lịch sử</button></td>
        </tr>)}</tbody>
      </table>
    </div>}
    {auditPolicy && <section className="sla-audit" aria-live="polite">
      <div className="panel-heading"><h3>Lịch sử SLA · {auditPolicy.priority}</h3><button className="text-button" type="button" onClick={() => setAuditPolicy(null)}>Đóng</button></div>
      {auditLoading && <div className="inline-notice" role="status">Đang tải lịch sử...</div>}
      {auditError && <div className="form-error" role="alert">{auditError}</div>}
      {!auditLoading && !auditError && auditItems.length === 0 && <div className="inline-notice" role="status">Chưa có lần thay đổi nào.</div>}
      {auditItems.map((item) => <div className="ticket-detail-row" key={item.id}>
        <span>{item.action}</span><time>{new Date(item.createdAt).toLocaleString("vi-VN")}</time>
        <small>{item.newValue || "Không có chi tiết"}</small>
      </div>)}
    </section>}
  </section>;
}
