import { createTicket } from "./tickets";
import { uploadEvidence } from "./evidence";
import type { TicketInput, TicketView } from "./types";

export type IntakeFormData = Omit<TicketInput, "evidences"> & {
  evidenceFiles: File[];
};

export async function submitIntake(input: IntakeFormData): Promise<TicketView> {
  if (!input.customerId || !input.deviceId) {
    throw new Error("Hãy chọn khách hàng và thiết bị trước khi tạo phiếu.");
  }
  if (!input.evidenceFiles.length) {
    throw new Error("Cần ít nhất một ảnh hiện trạng trước khi tạo phiếu.");
  }

  const evidences = await Promise.all(
    input.evidenceFiles.map((file) => uploadEvidence(file, "INTAKE", undefined, file.name)),
  );
  const { evidenceFiles, ...ticket } = input;
  return createTicket({ ...ticket, evidences });
}
