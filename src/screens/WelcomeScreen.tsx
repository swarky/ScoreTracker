// ─── Welcome Screen ───────────────────────────────────────────────────────────
// The home screen. Displays the list of all saved games, sorted by creation
// date (newest first). The user can tap any game card to open it, or press
// the "+" button to start a new game.

import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { RootStackParamList, Game } from '../types';
import { loadGames, createGame } from '../storage/storage';
import { generateDefaultGameName } from '../utils/dateUtils';
import { generateId } from '../utils/idUtils';
import { formatDate } from '../utils/dateUtils';

// Navigation prop type for this screen
type WelcomeNavProp = StackNavigationProp<RootStackParamList, 'Welcome'>;

interface Props {
  navigation: WelcomeNavProp;
}

export default function WelcomeScreen({ navigation }: Props) {
  // The full list of games loaded from AsyncStorage
  const [games, setGames] = useState<Game[]>([]);

  // useFocusEffect reloads the game list every time this screen becomes active.
  // This ensures the list is up-to-date when the user navigates back from a game.
  useFocusEffect(
    useCallback(() => {
      loadGames().then(setGames);
    }, [])
  );

  // ─── Create new game ──────────────────────────────────────────────────────
  // Builds a fresh Game object, saves it, and navigates to the Game screen.
  async function handleNewGame() {
    // Start every new game with two default players so the screen isn't empty
    const newGame: Game = {
      id: generateId(),
      name: generateDefaultGameName(),
      createdAt: new Date().toISOString(),
      players: [
        { id: generateId(), name: 'Player 1', score: 0 },
        { id: generateId(), name: 'Player 2', score: 0 },
      ],
      isFinished: false,
    };
    await createGame(newGame);
    navigation.navigate('Game', { gameId: newGame.id });
  }

  // ─── Render each game card ─────────────────────────────────────────────────
  function renderGameCard({ item }: { item: Game }) {
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate('Game', { gameId: item.id })}
        activeOpacity={0.7}
      >
        <View style={styles.cardLeft}>
          <Text style={styles.cardName}>{item.name}</Text>
        </View>
        <View style={styles.cardRight}>
          <Text style={styles.cardDate}>{formatDate(item.createdAt)}</Text>
          <Text style={styles.cardPlayers}>👤 {item.players.length}</Text>
          {/* Show a checkmark if the game is finished */}
          {item.isFinished && <Text style={styles.cardFinished}>✓</Text>}
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.container}>
      {/* ── Header ── */}
      <View style={styles.header}>
        <Text style={styles.title}>LAST GAMES</Text>
        {/* Green "+" button to start a new game */}
        <TouchableOpacity style={styles.addButton} onPress={handleNewGame}>
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      {/* ── Game list ── */}
      <FlatList
        data={games}
        keyExtractor={(item) => item.id}
        renderItem={renderGameCard}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No games yet. Press + to start!</Text>
        }
      />
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
// Warm beige palette to match the hand-drawn wireframe aesthetic.

const BEIGE = '#F5EDDA';
const BROWN = '#5C3D2E';
const GREEN = '#4CAF50';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BEIGE,
    paddingTop: 56,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: BROWN,
    letterSpacing: 2,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    fontSize: 24,
    color: GREEN,
    lineHeight: 28,
  },
  list: {
    paddingHorizontal: 16,
    gap: 10,
  },
  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#EDE0C4',
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: BROWN,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  cardLeft: {
    flex: 1,
  },
  cardName: {
    fontSize: 18,
    color: BROWN,
    fontWeight: '600',
  },
  cardRight: {
    alignItems: 'flex-end',
    gap: 2,
  },
  cardDate: {
    fontSize: 12,
    color: BROWN,
  },
  cardPlayers: {
    fontSize: 12,
    color: BROWN,
  },
  cardFinished: {
    fontSize: 16,
    color: GREEN,
    fontWeight: 'bold',
  },
  emptyText: {
    textAlign: 'center',
    color: BROWN,
    marginTop: 40,
    fontSize: 16,
    opacity: 0.6,
  },
});
