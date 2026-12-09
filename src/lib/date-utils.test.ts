import { describe, expect, it } from "vitest";
import { resolveDateRange, UnsupportedDateRangeError } from "./date-utils";

describe("resolveDateRange", () => {
  it.each([
    ["last week", "2025-06-18", "2025-06-09", "2025-06-15"], // midweek
    ["last week", "2025-06-16", "2025-06-09", "2025-06-15"], // Monday
    ["last week", "2025-06-22", "2025-06-09", "2025-06-15"], // Sunday
    ["this week", "2025-06-18", "2025-06-16", "2025-06-18"],
    ["this week", "2025-06-16", "2025-06-16", "2025-06-16"],
    ["this week", "2025-06-22", "2025-06-16", "2025-06-22"],
    ["last month", "2025-03-15", "2025-02-01", "2025-02-28"],
    ["last month", "2024-01-05", "2023-12-01", "2023-12-31"],
    ["this month", "2025-03-15", "2025-03-01", "2025-03-15"],
    ["this month", "2025-01-02", "2025-01-01", "2025-01-02"],
    ["last 7 days", "2025-01-03", "2024-12-28", "2025-01-03"],
    ["last 30 days", "2025-03-01", "2025-01-31", "2025-03-01"],
  ] as const)("resolves %s from %s", (period, reference, startDate, endDate) => {
    expect(resolveDateRange(period, reference)).toEqual({ period, startDate, endDate });
  });

  it("accepts Date inputs without shifting a local calendar date", () => {
    expect(resolveDateRange("this month", new Date(2025, 0, 2))).toEqual({
      period: "this month", startDate: "2025-01-01", endDate: "2025-01-02",
    });
  });

  it("rejects unsupported phrases instead of guessing", () => {
    expect(() => resolveDateRange("previous quarter", "2025-06-18")).toThrow(UnsupportedDateRangeError);
    expect(() => resolveDateRange("previous quarter", "2025-06-18")).toThrow(/Supported ranges/);
  });

  it("rejects invalid reference dates", () => {
    expect(() => resolveDateRange("this week", "2025-02-30")).toThrow(RangeError);
  });
});
