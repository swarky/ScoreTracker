// ─── Game Screen ──────────────────────────────────────────────────────────────
// Displays a single game: its name, all player cards, and the action buttons.
// All changes (score edits, name changes, player add/remove, finish) are saved
// to AsyncStorage immediately so no data is lost if the user navigates away.

import React, { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  SafeAreaView,
} from 'react-native';
import ConfettiCannon from 'react-native-confetti-cannon';
import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { RootStackParamList, Game, Player } from '../types';
import { loadGames, updateGame } from '../storage/storage';
import { clampScore } from '../utils/scoreUtils';
import { generateId } from '../utils/idUtils';
import { COLORS, FONTS } from '../theme';

type GameNavProp  = StackNavigationProp<RootStackParamList, 'Game'>;
type GameRouteProp = RouteProp<RootStackParamList, 'Game'>;

interface Props {
  navigation: GameNavProp;
  route: GameRouteProp;
}

const MAX_PLAYERS = 20;

export default function GameScreen({ navigation, route }: Props) {
  const { gameId } = route.params;

  const [game, setGame] = useState<Game | null>(null);
  const [isRemoving, setIsRemoving] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  // ─── Load game on mount ───────────────────────────────────────────────────
  useEffect(() => {
    loadGames().then((games) => {
      setGame(games.find((g) => g.id === gameId) ?? null);
    });
  }, [gameId]);

  // ─── Persist helper ───────────────────────────────────────────────────────
  // Saves the updated game to AsyncStorage and updates local state together,
  // so the UI and storage are never out of sync.
  async function persist(updated: Game) {
    setGame(updated);
    await updateGame(updated);
  }

  if (!game) return <View style={styles.container} />;

  // ─── Game name edit ───────────────────────────────────────────────────────
  function handleNameChange(text: string) {
    persist({ ...game!, name: text });
  }

  // ─── Player name edit ─────────────────────────────────────────────────────
  function handlePlayerNameChange(playerId: string, text: string) {
    const players = game!.players.map((p) =>
      p.id === playerId ? { ...p, name: text } : p
    );
    persist({ ...game!, players });
  }

  // ─── Score actions ────────────────────────────────────────────────────────
  // Prompts the user for a number then applies set / add / subtract.
  function promptScore(player: Player, mode: 'set' | 'add' | 'subtract') {
    const labels = { set: 'Enter new score', add: 'Add to score', subtract: 'Subtract from score' };
    Alert.prompt(
      labels[mode],
      `Current score: ${player.score}`,
      (input) => {
        const value = parseFloat(input ?? '');
        if (isNaN(value)) return;
        const raw =
          mode === 'set'      ? value :
          mode === 'add'      ? player.score + value :
                                player.score - value;
        const players = game!.players.map((p) =>
          p.id === player.id ? { ...p, score: clampScore(raw) } : p
        );
        persist({ ...game!, players });
      },
      'plain-text',
      String(mode === 'set' ? player.score : ''),
      'numeric'
    );
  }

  // ─── Add player ───────────────────────────────────────────────────────────
  function handleAddPlayer() {
    if (game!.players.length >= MAX_PLAYERS) return;
    persist({
      ...game!,
      players: [
        ...game!.players,
        { id: generateId(), name: `Player ${game!.players.length + 1}`, score: 0 },
      ],
    });
  }

  // ─── Remove player ────────────────────────────────────────────────────────
  function handleRemovePlayer(player: Player) {
    Alert.alert('Remove player', `Remove ${player.name} from the game?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => {
          const players = game!.players.filter((p) => p.id !== player.id);
          persist({ ...game!, players });
          if (players.length === 0) setIsRemoving(false);
        },
      },
    ]);
  }

  // ─── Finish game ──────────────────────────────────────────────────────────
  function handleFinish() {
    Alert.alert('End game?', 'Mark this game as finished and lock the scores?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Finish',
        onPress: async () => {
          await persist({ ...game!, isFinished: true });
          setShowConfetti(true);
          // Navigate back after confetti plays
          setTimeout(() => { if (navigation.canGoBack()) navigation.goBack(); }, 3000);
        },
      },
    ]);
  }

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.container}>
      {/* ── Header ── */}
      <View style={styles.header}>
        {/* Back button — amber square border matching the wireframe */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => { if (navigation.canGoBack()) navigation.goBack(); }}
          activeOpacity={0.7}
        >
          <Text style={styles.backButtonText}>◀</Text>
        </TouchableOpacity>

        {/* Game name — tap to edit when the game is still active */}
        {!game.isFinished ? (
          <TextInput
            style={styles.gameName}
            value={game.name}
            onChangeText={handleNameChange}
            selectTextOnFocus
          />
        ) : (
          <Text style={styles.gameName}>{game.name}</Text>
        )}

        {/* Green checkmark to finish the game; invisible placeholder when done */}
        {!game.isFinished ? (
          <TouchableOpacity style={styles.finishButton} onPress={handleFinish} activeOpacity={0.7}>
            <Text style={styles.finishButtonText}>✓</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.finishButton} />
        )}
      </View>

      {/* ── Player grid — two columns, scrollable ── */}
      <ScrollView contentContainerStyle={styles.playerGrid}>
        {game.players.map((player) => (
          <View
            key={player.id}
            style={[styles.playerCard, isRemoving && styles.playerCardRemoving]}
          >
            {/* Player name — editable by tapping */}
            {!game.isFinished ? (
              <TextInput
                style={styles.playerName}
                value={player.name}
                onChangeText={(text) => handlePlayerNameChange(player.id, text)}
                selectTextOnFocus
              />
            ) : (
              <Text style={styles.playerName}>{player.name}</Text>
            )}

            <Text style={styles.playerScore}>{player.score}</Text>

            {isRemoving ? (
              // Removal mode: big red X to confirm deletion
              <TouchableOpacity style={styles.removeX} onPress={() => handleRemovePlayer(player)}>
                <Text style={styles.removeXText}>✕</Text>
              </TouchableOpacity>
            ) : !game.isFinished ? (
              // Normal mode: edit / add / subtract buttons
              <View style={styles.scoreButtons}>
                <TouchableOpacity style={styles.scoreBtn} onPress={() => promptScore(player, 'set')}>
                  <Text style={styles.scoreBtnText}>✎</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.scoreBtn} onPress={() => promptScore(player, 'add')}>
                  <Text style={styles.scoreBtnText}>+</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.scoreBtn} onPress={() => promptScore(player, 'subtract')}>
                  <Text style={styles.scoreBtnText}>−</Text>
                </TouchableOpacity>
              </View>
            ) : null}
          </View>
        ))}
      </ScrollView>

      {/* ── Bottom action bar ── */}
      {!game.isFinished && (
        <View style={styles.bottomBar}>
          {isRemoving ? (
            <TouchableOpacity style={styles.cancelRemoveButton} onPress={() => setIsRemoving(false)}>
              <Text style={styles.cancelRemoveText}>Back</Text>
            </TouchableOpacity>
          ) : (
            <>
              <TouchableOpacity
                style={[styles.actionButton, game.players.length === 0 && styles.actionButtonDisabled]}
                onPress={() => setIsRemoving(true)}
                disabled={game.players.length === 0}
              >
                <Text style={styles.actionButtonText}>👤−</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, game.players.length >= MAX_PLAYERS && styles.actionButtonDisabled]}
                onPress={handleAddPlayer}
                disabled={game.players.length >= MAX_PLAYERS}
              >
                <Text style={styles.actionButtonText}>👤+</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      )}

      {/* Confetti mounts when the game is finished; autoStart fires it immediately */}
      {showConfetti && (
        <ConfettiCannon count={200} origin={{ x: -10, y: 0 }} autoStart fadeOut />
      )}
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
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 6,
    borderWidth: 2.5,
    borderColor: COLORS.amber,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  backButtonText: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    color: COLORS.amber,
  },
  gameName: {
    flex: 1,
    fontFamily: FONTS.bold,
    fontSize: 22,
    color: COLORS.ink,
    letterSpacing: 2,
    textAlign: 'center',
  },
  finishButton: {
    width: 38,
    height: 38,
    borderRadius: 6,
    borderWidth: 2.5,
    borderColor: COLORS.green,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  finishButtonText: {
    fontFamily: FONTS.bold,
    fontSize: 20,
    color: COLORS.green,
  },
  playerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
    gap: 12,
    paddingBottom: 90,
  },
  playerCard: {
    width: '47%',
    backgroundColor: COLORS.card,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: COLORS.ink,
    padding: 12,
    alignItems: 'center',
    // Flat shadow for the sketch / paper feel
    shadowColor: COLORS.ink,
    shadowOffset: { width: 2, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 0,
    elevation: 3,
  },
  playerCardRemoving: {
    borderColor: COLORS.red,
    backgroundColor: COLORS.redCard,
  },
  playerName: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: COLORS.ink,
    marginBottom: 4,
    textAlign: 'center',
    width: '100%',
  },
  playerScore: {
    fontFamily: FONTS.bold,
    fontSize: 30,
    color: COLORS.ink,
    marginBottom: 8,
  },
  scoreButtons: {
    flexDirection: 'row',
    gap: 6,
  },
  scoreBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,   // Circular buttons matching the wireframe
    borderWidth: 2,
    borderColor: COLORS.ink,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
  },
  scoreBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 15,
    color: COLORS.ink,
  },
  removeX: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: 4,
  },
  removeXText: {
    fontFamily: FONTS.bold,
    fontSize: 28,
    color: COLORS.red,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 28,
    right: 20,
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    width: 52,
    height: 52,
    borderRadius: 8,
    borderWidth: 2.5,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.ink,
    shadowOffset: { width: 2, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 0,
    elevation: 3,
  },
  actionButtonDisabled: {
    opacity: 0.35,
  },
  actionButtonText: {
    fontSize: 18,
  },
  cancelRemoveButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 2.5,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.card,
  },
  cancelRemoveText: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    color: COLORS.ink,
  },
});
