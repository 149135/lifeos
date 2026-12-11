/**
 * Allocates integer percentages summing to exactly 100 using the
 * Largest Remainder Method (Hamilton's Method).
 * Returns all zeros when the sum of inputs is <= 0.
 */
export function allocatePercentagesLargestRemainder(
  values: ReadonlyArray<number>,
): number[] {
  const sanitized = values.map((v) => Math.max(0, Number.isFinite(v) ? v : 0));
  const total = sanitized.reduce((sum, v) => sum + v, 0);
  if (total <= 0) {
    return sanitized.map(() => 0);
  }

  const exact = sanitized.map((v, idx) => {
    const raw = (v / total) * 100;
    const floored = Math.floor(raw);
    return { idx, floored, remainder: raw - floored };
  });

  let remaining = 100 - exact.reduce((sum, item) => sum + item.floored, 0);
  const byRemainder = [...exact].sort((a, b) => {
    if (b.remainder !== a.remainder) return b.remainder - a.remainder;
    return a.idx - b.idx;
  });

  const result = exact.map((item) => item.floored);
  for (let i = 0; i < remaining && i < byRemainder.length; i += 1) {
    result[byRemainder[i].idx] += 1;
  }
  return result;
}
