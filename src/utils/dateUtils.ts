// ─── Date Utilities ───────────────────────────────────────────────────────────

/**
 * Formats an ISO date string into DD/MM/YY for display on game cards.
 * Example: "2026-05-20T14:30:00.000Z" → "20/05/26"
 */
export function formatDate(isoString: string): string {
  const date = new Date(isoString);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0'); // getMonth() is 0-indexed
  const year = String(date.getFullYear()).slice(-2);           // Last 2 digits of year
  return `${day}/${month}/${year}`;
}

/**
 * Generates a human-readable default game name using current date and time.
 * Example: "20/05/26 14:30"
 */
export function generateDefaultGameName(): string {
  const now = new Date();
  const day = String(now.getDate()).padStart(2, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const year = String(now.getFullYear()).slice(-2);
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${day}/${month}/${year} ${hours}:${minutes}`;
}
