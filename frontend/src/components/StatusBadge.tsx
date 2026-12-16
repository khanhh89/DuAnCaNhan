const statusNames: Record<string, string> = {
  RECEIVED: "Tiếp nhận",
  INSPECTING: "Đang kiểm tra",
  QUOTED: "Đã lập báo giá",
  WAITING_CONFIRMATION: "Chờ xác nhận",
  REPAIRING: "Đang sửa chữa",
  QA_CHECKING: "Kiểm tra chất lượng",
  COMPLETED: "Hoàn tất",
  DELIVERED: "Đã bàn giao",
  ON_HOLD: "Tạm dừng",
  CANCELLED: "Đã hủy",
  ACTIVE: "Đang hiệu lực",
  EXPIRED: "Hết hạn",
  VOIDED: "Đã hủy hiệu lực",
  OPEN: "Đang xử lý",
  RESOLVED: "Đã xử lý",
};

export default function StatusBadge({ status }: { status: string }) {
  return <span className={`status-badge status-${status.toLowerCase()}`}>{statusNames[status] ?? status}</span>;
}
