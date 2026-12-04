function log10(n: number): number {
  return Math.log(n) / Math.LN10;
}

function roundTo(x: number, places: number): number {
  return Number(x.toFixed(Math.min(Math.max(places, 0), 12)));
}

function niceNum(x: number, round: boolean): number {
  const exp = Math.floor(log10(x));
  const f = x / Math.pow(10, exp);
  let nf: number;

  if (round) {
    if (f < 1.5) nf = 1;
    else if (f < 3) nf = 2;
    else if (f < 7) nf = 5;
    else nf = 10;
  } else {
    if (f <= 1) nf = 1;
    else if (f <= 2) nf = 2;
    else if (f <= 5) nf = 5;
    else nf = 10;
  }

  return nf * Math.pow(10, exp);
}

/**
 * Generates human-friendly "nice" tick values across `[min, max]` (Paul Heckbert's algorithm).
 */
export function looseLabels(min: number, max: number, ntick: number): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max) || !Number.isFinite(ntick)) {
    return [];
  }
  const clampedTicks = Math.min(Math.max(Math.round(ntick), 2), 30);
  if (min === max) {
    return [min];
  }
  const low = Math.min(min, max);
  const high = Math.max(min, max);

  const range = niceNum(high - low, false);
  const d = niceNum(range / (clampedTicks - 1), true);
  if (d <= 0 || !Number.isFinite(d)) {
    return [low, high];
  }

  const graphMin = Math.floor(low / d) * d;
  const graphMax = Math.ceil(high / d) * d;
  const nfrac = Math.max(-Math.floor(log10(d)), 0);

  const intervals: number[] = [];
  for (let x = graphMin; x <= graphMax + 0.5 * d; x += d) {
    intervals.push(roundTo(x, nfrac));
  }
  return intervals;
}
