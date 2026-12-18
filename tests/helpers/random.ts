/** Deterministic PRNG (Park–Miller) so property-style tests are reproducible. */
export function seededRandom(seed: number): () => number {
  let state = seed % 2147483647;
  if (state <= 0) state += 2147483646;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

/** Sorted array of `length` integers; distinct when `allowDuplicates` is false. */
export function sortedArray(
  random: () => number,
  length: number,
  allowDuplicates: boolean,
): number[] {
  const values: number[] = [];
  let current = Math.floor(random() * 50) - 25;
  for (let i = 0; i < length; i++) {
    values.push(current);
    const gap = Math.floor(random() * 4);
    current += allowDuplicates ? gap : gap + 1;
  }
  return values;
}

export const AGES = [18, 21, 24, 29, 33, 37, 41, 45, 48, 52, 56, 61, 67, 73, 80];
