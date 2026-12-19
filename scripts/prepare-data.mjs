// Converts the Kaggle healthcare CSV into the compact column-oriented JSON the site loads.
// Usage: npm run prepare-data   (reads data/raw/healthcare_dataset.csv)
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/** RFC 4180 parser: quoted fields, escaped quotes (""), CRLF or LF line endings. */
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += c;
  }
  if (field !== "" || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => !(r.length === 1 && r[0] === ""));
}

const titleCase = (name) =>
  name
    .trim()
    .toLowerCase()
    .replace(/(^|[\s'-])(\p{L})/gu, (_, sep, ch) => sep + ch.toUpperCase());

/** Keeps the six columns the site uses; `rm` is the 1-based CSV row number. */
export function toPatientColumns(rows) {
  const [header, ...records] = rows;
  const col = (name) => {
    const i = header.indexOf(name);
    if (i === -1) throw new Error(`Missing column: ${name}`);
    return i;
  };
  const idx = {
    name: col("Name"),
    age: col("Age"),
    gender: col("Gender"),
    condition: col("Medical Condition"),
    bloodType: col("Blood Type"),
  };
  const out = { rm: [], name: [], age: [], gender: [], condition: [], bloodType: [] };
  records.forEach((r, i) => {
    const age = Number(r[idx.age]);
    if (!Number.isInteger(age)) throw new Error(`Row ${i + 2}: invalid age "${r[idx.age]}"`);
    out.rm.push(i + 1);
    out.name.push(titleCase(r[idx.name]));
    out.age.push(age);
    out.gender.push(r[idx.gender].trim());
    out.condition.push(r[idx.condition].trim());
    out.bloodType.push(r[idx.bloodType].trim());
  });
  return out;
}

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const input = resolve(root, "data/raw/healthcare_dataset.csv");
  const output = resolve(root, "public/data/patients.json");
  const columns = toPatientColumns(parseCsv(readFileSync(input, "utf8")));
  const json = JSON.stringify(columns);
  mkdirSync(dirname(output), { recursive: true });
  writeFileSync(output, json);
  console.log(`${columns.rm.length} patients -> public/data/patients.json (${(json.length / 1024).toFixed(0)} KiB)`);
}
