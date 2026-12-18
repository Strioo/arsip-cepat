/**
 * Remaining folder counts after each binary-search step, from `n` down to 1
 * (both ends included). Used by the home page diagram.
 */
export function halvingSteps(n: number): number[] {
  const steps: number[] = [];
  let remaining = n;
  for (;;) {
    steps.push(remaining);
    if (remaining <= 1) return steps;
    remaining = Math.floor(remaining / 2);
  }
}
