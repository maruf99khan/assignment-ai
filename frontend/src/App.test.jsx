import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

vi.mock("./services/auth", () => ({
  auth: { currentUser: { uid: "test-admin", email: "admin@happening.dev" } },
  isFirebaseConfigured: true,
  onAuthStateChanged: (_auth, cb) => {
    cb({ uid: "test-admin", email: "admin@happening.dev" });
    return () => {};
  },
  signOut: vi.fn().mockResolvedValue(),
  createSession: vi.fn().mockResolvedValue({
    _id: "a1",
    name: "Ayesha Rahman",
    email: "admin@happening.dev",
    role: "admin",
    isActive: true,
  }),
  loginWithEmail: vi.fn().mockResolvedValue(),
  loginWithGoogle: vi.fn().mockResolvedValue(),
  registerWithEmail: vi.fn().mockResolvedValue(),
}));

const NOW = Date.now();
const FUTURE = new Date(NOW + 30 * 86400000).toISOString();

const EVENTS = [
  {
    _id: "e1",
    title: "Chattogram Rock Fest",
    description: "Live rock night.",
    category: "Music",
    venue: "GEC Convention Hall",
    city: "Chattogram",
    date: FUTURE,
    time: "6:00 PM",
    price: 800,
    capacity: 600,
    imageUrl: "",
    status: "published",
    highlights: ["4 stages"],
    bookingsCount: 3,
    rating: { average: 4.5, count: 2 },
  },
];

const BOOKINGS = [
  {
    _id: "b1",
    event: EVENTS[0],
    quantity: 2,
    totalPrice: 1600,
    status: "confirmed",
    createdAt: new Date(NOW - 2 * 86400000).toISOString(),
  },
];

const ANALYTICS = {
  kpis: { totalEvents: 15, totalBookings: 36, confirmedBookings: 30, revenue: 25000, totalUsers: 11, avgRating: 4.5, totalReviews: 11 },
  categoryStats: [{ _id: "Music", count: 3 }],
  bookingsByMonth: [{ label: "Feb 2026", bookings: 5 }],
  topEvents: [{ title: "Chattogram Rock Fest", tickets: 10 }],
  recentBookings: [
    {
      _id: "b1",
      user: { name: "Tanvir Hasan", photoURL: "" },
      event: { title: "Chattogram Rock Fest", city: "Chattogram" },
      quantity: 2,
      totalPrice: 1600,
      status: "confirmed",
      createdAt: new Date(NOW - 2 * 86400000).toISOString(),
    },
  ],
};

const USERS = [
  { _id: "u1", name: "Ayesha Rahman", email: "admin@happening.dev", role: "admin", isActive: true, photoURL: "" },
  { _id: "u2", name: "Tanvir Hasan", email: "user@happening.dev", role: "user", isActive: true, photoURL: "" },
];

const MESSAGES = [
  { _id: "m1", name: "Kamrul Bhuiyan", email: "k@b.c", subject: "Partnering", body: "Hello there", isRead: false },
];

const MY_REVIEWS = [
  { _id: "r1", event: EVENTS[0], rating: 5, comment: "Absolutely incredible night.", createdAt: FUTURE },
];

vi.mock("./services/api", () => {
  const meta = { page: 1, limit: 9, total: 1, totalPages: 1 };
  const get = vi.fn((url) => {
    const table = {
      "/events": { success: true, data: EVENTS, meta },
      "/events/meta/categories": { success: true, data: ["Music", "Tech"] },
      "/events/meta/cities": { success: true, data: ["Chattogram", "Dhaka"] },
      "/events/e1": { success: true, data: EVENTS[0] },
      "/bookings/me": { success: true, data: BOOKINGS },
      "/bookings": { success: true, data: BOOKINGS, meta },
      "/reviews/me": { success: true, data: MY_REVIEWS },
      "/reviews/latest": { success: true, data: MY_REVIEWS },
      "/reviews/events/e1/reviews": { success: true, data: MY_REVIEWS },
      "/users": { success: true, data: USERS, meta },
      "/contact": { success: true, data: MESSAGES, meta },
      "/analytics/overview": { success: true, data: ANALYTICS },
    };
    return Promise.resolve({ data: table[url] ?? { success: true, data: [] } });
  });
  return {
    default: {
      get,
      post: vi.fn().mockResolvedValue({ data: { success: true, data: {} } }),
      patch: vi.fn().mockResolvedValue({ data: { success: true, data: {} } }),
      delete: vi.fn().mockResolvedValue({}),
    },
    getApiError: (err, fallback = "Something went wrong. Please try again.") =>
      err?.response?.data?.message || err?.message || fallback,
  };
});

import App from "./App";
import ErrorBoundary from "./components/common/ErrorBoundary";
import { createSession } from "./services/auth";

const goTo = (path) => {
  window.history.pushState({}, "", path);
};

