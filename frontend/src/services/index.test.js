import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../services/api", () => ({
  default: {
    get: vi.fn().mockResolvedValue({ data: { data: {} } }),
    post: vi.fn().mockResolvedValue({ data: { data: {} } }),
    patch: vi.fn().mockResolvedValue({ data: { data: {} } }),
    delete: vi.fn().mockResolvedValue({}),
  },
}));

const api = (await import("../services/api")).default;
const { eventService, bookingService, reviewService, userService, analyticsService, contactService } = await import(
  "../services/index"
);

const paramOf = (mock) => mock.mock.calls.at(-1)[1]?.params;

describe("eventService → backend contract", () => {
  beforeEach(() => vi.clearAllMocks());

  it("list passes through filter params", async () => {
    await eventService.list({ q: "rock", category: "Music", page: 2 });
    expect(api.get).toHaveBeenCalledWith("/events", {
      params: { q: "rock", category: "Music", page: 2 },
    });
  });

  it("list defaults to an empty param set", async () => {
    await eventService.list();
    expect(paramOf(api.get)).toEqual({});
  });

  it("get targets /events/:id", async () => {
    await eventService.get("abc123");
    expect(api.get).toHaveBeenCalledWith("/events/abc123");
  });

  it("create posts to /events with the payload", async () => {
    const payload = { title: "QA", price: 0 };
    await eventService.create(payload);
    expect(api.post).toHaveBeenCalledWith("/events", payload);
  });

  it("update patches /events/:id", async () => {
    await eventService.update("abc123", { capacity: 50 });
    expect(api.patch).toHaveBeenCalledWith("/events/abc123", { capacity: 50 });
  });

  it("remove deletes /events/:id", async () => {
    await eventService.remove("abc123");
    expect(api.delete).toHaveBeenCalledWith("/events/abc123");
  });
});

describe("bookingService → backend contract", () => {
  beforeEach(() => vi.clearAllMocks());

  it("create posts eventId + quantity", async () => {
    await bookingService.create("abc123", 3);
    expect(api.post).toHaveBeenCalledWith("/bookings", { eventId: "abc123", quantity: 3 });
  });

  it("mine targets /bookings/me", async () => {
    await bookingService.mine();
    expect(api.get).toHaveBeenCalledWith("/bookings/me");
  });

  it("cancel patches /bookings/:id/cancel", async () => {
    await bookingService.cancel("abc123");
    expect(api.patch).toHaveBeenCalledWith("/bookings/abc123/cancel");
  });

  it("setStatus patches /bookings/:id/status", async () => {
    await bookingService.setStatus("abc123", "cancelled");
    expect(api.patch).toHaveBeenCalledWith("/bookings/abc123/status", { status: "cancelled" });
  });
});

describe("reviewService → backend contract", () => {
  beforeEach(() => vi.clearAllMocks());

  it("forEvent targets /reviews/events/:id/reviews", async () => {
    await reviewService.forEvent("abc123");
    expect(api.get).toHaveBeenCalledWith("/reviews/events/abc123/reviews");
  });

  it("create posts to /reviews/events/:id/reviews", async () => {
    await reviewService.create("abc123", 5, "Great event!");
    expect(api.post).toHaveBeenCalledWith("/reviews/events/abc123/reviews", {
      rating: 5,
      comment: "Great event!",
    });
  });

  it("latest passes the limit param", async () => {
    await reviewService.latest(4);
    expect(paramOf(api.get)).toEqual({ limit: 4 });
  });

  it("update patches /reviews/:id", async () => {
    await reviewService.update("abc123", { comment: "Updated" });
    expect(api.patch).toHaveBeenCalledWith("/reviews/abc123", { comment: "Updated" });
  });
});

describe("user/analytics/contact services → backend contract", () => {
  beforeEach(() => vi.clearAllMocks());

  it("me targets /users/me", async () => {
    await userService.me();
    expect(api.get).toHaveBeenCalledWith("/users/me");
  });

  it("setRole patches /users/:id/role", async () => {
    await userService.setRole("abc123", "admin");
    expect(api.patch).toHaveBeenCalledWith("/users/abc123/role", { role: "admin" });
  });

  it("analytics overview targets /analytics/overview", async () => {
    await analyticsService.overview();
    expect(api.get).toHaveBeenCalledWith("/analytics/overview");
  });

  it("contact send posts to /contact", async () => {
    const payload = { name: "QA", subject: "Hi", body: "Body" };
    await contactService.send(payload);
    expect(api.post).toHaveBeenCalledWith("/contact", payload);
  });

  it("setRead patches /contact/:id/read", async () => {
    await contactService.setRead("abc123", true);
    expect(api.patch).toHaveBeenCalledWith("/contact/abc123/read", { isRead: true });
  });
});
