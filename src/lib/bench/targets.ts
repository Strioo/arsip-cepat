export type Scenario = "best" | "average" | "worst";

/**
 * Search targets for one benchmark size.
 * - best: the first midpoint, found after one comparison
 * - worst: absent keys, alternating below the minimum and above the maximum
 * - average: random keys that are present
 */
export function buildTargets(
  keys: readonly number[],
  scenario: Scenario,
  count = 256,
  random: () => number = Math.random,
): number[] {
  const n = keys.length;
  const targets: number[] = [];
  for (let i = 0; i < count; i++) {
    if (scenario === "best") targets.push(keys[Math.floor((n - 1) / 2)]);
    else if (scenario === "worst") targets.push(i % 2 === 0 ? keys[0] - 1 : keys[n - 1] + 1);
    else targets.push(keys[Math.floor(random() * n)]);
  }
  return targets;
}
