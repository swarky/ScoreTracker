// ─── ID Generation ────────────────────────────────────────────────────────────

/**
 * Generates a simple unique ID by combining the current timestamp and a
 * random number. Not cryptographically secure, but sufficient for local IDs.
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
