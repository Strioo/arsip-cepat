export interface PatientColumns {
  rm: number[];
  name: string[];
  age: number[];
  gender: string[];
  condition: string[];
  bloodType: string[];
}

/** Sorted search keys plus, for each key, the record's position in `columns`. */
export interface SortedIndex {
  keys: number[];
  rows: number[];
}

export interface PatientIndex {
  columns: PatientColumns;
  byAge: SortedIndex;
  byRm: SortedIndex;
}

const LOAD_ERROR = "Data pasien gagal dimuat.";
const NUMBER_COLUMNS = ["rm", "age"] as const;
const TEXT_COLUMNS = ["name", "gender", "condition", "bloodType"] as const;

function isPatientColumns(value: unknown): value is PatientColumns {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  const rm = record.rm;
  if (!Array.isArray(rm)) return false;
  const length = rm.length;
  const sameLength = (v: unknown): v is unknown[] => Array.isArray(v) && v.length === length;
  return (
    NUMBER_COLUMNS.every((k) => sameLength(record[k]) && (record[k] as unknown[]).every(Number.isInteger)) &&
    TEXT_COLUMNS.every((k) => sameLength(record[k]) && (record[k] as unknown[]).every((s) => typeof s === "string"))
  );
}

function sortBy(columns: PatientColumns, key: "age" | "rm"): SortedIndex {
  const rows = columns.rm.map((_, i) => i);
  rows.sort((a, b) => columns[key][a] - columns[key][b] || columns.rm[a] - columns.rm[b]);
  return { keys: rows.map((r) => columns[key][r]), rows };
}

/** Loads the patient file and builds both sorted indexes once, outside any timing. */
export async function loadPatients(fetchFn: typeof fetch = fetch): Promise<PatientIndex> {
  let data: unknown;
  try {
    const response = await fetchFn("/data/patients.json");
    if (!response.ok) throw new Error(LOAD_ERROR);
    data = await response.json();
  } catch {
    throw new Error(LOAD_ERROR);
  }
  if (!isPatientColumns(data)) throw new Error(LOAD_ERROR);
  return { columns: data, byAge: sortBy(data, "age"), byRm: sortBy(data, "rm") };
}

/** Accepts "RM-000123", "rm-123", "123" or " 123 "; returns null for anything else. */
export function parseRmInput(raw: string): number | null {
  const match = /^(?:rm-)?(\d+)$/i.exec(raw.trim());
  if (!match) return null;
  const n = Number(match[1]);
  return Number.isSafeInteger(n) && n >= 1 ? n : null;
}

export function formatRm(rm: number): string {
  return `RM-${String(rm).padStart(6, "0")}`;
}
