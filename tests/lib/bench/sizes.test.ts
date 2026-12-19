import { describe, expect, it } from "vitest";
import { DEFAULT_SIZES, MAX_CUSTOM_SIZE, parseCustomSize } from "@/lib/bench/sizes";

describe("parseCustomSize", () => {
  it("accepts a new whole number in range", () => {
    expect(parseCustomSize("25000", DEFAULT_SIZES)).toEqual({ ok: true, n: 25000 });
    expect(parseCustomSize(" 5000000 ", DEFAULT_SIZES)).toEqual({ ok: true, n: MAX_CUSTOM_SIZE });
  });

  it.each(["0", "-5", "2.5", "abc", "", "6000000", "25.000"])("rejects %j", (raw) => {
    expect(parseCustomSize(raw, DEFAULT_SIZES)).toEqual({
      ok: false,
      message: "Isi n bilangan bulat dari 1 sampai 5.000.000.",
    });
  });

  it("rejects a size already in the list", () => {
    expect(parseCustomSize("100", DEFAULT_SIZES)).toEqual({
      ok: false,
      message: "Ukuran 100 sudah ada di daftar.",
    });
  });

  it("keeps the default sizes from 1 to 1,000,000", () => {
    expect(DEFAULT_SIZES).toEqual([1, 10, 100, 1000, 10000, 100000, 1000000]);
  });
});
