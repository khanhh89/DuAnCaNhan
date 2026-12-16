import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Outlet, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as directoryApi from "../api/directory";
import * as monitoringApi from "../api/monitoring";
import { AuthProvider } from "../context/AuthContext";
import StaffLayout from "./StaffLayout";

const userProfile = {
  id: "staff-1",
  fullName: "Nguyễn An",
  email: "an@example.com",
  role: "ADMIN" as const,
  branchId: "branch-1",
};

function renderLayout() {
  localStorage.setItem("repairhub.accessToken", "access-token");
  localStorage.setItem("repairhub.user", JSON.stringify(userProfile));
  return render(
    <MemoryRouter initialEntries={["/staff"]}>
      <AuthProvider>
        <Routes>
          <Route path="/staff" element={<StaffLayout />}>
            <Route index element={<Outlet />} />
          </Route>
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(directoryApi, "listBranches").mockResolvedValue([
    { id: "branch-1", name: "Hà Đông", code: "HD" },
  ]);
  vi.spyOn(monitoringApi, "listNotifications").mockResolvedValue({
    unreadCount: 1,
    items: [{
      id: "notification-1",
      eventType: "SLA_WARNING",
      title: "Phiếu sắp đến hạn SLA",
      content: "SRV-1001 · còn 22 phút",
      read: false,
      createdAt: "2026-12-16T10:00:00Z",
    }],
  });
  vi.spyOn(monitoringApi, "markNotificationRead").mockResolvedValue(undefined);
  vi.spyOn(monitoringApi, "markAllNotificationsRead").mockResolvedValue(undefined);
});

afterEach(() => vi.restoreAllMocks());

describe("staff layout API state", () => {
  it("shows the authenticated branch and backend unread count/items", async () => {
    renderLayout();

    expect(await screen.findByText("Hà Đông")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Thông báo" })).toHaveTextContent("1");
    await userEvent.click(screen.getByRole("button", { name: "Thông báo" }));
    expect(await screen.findByText("Phiếu sắp đến hạn SLA")).toBeInTheDocument();
    expect(screen.getByText("SRV-1001 · còn 22 phút")).toBeInTheDocument();
  });

  it("marks one notification read and can mark all read", async () => {
    const user = userEvent.setup();
    renderLayout();
    await user.click(screen.getByRole("button", { name: "Thông báo" }));

    await user.click(await screen.findByRole("button", { name: "Đánh dấu đã đọc: Phiếu sắp đến hạn SLA" }));
    await waitFor(() => expect(monitoringApi.markNotificationRead).toHaveBeenCalledWith("notification-1"));

    await user.click(screen.getByRole("button", { name: "Đánh dấu tất cả đã đọc" }));
    await waitFor(() => expect(monitoringApi.markAllNotificationsRead).toHaveBeenCalled());
  });

  it("shows notification loading errors with a retry action", async () => {
    vi.spyOn(monitoringApi, "listNotifications")
      .mockRejectedValueOnce(new Error("Không thể tải thông báo"))
      .mockResolvedValueOnce({ unreadCount: 0, items: [] });
    renderLayout();
    await userEvent.click(screen.getByRole("button", { name: "Thông báo" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Không thể tải thông báo");
    fireEvent.click(screen.getByRole("button", { name: "Thử lại thông báo" }));
    expect(await screen.findByText("Không có thông báo.")).toBeInTheDocument();
  });
});
