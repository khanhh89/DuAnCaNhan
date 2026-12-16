import AxiosMockAdapter from "axios-mock-adapter";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { api } from "./client";
import type { TicketInput } from "./types";
import { createTicket } from "./tickets";
import { lookupPortalTicket, respondPortalQuote, submitPortalReview } from "./portal";

const mock = new AxiosMockAdapter(api);

beforeEach(() => {
  localStorage.setItem("repairhub.accessToken", "access-test");
  mock.reset();
});

afterEach(() => {
  localStorage.clear();
});

describe("frontend API contracts", () => {
  it("sends ticket identifiers and structured intake evidence to POST /tickets", async () => {
    const body: TicketInput = {
      customerId: "customer-1",
      deviceId: "device-1",
      issueDescription: "Không nhận sạc",
      priority: "NORMAL",
      evidences: [{
        phase: "INTAKE",
        objectKey: "intake-staging/upload-1",
        contentType: "image/jpeg",
        sha256: "c".repeat(64),
        description: "Ảnh mặt trước",
      }],
    };
    mock.onPost("/tickets").reply(200, { success: true, data: { ticketCode: "SRV-1" }, message: null });

    await createTicket(body);

    expect(mock.history.post[0].url).toBe("/tickets");
    expect(JSON.parse(mock.history.post[0].data)).toEqual(body);
  });

  it("uses the actual portal routes and nested request contracts", async () => {
    mock.onPost("/portal/lookup").reply(200, { success: true, data: {}, message: null });
    mock.onPost("/portal/quotation-response").reply(200, { success: true, data: {}, message: null });
    mock.onPost("/portal/review").reply(200, { success: true, data: {}, message: null });
    const lookup = { ticketCode: "SRV-1", phoneLast4: "1234" };

    await lookupPortalTicket(lookup);
    await respondPortalQuote({ lookup, approved: false, reason: "Tôi chưa đồng ý báo giá." });
    await submitPortalReview({ lookup, review: { score: 5, comment: "Tốt", feedbackTags: "on-time" } });

    expect(mock.history.post.map((request) => request.url)).toEqual([
      "/portal/lookup",
      "/portal/quotation-response",
      "/portal/review",
    ]);
    expect(JSON.parse(mock.history.post[1].data)).toEqual({
      lookup,
      approved: false,
      reason: "Tôi chưa đồng ý báo giá.",
    });
  });
});
