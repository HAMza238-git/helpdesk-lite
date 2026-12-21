import { describe, expect, it } from "vitest";
import { parsePage, parsePriority, parseStatus } from "./constants";

describe("parsePage", () => {
  it("reads a valid page number", () => {
    expect(parsePage("3")).toBe(3);
  });

  it("falls back to page 1 for missing or invalid values", () => {
    expect(parsePage(null)).toBe(1);
    expect(parsePage("abc")).toBe(1);
    expect(parsePage("0")).toBe(1);
    expect(parsePage("-5")).toBe(1);
    expect(parsePage("1.5")).toBe(1);
  });
});

describe("parseStatus and parsePriority", () => {
  it("accept the values the API knows", () => {
    expect(parseStatus("in_progress")).toBe("in_progress");
    expect(parsePriority("urgent")).toBe("urgent");
  });

  it("fall back to 'all' for anything else", () => {
    expect(parseStatus("banana")).toBe("all");
    expect(parseStatus(null)).toBe("all");
    expect(parsePriority("")).toBe("all");
  });
});