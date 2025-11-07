export function vibrate(pattern: number | number[] = 10) {
  try { if (typeof navigator !== "undefined" && (navigator as any).vibrate) (navigator as any).vibrate(pattern); } catch {}
}


