export type WorkflowTicket = {
  ticketCode?: string;
  code?: string;
  issueDescription?: string;
  details?: string;
  status?: string;
};

export type WorkflowColumn = {
  title: string;
  status: string;
  tickets: Array<{ code: string; details: string; status: string }>;
};

const definitions = [
  { title: "Tiếp nhận", status: "RECEIVED" },
  { title: "Đang kiểm tra", status: "INSPECTING" },
  { title: "Chờ xác nhận", status: "WAITING_CONFIRMATION" },
  { title: "Đang sửa", status: "REPAIRING" },
] as const;

export function normalizeTicketColumns(
  tickets: WorkflowTicket[] | undefined,
): WorkflowColumn[] {
  const columns = definitions.map((column) => ({
    title: column.title,
    status: column.status,
    tickets: [] as Array<{ code: string; details: string; status: string }>,
  }));

  for (const ticket of tickets ?? []) {
    const column = columns.find((item) => item.status === ticket.status);
    if (!column) continue;
    column.tickets.push({
      code: ticket.ticketCode ?? ticket.code ?? "Không rõ mã",
      details: ticket.issueDescription ?? ticket.details ?? "Phiếu sửa chữa",
      status: ticket.status ?? column.status,
    });
  }

  return columns;
}
