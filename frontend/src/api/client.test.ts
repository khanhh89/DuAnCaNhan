import AxiosMockAdapter from "axios-mock-adapter";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { api } from "./client";

const mock = new AxiosMockAdapter(api);

beforeEach(() => {
  localStorage.clear();
  mock.reset();
});

afterEach(() => {
  window.removeEventListener("repairhub:unauthorized", () => undefined);
});

describe("authenticated API client", () => {
  it("adds the current access token to requests", async () => {
    localStorage.setItem("repairhub.accessToken", "access-current");
    mock.onGet("/tickets").reply((config) => [
      200,
      { authorization: config.headers?.Authorization },
    ]);

    const response = await api.get("/tickets");

    expect(response.data.authorization).toBe("Bearer access-current");
  });

  it("concurrentUnauthorizedRequestsShareOneRefresh", async () => {
    localStorage.setItem("repairhub.accessToken", "expired");
    localStorage.setItem("repairhub.refreshToken", "refresh-old");
    mock.onGet("/tickets").replyOnce(401).onGet("/tickets").reply(200, { data: "tickets" });
    mock.onGet("/dashboard").replyOnce(401).onGet("/dashboard").reply(200, { data: "dashboard" });
    mock.onPost("/auth/refresh").reply(200, {
      data: { accessToken: "access-new", refreshToken: "refresh-new" },
    });

    const [tickets, dashboard] = await Promise.all([
      api.get("/tickets"),
      api.get("/dashboard"),
    ]);

    expect(tickets.data.data).toBe("tickets");
    expect(dashboard.data.data).toBe("dashboard");
    expect(mock.history.post.filter((request) => request.url === "/auth/refresh")).toHaveLength(1);
    expect(mock.history.get).toHaveLength(4);
    expect(mock.history.get.slice(2).every((request) => request.headers?.Authorization === "Bearer access-new")).toBe(true);
  });

  it("failedRefreshClearsSession", async () => {
    localStorage.setItem("repairhub.accessToken", "expired");
    localStorage.setItem("repairhub.refreshToken", "invalid-refresh");
    localStorage.setItem("repairhub.user", JSON.stringify({ id: "staff-1" }));
    mock.onGet("/tickets").reply(401);
    mock.onPost("/auth/refresh").reply(401);
    const unauthorized = new Promise<void>((resolve) => {
      window.addEventListener("repairhub:unauthorized", () => resolve(), { once: true });
    });

    await expect(api.get("/tickets")).rejects.toMatchObject({ response: { status: 401 } });
    await unauthorized;

    expect(localStorage.getItem("repairhub.accessToken")).toBeNull();
    expect(localStorage.getItem("repairhub.refreshToken")).toBeNull();
    expect(localStorage.getItem("repairhub.user")).toBeNull();
  });

  it("missingRefreshTokenClearsSession", async () => {
    localStorage.setItem("repairhub.accessToken", "expired");
    localStorage.setItem("repairhub.user", JSON.stringify({ id: "staff-1" }));
    mock.onGet("/tickets").reply(401);
    const unauthorized = new Promise<void>((resolve) => {
      window.addEventListener("repairhub:unauthorized", () => resolve(), { once: true });
    });

    await expect(api.get("/tickets")).rejects.toMatchObject({ response: { status: 401 } });
    await unauthorized;

    expect(localStorage.getItem("repairhub.accessToken")).toBeNull();
    expect(localStorage.getItem("repairhub.refreshToken")).toBeNull();
    expect(localStorage.getItem("repairhub.user")).toBeNull();
  });
});
