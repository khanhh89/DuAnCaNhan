import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as directoryApi from "../../api/directory";
import type { UserProfile } from "../../api/types";
import { AuthProvider } from "../../context/AuthContext";
import AdminRbacPage from "./AdminRbacPage";

const branch = { id: "branch-1", name: "Hà Đông", code: "HD" };
const admin = {
  id: "admin-1",
  fullName: "Quản trị",
  email: "admin@example.com",
  role: "ADMIN" as const,
  branchId: "branch-1",
  status: "ACTIVE" as const,
};
const employee = {
  id: "staff-1",
  fullName: "Nguyễn An",
  email: "an@example.com",
  role: "TECHNICIAN" as const,
  branchId: "branch-1",
  status: "ACTIVE" as const,
};

function renderPage(user: UserProfile = admin) {
  localStorage.setItem("repairhub.accessToken", "access-token");
  localStorage.setItem("repairhub.user", JSON.stringify(user));
  return render(<AuthProvider><AdminRbacPage /></AuthProvider>);
}

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(directoryApi, "listBranches").mockResolvedValue([branch]);
  vi.spyOn(directoryApi, "listUsers").mockResolvedValue([employee]);
});

afterEach(() => vi.restoreAllMocks());

describe("user administration", () => {
  it("loads real users and resolves their branch and account status", async () => {
    renderPage();

    expect(await screen.findByText("an@example.com")).toBeInTheDocument();
    expect(screen.getByText("Hà Đông")).toBeInTheDocument();
    expect(screen.getByText("Đang hoạt động")).toBeInTheDocument();
    expect(directoryApi.listUsers).toHaveBeenCalled();
  });

  it("sends search and role filters to the backend", async () => {
    const user = userEvent.setup();
    renderPage();

    await user.clear(screen.getByPlaceholderText("Tìm tên hoặc email nhân viên..."));
    await user.type(screen.getByPlaceholderText("Tìm tên hoặc email nhân viên..."), "Nguyễn");
    await user.selectOptions(screen.getByRole("combobox", { name: "Lọc vai trò" }), "TECHNICIAN");

    await waitFor(() => expect(directoryApi.listUsers).toHaveBeenLastCalledWith({
      q: "Nguyễn",
      role: "TECHNICIAN",
    }));
  });

  it("creates an employee using the backend role and branch identifiers", async () => {
    const user = userEvent.setup();
    vi.spyOn(directoryApi, "createUser").mockResolvedValue({
      ...employee,
      id: "staff-2",
      email: "new@example.com",
    });
    renderPage();
    await user.click(await screen.findByRole("button", { name: "Thêm nhân viên" }));
    await user.type(screen.getByLabelText("Họ và tên"), "Nhân viên mới");
    await user.type(screen.getByLabelText("Email"), "new@example.com");
    await user.type(screen.getByLabelText("Mật khẩu"), "secure-pass");
    await user.selectOptions(screen.getByLabelText("Vai trò"), "RECEPTIONIST");
    await user.selectOptions(screen.getByLabelText("Chi nhánh"), "branch-1");
    await user.click(screen.getByRole("button", { name: "Tạo tài khoản" }));

    await waitFor(() => expect(directoryApi.createUser).toHaveBeenCalledWith({
      fullName: "Nhân viên mới",
      email: "new@example.com",
      password: "secure-pass",
      role: "RECEPTIONIST",
      branchId: "branch-1",
    }));
  });

  it("updates an employee profile and status, and deletes through the API", async () => {
    const user = userEvent.setup();
    const updateUser = vi.spyOn(directoryApi, "updateUser").mockResolvedValue(employee);
    const setUserActive = vi.spyOn(directoryApi, "setUserActive").mockResolvedValue({
      ...employee,
      status: "LOCKED",
    });
    const deleteUser = vi.spyOn(directoryApi, "deleteUser").mockResolvedValue(undefined);
    vi.spyOn(window, "confirm").mockReturnValue(true);
    renderPage();

    const row = await screen.findByRole("row", { name: /an@example\.com/ });
    await user.click(within(row).getByRole("button", { name: "Sửa Nguyễn An" }));
    await user.clear(screen.getByLabelText("Họ và tên"));
    await user.type(screen.getByLabelText("Họ và tên"), "Nguyễn An cập nhật");
    await user.click(screen.getByRole("button", { name: "Lưu thay đổi" }));
    await waitFor(() => expect(updateUser).toHaveBeenCalledWith("staff-1", expect.objectContaining({
      fullName: "Nguyễn An cập nhật",
    })));

    await user.click(within(row).getByRole("button", { name: "Khóa tài khoản Nguyễn An" }));
    await waitFor(() => expect(setUserActive).toHaveBeenCalledWith("staff-1", false));

    await user.click(within(row).getByRole("button", { name: "Xóa Nguyễn An" }));
    await waitFor(() => expect(deleteUser).toHaveBeenCalledWith("staff-1"));
  });

  it("distinguishes an empty directory from a failed request and permits retry", async () => {
    const listUsers = vi.spyOn(directoryApi, "listUsers")
      .mockRejectedValueOnce(new Error("Không thể tải danh sách nhân viên"))
      .mockResolvedValueOnce([]);
    renderPage();

    expect(await screen.findByRole("alert")).toHaveTextContent("Không thể tải danh sách nhân viên");
    fireEvent.click(screen.getByRole("button", { name: "Thử lại" }));
    expect(await screen.findByText("Chưa có nhân viên phù hợp.")).toBeInTheDocument();
    expect(listUsers).toHaveBeenCalledTimes(2);
  });

  it("allows managers to read users without exposing mutation actions", async () => {
    renderPage({
      ...admin,
      role: "MANAGER",
    });

    expect(await screen.findByText("an@example.com")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Thêm nhân viên" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Sửa Nguyễn An" })).not.toBeInTheDocument();
  });

  it("denies user administration to roles outside ADMIN and MANAGER", async () => {
    renderPage({
      ...employee,
      role: "TECHNICIAN",
    });

    expect(await screen.findByRole("alert")).toHaveTextContent("Bạn không có quyền truy cập chức năng quản lý người dùng.");
    expect(directoryApi.listUsers).not.toHaveBeenCalled();
  });
});
