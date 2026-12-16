import { describe, expect, it } from "vitest";
import { normalizeTicketColumns } from "./workflowData";

describe("normalizeTicketColumns", () => {
  it("starts with empty workflow columns instead of sample tickets", () => {
    expect(normalizeTicketColumns(undefined)).toEqual([
      { title: "Tiếp nhận", status: "RECEIVED", tickets: [] },
      { title: "Đang kiểm tra", status: "INSPECTING", tickets: [] },
      { title: "Chờ xác nhận", status: "WAITING_CONFIRMATION", tickets: [] },
      { title: "Đang sửa", status: "REPAIRING", tickets: [] },
    ]);
  });

  it("groups API tickets by SRS status", () => {
    const result = normalizeTicketColumns([
      { ticketCode: "SRV-001", issueDescription: "Không lên nguồn", status: "RECEIVED" },
      { ticketCode: "SRV-002", issueDescription: "Thay màn hình", status: "REPAIRING" },
    ]);

    expect(result[0].tickets).toEqual([
      { code: "SRV-001", details: "Không lên nguồn", status: "RECEIVED" },
    ]);
    expect(result[3].tickets).toEqual([
      { code: "SRV-002", details: "Thay màn hình", status: "REPAIRING" },
    ]);
  });
});
