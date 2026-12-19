/**
 * Ascending search keys for a benchmark of size `n`: the dataset's own keys first,
 * then a synthetic continuation with the dataset's last step (1 without a dataset).
 */
export function buildKeys(n: number, datasetKeys: readonly number[]): number[] {
  const keys = datasetKeys.slice(0, n);
  const count = keys.length;
  const step = count >= 2 ? keys[count - 1] - keys[count - 2] : 1;
  let next = count ? keys[count - 1] + step : 1;
  while (keys.length < n) {
    keys.push(next);
    next += step;
  }
  return keys;
}
