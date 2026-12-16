import AxiosMockAdapter from "axios-mock-adapter";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { api } from "./client";
import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "./monitoring";

const mock = new AxiosMockAdapter(api);

beforeEach(() => mock.reset());
afterEach(() => mock.reset());

describe("notification API", () => {
  it("returns backend notification fields and unread count", async () => {
    const payload = {
      unreadCount: 1,
      items: [{
        id: "notification-1",
        eventType: "SLA_WARNING",
        title: "Phiếu sắp đến hạn",
        content: "SRV-1001 · còn 22 phút",
        targetUrl: "/staff/workflow",
        referenceId: "ticket-1",
        read: false,
        createdAt: "2026-12-16T10:00:00Z",
      }],
    };
    mock.onGet("/notifications").reply(200, { success: true, data: payload, message: null });

    const result = await listNotifications();

    expect(result).toEqual(payload);
    expect(result.items[0].eventType).toBe("SLA_WARNING");
    expect(result.items[0].content).toContain("22 phút");
  });

  it("uses the notification read and read-all backend routes", async () => {
    mock.onPatch("/notifications/notification-1/read").reply(200, {
      success: true,
      data: null,
      message: null,
    });
    mock.onPost("/notifications/read-all").reply(200, {
      success: true,
      data: null,
      message: null,
    });

    await markNotificationRead("notification-1");
    await markAllNotificationsRead();

    expect(mock.history.patch[0].url).toBe("/notifications/notification-1/read");
    expect(mock.history.post[0].url).toBe("/notifications/read-all");
  });
});
