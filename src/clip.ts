/** A clip's length as people write it: 5.2 s → "0:05", 75 s → "1:15". */
export function clipLength(seconds: number): string {
  const s = Math.max(1, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** The system setting that asks for less movement: nothing plays by itself. */
export function wantsLessMotion(): boolean {
  return typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}