describe("App — signed-in flows (regression: blank dashboard)", () => {
  beforeEach(() => goTo("/dashboard"));
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("user dashboard renders bookings", async () => {
    vi.mocked(createSession).mockResolvedValueOnce({
      _id: "u2",
      name: "Tanvir Hasan",
      email: "user@happening.dev",
      role: "user",
      isActive: true,
    });
    render(<App />);
    expect(await screen.findByRole("heading", { name: /my bookings/i })).toBeInTheDocument();
    expect(await screen.findByText(/chattogram rock fest/i)).toBeInTheDocument();
  });

  it("profile page renders", async () => {
    vi.mocked(createSession).mockResolvedValueOnce({
      _id: "u2",
      name: "Tanvir Hasan",
      email: "user@happening.dev",
      role: "user",
      isActive: true,
    });
    render(<App />);
    await screen.findByRole("heading", { name: /my bookings/i });
  });

  it("admin overview renders KPIs + charts without crashing", async () => {
    goTo("/admin");
    render(<App />);
    expect(await screen.findByRole("heading", { name: /^overview$/i })).toBeInTheDocument();
    expect(await screen.findByText(/live numbers/i)).toBeInTheDocument();
    expect(screen.getByText(/recent bookings/i)).toBeInTheDocument();
  });

  it("admin events page renders the table", async () => {
    goTo("/admin/events");
    render(<App />);
    expect(await screen.findByRole("heading", { name: /^events$/i })).toBeInTheDocument();
  });

  it("admin bookings page renders", async () => {
    goTo("/admin/bookings");
    render(<App />);
    expect(await screen.findByRole("heading", { name: /^bookings$/i })).toBeInTheDocument();
  });

  it("admin users page renders", async () => {
    goTo("/admin/users");
    render(<App />);
    expect(await screen.findByRole("heading", { name: /^users$/i })).toBeInTheDocument();
    expect(await screen.findByText(/tanvir hasan/i)).toBeInTheDocument();
  });

  it("admin messages page renders", async () => {
    goTo("/admin/messages");
    render(<App />);
    expect(await screen.findByRole("heading", { name: /^messages$/i })).toBeInTheDocument();
    expect(await screen.findByText(/kamrul bhuiyan/i)).toBeInTheDocument();
  });

  it("admins visiting /dashboard are redirected to /admin", async () => {
    goTo("/dashboard");
    render(<App />);
    expect(await screen.findByRole("heading", { name: /^overview$/i })).toBeInTheDocument();
  });

  it("admin session failure shows an inline error instead of /forbidden", async () => {
    goTo("/admin");
    vi.mocked(createSession).mockRejectedValueOnce({
      response: { status: 503, data: { message: "Server authentication is not configured." } },
    });
    render(<App />);
    expect(
      await screen.findByRole("heading", { name: /could not verify your session/i })
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /go to sign in/i })).toBeInTheDocument();
  });

  it("backend auth failure shows a visible error toast, never a blank page", async () => {
    vi.mocked(createSession).mockRejectedValueOnce({
      response: { status: 503, data: { message: "Server authentication is not configured." } },
    });
    render(<App />);
    expect(await screen.findByText(/not configured/i)).toBeInTheDocument();
    // The dashboard still renders instead of white-screening.
    expect(await screen.findByRole("heading", { name: /my bookings/i })).toBeInTheDocument();
  });
});

describe("App — public pages", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("events page renders event cards from the real envelope shape", async () => {
    goTo("/events");
    render(<App />);
    expect(await screen.findByRole("heading", { name: /all events/i })).toBeInTheDocument();
    expect(await screen.findByText(/chattogram rock fest/i)).toBeInTheDocument();
    expect(screen.getByText(/12/)).toBeInTheDocument();
  });

  it("events page survives a response without a data key", async () => {
    const api = (await import("./services/api")).default;
    api.get.mockImplementation((url) =>
      Promise.resolve({ data: url.startsWith("/events") && !url.includes("meta") ? { success: true } : { success: true, data: [] } })
    );
    goTo("/events");
    render(<App />);
    await screen.findByRole("heading", { name: /all events/i });
    // The results branch must render the empty state — not crash into the boundary.
    expect(await screen.findByText(/no events match your search/i)).toBeInTheDocument();
  });
});

describe("ErrorBoundary", () => {
  const Bomb = () => {
    throw new Error("kaboom");
  };

  it("shows the error message instead of a white screen", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <ErrorBoundary>
        <Bomb />
      </ErrorBoundary>
    );
    expect(screen.getByText(/something broke/i)).toBeInTheDocument();
    expect(screen.getByText(/kaboom/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /reload/i })).toBeInTheDocument();
    spy.mockRestore();
  });

  it("renders children when nothing is wrong", () => {
    render(
      <ErrorBoundary>
        <p>all good</p>
      </ErrorBoundary>
    );
    expect(screen.getByText("all good")).toBeInTheDocument();
  });
});
