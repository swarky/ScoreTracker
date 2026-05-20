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
  SafeAreaView,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { RootStackParamList, Game } from '../types';
import { loadGames, createGame } from '../storage/storage';
import { generateDefaultGameName, formatDate } from '../utils/dateUtils';
import { generateId } from '../utils/idUtils';
import { COLORS, FONTS } from '../theme';

type WelcomeNavProp = StackNavigationProp<RootStackParamList, 'Welcome'>;
interface Props { navigation: WelcomeNavProp; }

export default function WelcomeScreen({ navigation }: Props) {
  const [games, setGames] = useState<Game[]>([]);

  // Reload the list every time this screen comes into focus (e.g. after
  // navigating back from a game), so scores and the finished flag stay fresh.
  useFocusEffect(
    useCallback(() => { loadGames().then(setGames); }, [])
  );

  // ─── Create new game ──────────────────────────────────────────────────────
  async function handleNewGame() {
    const newGame: Game = {
      id: generateId(),
      name: generateDefaultGameName(),
      createdAt: new Date().toISOString(),
      // Start with two players so the game screen is never empty
      players: [
        { id: generateId(), name: 'Player 1', score: 0 },
        { id: generateId(), name: 'Player 2', score: 0 },
      ],
      isFinished: false,
    };
    await createGame(newGame);
    navigation.navigate('Game', { gameId: newGame.id });
  }

  // ─── Game card ────────────────────────────────────────────────────────────
  function renderGameCard({ item }: { item: Game }) {
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate('Game', { gameId: item.id })}
        activeOpacity={0.75}
      >
        <View style={styles.cardLeft}>
          <Text style={styles.cardName}>{item.name}</Text>
        </View>
        <View style={styles.cardRight}>
          {/* DATE label above the date value, matching the wireframe layout */}
          <Text style={styles.cardMeta}>DATE</Text>
          <Text style={styles.cardMetaValue}>{formatDate(item.createdAt)}</Text>
          <Text style={styles.cardMetaValue}>👤 {item.players.length}</Text>
          {/* Green checkmark appears only on finished games */}
          {item.isFinished && <Text style={styles.cardFinished}>✓</Text>}
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* ── Header ── */}
      <View style={styles.header}>
        <Text style={styles.title}>LAST GAMES</Text>
        {/* Green "+" button — square border matching the wireframe */}
        <TouchableOpacity style={styles.addButton} onPress={handleNewGame} activeOpacity={0.7}>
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
          <Text style={styles.emptyText}>No games yet.{'\n'}Press + to start!</Text>
        }
      />
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 14,
  },
  title: {
    fontFamily: FONTS.bold,
    fontSize: 26,
    color: COLORS.ink,
    letterSpacing: 3,
  },
  addButton: {
    width: 42,
    height: 42,
    borderRadius: 6,
    borderWidth: 2.5,
    borderColor: COLORS.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    fontFamily: FONTS.bold,
    fontSize: 26,
    color: COLORS.green,
    // Nudge the + down a hair so it sits visually centered inside the border
    lineHeight: 30,
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 10,
  },
  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: COLORS.ink,
    paddingVertical: 12,
    paddingHorizontal: 16,
    // Subtle shadow to lift the card off the parchment background
    shadowColor: COLORS.ink,
    shadowOffset: { width: 2, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 0,
    elevation: 3,
  },
  cardLeft: {
    flex: 1,
    paddingRight: 12,
  },
  cardName: {
    fontFamily: FONTS.bold,
    fontSize: 18,
    color: COLORS.ink,
  },
  cardRight: {
    alignItems: 'flex-end',
    gap: 1,
  },
  cardMeta: {
    fontFamily: FONTS.regular,
    fontSize: 10,
    color: COLORS.inkLight,
    letterSpacing: 1,
  },
  cardMetaValue: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.ink,
  },
  cardFinished: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    color: COLORS.green,
    marginTop: 2,
  },
  emptyText: {
    fontFamily: FONTS.regular,
    textAlign: 'center',
    color: COLORS.inkLight,
    marginTop: 60,
    fontSize: 18,
    lineHeight: 28,
  },
});
