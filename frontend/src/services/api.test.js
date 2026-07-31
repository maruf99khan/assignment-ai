import { describe, it, expect } from "vitest";
import api, { getApiError } from "./api";

describe("axios instance", () => {
  it("defaults baseURL to /api so the Vite proxy is actually used", () => {
    expect(api.defaults.baseURL).toBe("/api");
  });
});

describe("getApiError", () => {
  it("prefers the backend's message", () => {
    const error = { response: { data: { message: "Only 3 ticket(s) left" } } };
    expect(getApiError(error)).toBe("Only 3 ticket(s) left");
  });

  it("falls back to error.message for network errors", () => {
    expect(getApiError(new Error("Network Error"))).toBe("Network Error");
  });

  it("uses the caller's fallback as a last resort", () => {
    expect(getApiError({}, "Default message")).toBe("Default message");
  });

  it("ignores undefined errors", () => {
    expect(getApiError(undefined)).toBe("Something went wrong. Please try again.");
  });
});
