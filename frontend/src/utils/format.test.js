import { describe, it, expect, vi, afterEach } from "vitest";
import {
  formatMoney,
  formatDate,
  formatDateFull,
  formatRelative,
  isUpcoming,
  initials,
  categoryColor,
} from "../utils/format";

describe("formatMoney", () => {
  it("labels free events", () => {
    expect(formatMoney(0)).toBe("Free");
  });

  it("formats whole taka", () => {
    expect(formatMoney(800)).toBe("৳800");
  });

  it("uses Indian digit grouping (lakh/crore style)", () => {
    expect(formatMoney(125000)).toBe("৳1,25,000");
  });

  it("handles string numbers", () => {
    expect(formatMoney("250")).toBe("৳250");
  });
});

describe("formatDate", () => {
  it("renders en-GB short dates", () => {
    expect(formatDate("2026-08-21T12:00:00Z")).toMatch(/Aug 2026/);
  });

  it("falls back for missing dates", () => {
    expect(formatDate(null)).toBe("—");
    expect(formatDate("")).toBe("—");
  });
});

describe("formatDateFull", () => {
  it("includes weekday + day + month + year", () => {
    expect(formatDateFull("2026-08-21T12:00:00Z")).toMatch(/August 2026/);
  });

  it("falls back for missing dates", () => {
    expect(formatDateFull(undefined)).toBe("—");
  });
});

describe("formatRelative", () => {
  afterEach(() => vi.useRealTimers());

  it("returns 'just now' for fresh timestamps", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-08-01T12:00:00Z"));
    expect(formatRelative("2026-08-01T11:59:50Z")).toBe("just now");
  });

  it("formats minutes/hours/days", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-08-01T12:00:00Z"));
    expect(formatRelative("2026-08-01T11:30:00Z")).toBe("30m ago");
    expect(formatRelative("2026-08-01T08:00:00Z")).toBe("4h ago");
    expect(formatRelative("2026-07-30T12:00:00Z")).toBe("2d ago");
  });

  it("falls back to a date for anything older than a week", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-08-01T12:00:00Z"));
    expect(formatRelative("2026-06-01T12:00:00Z")).not.toBe("—");
  });

  it("falls back for missing values", () => {
    expect(formatRelative(null)).toBe("—");
  });
});

describe("isUpcoming", () => {
  afterEach(() => vi.useRealTimers());

  it("distinguishes future from past", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-08-01T12:00:00Z"));
    expect(isUpcoming("2026-08-10T12:00:00Z")).toBe(true);
    expect(isUpcoming("2026-07-01T12:00:00Z")).toBe(false);
  });
});

describe("initials", () => {
  it("takes the first letters of the first two words", () => {
    expect(initials("Ayesha Rahman")).toBe("AR");
  });

  it("handles single names", () => {
    expect(initials("Beyoncé")).toBe("B");
  });

  it("handles empty/whitespace input", () => {
    expect(initials("")).toBe("");
    expect(initials("   ")).toBe("");
  });

  it("uppercases lowercase input", () => {
    expect(initials("tanvir hasan")).toBe("TH");
  });
});

describe("categoryColor", () => {
  it("maps known categories to badge classes", () => {
    expect(categoryColor("Music")).toMatch(/^bg-/);
    expect(categoryColor("Food & Drink")).toMatch(/^bg-/);
  });

  it("falls back for unknown categories", () => {
    expect(categoryColor("Quantum Physics")).toBe("bg-stone-100 text-stone-700");
  });
});
