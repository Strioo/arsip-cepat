export const DEFAULT_SIZES: readonly number[] = [1, 10, 100, 1000, 10000, 100000, 1000000];
export const MAX_CUSTOM_SIZE = 5_000_000;

const WHOLE_NUMBER = /^\d+$/;
const formatter = new Intl.NumberFormat("id-ID");

export type CustomSizeResult = { ok: true; n: number } | { ok: false; message: string };

/** Validates a custom input size typed on the Ukur kecepatan page. */
export function parseCustomSize(raw: string, existing: readonly number[]): CustomSizeResult {
  const text = raw.trim();
  const n = WHOLE_NUMBER.test(text) ? Number(text) : NaN;
  if (!Number.isSafeInteger(n) || n < 1 || n > MAX_CUSTOM_SIZE) {
    return { ok: false, message: `Isi n bilangan bulat dari 1 sampai ${formatter.format(MAX_CUSTOM_SIZE)}.` };
  }
  if (existing.includes(n)) {
    return { ok: false, message: `Ukuran ${formatter.format(n)} sudah ada di daftar.` };
  }
  return { ok: true, n };
}
