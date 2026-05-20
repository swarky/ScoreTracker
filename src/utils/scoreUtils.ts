// ─── Score Utilities ──────────────────────────────────────────────────────────

export const SCORE_MIN = -99999;
export const SCORE_MAX = 99999;

/**
 * Clamps a score value so it never exceeds the allowed range.
 * Called whenever a score is set, added to, or subtracted from.
 */
export function clampScore(value: number): number {
  return Math.max(SCORE_MIN, Math.min(SCORE_MAX, value));
}
