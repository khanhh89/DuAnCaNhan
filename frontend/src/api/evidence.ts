import axios from "axios";
import { apiPost, type EntityId, type EvidenceInput } from "./types";
import { persistEvidence } from "./tickets";

export type UploadTarget = {
  objectKey: string;
  uploadUrl: string;
  expiresInSeconds: number;
};

async function sha256(file: File): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function requestEvidenceUpload(
  file: File,
  ticketId?: EntityId,
): Promise<UploadTarget> {
  const params = { filename: file.name, contentType: file.type };
  return ticketId
    ? apiPost(`/tickets/${ticketId}/evidence/upload-url`, null, { params })
    : apiPost("/evidence/intake-upload-url", null, { params });
}

export async function uploadEvidence(
  file: File,
  phase: EvidenceInput["phase"],
  ticketId?: EntityId,
  description?: string,
): Promise<EvidenceInput> {
  const target = await requestEvidenceUpload(file, ticketId);
  await axios.put(target.uploadUrl, file, {
    headers: { "Content-Type": file.type || "application/octet-stream" },
  });
  return {
    phase,
    objectKey: target.objectKey,
    contentType: file.type || "application/octet-stream",
    sha256: await sha256(file),
    description,
  };
}

export async function persistTicketEvidence(
  ticketId: EntityId,
  file: File,
  phase: EvidenceInput["phase"],
  description?: string,
) {
  const evidence = await uploadEvidence(file, phase, ticketId, description);
  return persistEvidence(ticketId, evidence);
}
