import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { parseCsv, toPatientColumns } from "../../scripts/prepare-data.mjs";

const fixture = readFileSync(
  fileURLToPath(new URL("../fixtures/healthcare-sample.csv", import.meta.url)),
  "utf8",
);

describe("parseCsv", () => {
  it("reads the header and eight rows", () => {
    expect(parseCsv(fixture)).toHaveLength(9);
  });

  it("keeps a quoted field with a comma intact", () => {
    const rows: string[][] = parseCsv(fixture);
    expect(rows[4][7]).toBe("Hernandez Rogers and Vang,");
    expect(rows[4]).toHaveLength(15);
  });

  it("accepts CRLF line endings and escaped quotes", () => {
    expect(parseCsv('a,b\r\n"x ""y""",2\r\n')).toEqual([
      ["a", "b"],
      ['x "y"', "2"],
    ]);
  });
});

describe("toPatientColumns", () => {
  const columns = toPatientColumns(parseCsv(fixture));

  it("keeps exactly the six columns the site uses", () => {
    expect(Object.keys(columns).sort()).toEqual(["age", "bloodType", "condition", "gender", "name", "rm"]);
  });

  it("numbers records by CSV row order", () => {
    expect(columns.rm).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it("converts ages to numbers and title-cases names", () => {
    expect(columns.age[0]).toBe(30);
    expect(columns.name[0]).toBe("Bobby Jackson");
    expect(columns.name[1]).toBe("Leslie Terry");
    expect(columns.condition[0]).toBe("Cancer");
    expect(columns.bloodType[0]).toBe("B-");
  });
});
