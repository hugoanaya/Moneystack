import { describe, expect, it } from "vitest";
import { formatDay, isDay, toDay } from "./dates";
import { formatCents, parseAmount, toAmount } from "./money";

describe("parseAmount", () => {
  it.each([
    ["12.50", 1250],
    ["$1,012.35", 101235],
    ["5", 500],
    ["5.", 500],
    [".5", 50],
    ["1.15", 115],
    ["999999999.99", 99999999999],
  ])("reads %s", (input, cents) => expect(parseAmount(input)).toBe(cents));

  it.each(["", "abc", "0", "0.00", "-5", "1.234", "1e5", "1234567890"])("rejects %j", (input) =>
    expect(parseAmount(input)).toBeNull(),
  );
});

it.each([1, 50, 115, 1250, 101235, 99999999999])("fills in %d cents as an amount that reads back the same", (cents) =>
  expect(parseAmount(toAmount(cents))).toBe(cents),
);

it("formats cents as dollars", () => expect(formatCents(101235)).toBe("$1,012.35"));

describe("dates", () => {
  it("uses the local calendar day", () => expect(toDay(new Date(2027, 0, 1, 23, 59))).toBe("2027-01-01"));

  it.each(["2026-02-30", "2026-13-01", "2026-1-1", "", "0000-01-01"])("rejects %j", (day) =>
    expect(isDay(day)).toBe(false),
  );
  it("accepts a leap day", () => expect(isDay("2028-02-29")).toBe(true));

  it("labels days relative to today", () => {
    expect(formatDay("2027-01-01", "2027-01-01")).toBe("today");
    expect(formatDay("2027-01-02", "2027-01-20")).toBe("Jan 2");
    expect(formatDay("2026-12-31", "2027-01-01")).toBe("Dec 31, 2026");
  });
});
