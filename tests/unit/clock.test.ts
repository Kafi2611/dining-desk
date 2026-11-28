import { describe, it, expect, vi, afterEach } from "vitest";
import { now } from "@/lib/services/clock";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

describe("clock now()", () => {
  it("returns the real time when E2E_FIXED_NOW is not set", () => {
    vi.stubEnv("E2E_FIXED_NOW", "");
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-26T10:00:00Z"));

    expect(now().toISOString()).toBe("2026-11-26T10:00:00.000Z");
  });

  it("returns the fixed time when E2E_FIXED_NOW is set", () => {
    vi.stubEnv("E2E_FIXED_NOW", "2026-11-28T12:00:00+06:00");

    expect(now().toISOString()).toBe("2026-11-28T06:00:00.000Z");
  });

  it("falls back to the real time when E2E_FIXED_NOW is not a valid date", () => {
    vi.stubEnv("E2E_FIXED_NOW", "not-a-date");
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-26T10:00:00Z"));

    expect(now().toISOString()).toBe("2026-11-26T10:00:00.000Z");
  });
});
