import { describe, expect, it } from "vitest";
import { parseIntegerInput } from "@/lib/input";

describe("parseIntegerInput", () => {
  it.each([
    ["52", 52],
    [" 7 ", 7],
    ["-3", -3],
  ])("accepts %j as %i", (raw, expected) => {
    expect(parseIntegerInput(raw)).toBe(expected);
  });

  it.each(["", "  ", "2.5", "abc", "1e3", "-", "12a"])("rejects %j", (raw) => {
    expect(parseIntegerInput(raw)).toBeNull();
  });
});
