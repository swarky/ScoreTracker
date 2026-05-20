// ─── AsyncStorage Layer ───────────────────────────────────────────────────────
// All game data is stored locally as a JSON string under a single key.
// Every function here reads, modifies, and writes back the full games array.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Game } from '../types';

const GAMES_KEY = '@stampy_games'; // The key used in AsyncStorage

// ─── Read ──────────────────────────────────────────────────────────────────

/**
 * Loads all games from storage.
 * Returns an empty array if nothing has been saved yet.
 */
export async function loadGames(): Promise<Game[]> {
  const raw = await AsyncStorage.getItem(GAMES_KEY);
  if (!raw) return [];
  return JSON.parse(raw) as Game[];
}

// ─── Write ─────────────────────────────────────────────────────────────────

/**
 * Overwrites the full games list in storage.
 * Used as a low-level helper by all the functions below.
 */
async function saveGames(games: Game[]): Promise<void> {
  await AsyncStorage.setItem(GAMES_KEY, JSON.stringify(games));
}

// ─── Create ────────────────────────────────────────────────────────────────

/**
 * Adds a new game to storage and returns the updated list.
 * The new game is inserted at the beginning so the list stays newest-first.
 */
export async function createGame(game: Game): Promise<Game[]> {
  const games = await loadGames();
  const updated = [game, ...games]; // Prepend so it appears first
  await saveGames(updated);
  return updated;
}

// ─── Update ────────────────────────────────────────────────────────────────

/**
 * Replaces an existing game (matched by id) with the updated version.
 * Used for score changes, name edits, and finishing a game.
 */
export async function updateGame(updatedGame: Game): Promise<Game[]> {
  const games = await loadGames();
  const updated = games.map((g) => (g.id === updatedGame.id ? updatedGame : g));
  await saveGames(updated);
  return updated;
}

// ─── Delete ────────────────────────────────────────────────────────────────

/**
 * Removes a game by id from storage.
 * Currently unused in the UI but kept for potential future use.
 */
export async function deleteGame(gameId: string): Promise<Game[]> {
  const games = await loadGames();
  const updated = games.filter((g) => g.id !== gameId);
  await saveGames(updated);
  return updated;
}
