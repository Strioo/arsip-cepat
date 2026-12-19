import { describe, expect, it } from "vitest";
import { formatRm, loadPatients, parseRmInput, type PatientColumns } from "@/lib/data/patients";

describe("parseRmInput", () => {
  it.each(["RM-000123", "rm-123", "123", " 123 "])("reads %j as 123", (raw) => {
    expect(parseRmInput(raw)).toBe(123);
  });

  it.each(["RM-", "", "12a", "-5", "0"])("rejects %j", (raw) => {
    expect(parseRmInput(raw)).toBeNull();
  });
});

describe("formatRm", () => {
  it("pads to six digits", () => {
    expect(formatRm(123)).toBe("RM-000123");
  });
});

const columns: PatientColumns = {
  rm: [1, 2, 3, 4, 5],
  name: ["A", "B", "C", "D", "E"],
  age: [45, 30, 45, 18, 30],
  gender: ["Male", "Female", "Male", "Female", "Male"],
  condition: ["Cancer", "Asthma", "Obesity", "Diabetes", "Arthritis"],
  bloodType: ["A+", "B-", "O+", "AB+", "A-"],
};

const fakeFetch = (response: Partial<Response>) => (async () => response as Response) as typeof fetch;

describe("loadPatients", () => {
  it("rejects with a readable message on a failed response", async () => {
    await expect(loadPatients(fakeFetch({ ok: false }))).rejects.toThrow("Data pasien gagal dimuat.");
  });

  it("rejects with the same message on malformed data", async () => {
    const bad = fakeFetch({ ok: true, json: async () => ({ rm: [1] }) });
    await expect(loadPatients(bad)).rejects.toThrow("Data pasien gagal dimuat.");
  });

  it("indexes records by age, ties ordered by rm", async () => {
    const index = await loadPatients(fakeFetch({ ok: true, json: async () => columns }));
    expect(index.byAge.keys).toEqual([18, 30, 30, 45, 45]);
    expect(index.byAge.rows.map((r) => columns.rm[r])).toEqual([4, 2, 5, 1, 3]);
    expect(index.byRm.keys).toEqual([1, 2, 3, 4, 5]);
  });
});
