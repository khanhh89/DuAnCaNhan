import { FormEvent, useState } from "react";
import { Search, ShieldCheck } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { api } from "../../api/client";
import StatusBadge from "../../components/StatusBadge";

type PublicTicket = { ticketCode: string; status: string; deviceSummary: string; receivedAt: string; expectedDoneAt?: string; timeline?: { stage: string; description: string; createdAt: string }[] };

export default function CustomerPortalPage() {
  const [params] = useSearchParams();
  const [ticket, setTicket] = useState<PublicTicket | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function lookup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true); setError(""); setTicket(null);
    const values = new FormData(event.currentTarget);
    try {
      const { data } = await api.post<{ data: PublicTicket }>("/portal/tickets/lookup", {
        ticketCode: values.get("ticketCode"),
        phoneLast4: values.get("phoneLast4"),
        deviceToken: params.get("device"),
      });
      setTicket(data.data);
    } catch {
      setError("Không tìm thấy phiếu phù hợp. Hãy kiểm tra mã phiếu và 4 số cuối điện thoại.");
    } finally { setLoading(false); }
  }

  return <main className="portal-page"><div className="portal-heading"><span className="eyebrow"><ShieldCheck size={15} /> CUSTOMER PORTAL</span><h1>Theo dõi hành trình thiết bị</h1><p>Nhập mã phiếu và 4 số cuối điện thoại để xem tiến độ sửa chữa an toàn.</p></div>
    <form className="lookup-card" onSubmit={lookup}><label>Mã phiếu sửa chữa<input name="ticketCode" defaultValue={params.get("ticket") ?? ""} placeholder="VD: SRV-261211-0024" required /></label><label>4 số cuối điện thoại<input name="phoneLast4" inputMode="numeric" pattern="[0-9]{4}" maxLength={4} placeholder="••••" required /></label><button className="button button-primary" disabled={loading}><Search size={17} />{loading ? "Đang tra cứu..." : "Tra cứu phiếu"}</button>
      {error && <p className="form-error lookup-error" role="alert">{error}</p>}</form>
    {ticket && <section className="ticket-result"><div className="result-title"><div><span className="eyebrow">PHIẾU SỬA CHỮA</span><h2>{ticket.ticketCode}</h2></div><StatusBadge status={ticket.status} /></div><div className="result-device"><span>Thiết bị</span><strong>{ticket.deviceSummary}</strong></div><div className="timeline">{(ticket.timeline ?? []).map((item) => <div className="timeline-row" key={`${item.stage}-${item.createdAt}`}><span className="timeline-dot" /><div><strong>{item.description}</strong><small>{new Date(item.createdAt).toLocaleString("vi-VN")}</small></div></div>)}</div></section>}
  </main>;
}
