import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import AxiosMockAdapter from "axios-mock-adapter";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { api } from "../api/client";
import { AuthProvider, useAuth } from "./AuthContext";

const mock = new AxiosMockAdapter(api);

function AuthControls() {
  const { user, login, logout } = useAuth();

  return (
    <div>
      <span>{user?.email ?? "Chưa đăng nhập"}</span>
      <button onClick={() => void login("an@example.com", "password-123")}>Đăng nhập</button>
      <button onClick={() => void logout().catch(() => undefined)}>Đăng xuất</button>
    </div>
  );
}

beforeEach(() => {
  localStorage.clear();
  mock.reset();
});

afterEach(() => mock.reset());

describe("AuthContext session lifecycle", () => {
  it("persists the returned user and both tokens, then clears them when logout fails", async () => {
    mock.onPost("/auth/login").reply(200, {
      success: true,
      data: {
        accessToken: "access-token",
        refreshToken: "refresh-token",
        tokenType: "Bearer",
        expiresIn: 900,
        user: {
          id: "user-1",
          fullName: "Nguyen An",
          email: "an@example.com",
          role: "ADMIN",
          branchId: "branch-1",
          status: "ACTIVE",
        },
      },
      message: null,
    });
    mock.onPost("/auth/logout").reply(503, {
      success: false,
      data: null,
      message: "Service unavailable",
    });
    render(<AuthProvider><AuthControls /></AuthProvider>);

    fireEvent.click(screen.getByRole("button", { name: "Đăng nhập" }));

    await screen.findByText("an@example.com");
    expect(localStorage.getItem("repairhub.accessToken")).toBe("access-token");
    expect(localStorage.getItem("repairhub.refreshToken")).toBe("refresh-token");
    expect(JSON.parse(localStorage.getItem("repairhub.user") ?? "{}")).toMatchObject({
      id: "user-1",
      email: "an@example.com",
    });

    fireEvent.click(screen.getByRole("button", { name: "Đăng xuất" }));

    await waitFor(() => expect(screen.getByText("Chưa đăng nhập")).toBeInTheDocument());
    expect(localStorage.getItem("repairhub.accessToken")).toBeNull();
    expect(localStorage.getItem("repairhub.refreshToken")).toBeNull();
    expect(localStorage.getItem("repairhub.user")).toBeNull();
  });
});
