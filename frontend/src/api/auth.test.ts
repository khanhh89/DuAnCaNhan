import AxiosMockAdapter from "axios-mock-adapter";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { api } from "./client";
import { login, logout } from "./auth";

const mock = new AxiosMockAdapter(api);

beforeEach(() => mock.reset());
afterEach(() => mock.reset());

describe("authentication API", () => {
  it("sends credentials to the backend and returns the authenticated profile", async () => {
    const result = {
      accessToken: "access-token",
      refreshToken: "refresh-token",
      tokenType: "Bearer",
      expiresIn: 900,
      user: {
        id: "user-1",
        fullName: "Nguyen An",
        email: "an@example.com",
        role: "ADMIN" as const,
        branchId: "branch-1",
        status: "ACTIVE" as const,
      },
    };
    mock.onPost("/auth/login", { email: "an@example.com", password: "password-123" }).reply(200, {
      success: true,
      data: result,
      message: null,
    });

    await expect(login("an@example.com", "password-123")).resolves.toEqual(result);
    expect(mock.history.post[0].url).toBe("/auth/login");
  });

  it("sends the refresh token when logging out", async () => {
    mock.onPost("/auth/logout", { refreshToken: "refresh-token" }).reply(200, {
      success: true,
      data: null,
      message: "Logged out",
    });

    await expect(logout("refresh-token")).resolves.toBeNull();
    expect(mock.history.post[0].data).toBe(JSON.stringify({ refreshToken: "refresh-token" }));
  });
});
