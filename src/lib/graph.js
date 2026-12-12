// X position for a WPM sample. Samples are one per second, but a throttled
// tab can skip seconds; plotting by array index squeezed those gaps shut
// and made the pace look steadier than it was. Plot by elapsed time.
export function xForTime(time, maxTime, left, plotWidth) {
  const t = Number(time);
  const max = Number(maxTime);
  if (!Number.isFinite(t) || !Number.isFinite(max) || max <= 0) return left;
  return left + Math.min(1, Math.max(0, t / max)) * plotWidth;
}

export function maxSampleTime(points) {
  return Math.max(0, ...(points || []).map((p) => Number(p?.time) || 0));
}
