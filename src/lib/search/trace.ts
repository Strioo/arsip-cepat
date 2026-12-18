export type Version = "iterative" | "recursive";

/** Code shown on the Cara kerja page; `TraceFrame.codeLine` is 1-based into these. */
export const CODE_LISTINGS: Record<Version, string[]> = {
  iterative: [
    "function binarySearchIter(arr, target) {",
    "  let low = 0, high = arr.length - 1;",
    "  while (low <= high) {",
    "    const mid = Math.floor((low + high) / 2);",
    "    if (arr[mid] === target) return mid;",
    "    if (arr[mid] < target) low = mid + 1;",
    "    else high = mid - 1;",
    "  }",
    "  return -1;",
    "}",
  ],
  recursive: [
    "function binarySearchRec(arr, target, low, high) {",
    "  if (low > high) return -1;",
    "  const mid = Math.floor((low + high) / 2);",
    "  if (arr[mid] === target) return mid;",
    "  if (arr[mid] < target)",
    "    return binarySearchRec(arr, target, mid + 1, high);",
    "  return binarySearchRec(arr, target, low, mid - 1);",
    "}",
  ],
};

export interface TraceFrame {
  low: number;
  high: number;
  mid: number | null;
  found: boolean;
  done: boolean;
  /** Folders opened so far, including this frame's. */
  opened: number;
  codeLine: number;
  message: string;
  callStack: string[];
}

const LINE = {
  goRight: 6,
  goLeft: 7,
  found: { iterative: 5, recursive: 4 },
  empty: { iterative: 9, recursive: 2 },
} as const;

/** One frame per opened folder, plus a final frame if the range empties. */
export function buildTrace(arr: readonly number[], target: number, version: Version): TraceFrame[] {
  const frames: TraceFrame[] = [];
  const callStack: string[] = [];
  const recursive = version === "recursive";
  let low = 0;
  let high = arr.length - 1;
  let opened = 0;

  for (;;) {
    if (recursive) callStack.push(`binarySearchRec(arr, ${target}, ${low}, ${high})`);
    if (low > high) {
      frames.push({
        low, high, mid: null, found: false, done: true, opened,
        codeLine: LINE.empty[version],
        message: `Rak habis. Tidak ada pasien berusia ${target}.`,
        callStack: [...callStack],
      });
      return frames;
    }
    const mid = Math.floor((low + high) / 2);
    const value = arr[mid];
    opened++;
    if (value === target) {
      frames.push({
        low, high, mid, found: true, done: true, opened,
        codeLine: LINE.found[version],
        message: `Ketemu. Map posisi ${mid} berusia ${value}.`,
        callStack: [...callStack],
      });
      return frames;
    }
    const goRight = value < target;
    frames.push({
      low, high, mid, found: false, done: false, opened,
      codeLine: goRight ? LINE.goRight : LINE.goLeft,
      message: `Map tengah berusia ${value}, ${goRight ? "terlalu muda" : "terlalu tua"}. Separuh ${goRight ? "kiri" : "kanan"} dibuang.`,
      callStack: [...callStack],
    });
    if (goRight) low = mid + 1;
    else high = mid - 1;
  }
}
