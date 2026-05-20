// ─── Data Types ───────────────────────────────────────────────────────────────
// These interfaces define the shape of all data used throughout the app.
// AsyncStorage will serialize / deserialize these as JSON strings.

/** A single player inside a game */
export interface Player {
  id: string;       // Unique identifier (generated with Date.now + random)
  name: string;     // Display name — editable by the user
  score: number;    // Current score. Clamped to [-99999, 99999]
}

/** A full game session */
export interface Game {
  id: string;           // Unique identifier
  name: string;         // Game name — editable by the user
  createdAt: string;    // ISO 8601 date string (e.g. "2026-05-20T14:30:00.000Z")
  players: Player[];    // Ordered list of players (max 20)
  isFinished: boolean;  // True once the user confirms the game is over
}

// ─── Navigation Types ─────────────────────────────────────────────────────────
// Defines which screens exist and what params each screen expects.
// Used by React Navigation for type-safe routing.

export type RootStackParamList = {
  Welcome: undefined;           // No params — just show the list of games
  Game: { gameId: string };     // Requires a gameId to load the correct game
};
