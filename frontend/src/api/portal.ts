import { apiGet, apiPost, type PortalLookup, type PortalTicketView } from "./types";

export function lookupPortalTicket(lookup: PortalLookup): Promise<PortalTicketView> {
  return apiPost("/portal/lookup", lookup);
}

export function respondPortalQuote(input: {
  lookup: PortalLookup;
  approved: boolean;
  reason?: string;
}) {
  return apiPost("/portal/quotation-response", input);
}

export function submitPortalReview(input: {
  lookup: PortalLookup;
  review: { score: number; comment?: string; feedbackTags?: string };
}) {
  return apiPost("/portal/review", input);
}

export function listReviews() {
  return apiGet("/reviews");
}
