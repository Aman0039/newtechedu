/** Shapes shared by the dashboard charts. Everything is drawn in a 100 by 100 box and stretched to its place. */
const round = (value: number) => Math.round(value * 100) / 100;

/** A round number at or above the largest value that also halves cleanly, for the scale at the side. */
export function niceMax(value: number) {
  if (value <= 4) return 4;
  const power = 10 ** Math.floor(Math.log10(value));
  return [1, 1.2, 1.6, 2, 2.4, 3, 4, 5, 6, 8, 10].map((step) => Math.round(step * power)).find((step) => step >= value && step % 2 === 0)!;
}

/** A smooth line through every value. It never rises above or falls below its neighbours, so it cannot show numbers that did not happen. */
export function smoothLine(values: number[], max: number) {
  const points = values.map((value, index) => ({ x: values.length > 1 ? (index / (values.length - 1)) * 100 : 0, y: 100 - (value / max) * 100 }));
  const slopes = points.slice(1).map((point, index) => (point.y - points[index]!.y) / (point.x - points[index]!.x));
  const tangents = points.map((_, index) => {
    const before = slopes[index - 1], after = slopes[index];
    if (before === undefined || after === undefined || before * after <= 0) return 0;
    return (2 * before * after) / (before + after);
  });
  return points.map((point, index) => {
    if (!index) return `M${round(point.x)} ${round(point.y)}`;
    const last = points[index - 1]!, third = (point.x - last.x) / 3;
    return `C${round(last.x + third)} ${round(last.y + tangents[index - 1]! * third)} ${round(point.x - third)} ${round(point.y - tangents[index]! * third)} ${round(point.x)} ${round(point.y)}`;
  }).join("");
}

/** Adds neighbours together until about "count" points are left, for the small lines in the summary cards. */
export function condense(values: number[], count: number) {
  const size = Math.ceil(values.length / count);
  const groups: number[] = [];
  for (let end = values.length; end > 0; end -= size) groups.unshift(values.slice(Math.max(0, end - size), end).reduce((sum, value) => sum + value, 0));
  if (groups.length > 1 && values.length % size) groups.shift(); // A part group would look like a drop.
  return groups;
}
