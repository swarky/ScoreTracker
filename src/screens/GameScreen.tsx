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
} from 'react-native';
import ConfettiCannon from 'react-native-confetti-cannon';
import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { RootStackParamList, Game, Player } from '../types';
import { loadGames, updateGame } from '../storage/storage';
import { clampScore } from '../utils/scoreUtils';
import { generateId } from '../utils/idUtils';

type GameRouteProp = StackNavigationProp<RootStackParamList, 'Game'>;
type GameNavProp = RouteProp<RootStackParamList, 'Game'>;

interface Props {
  navigation: GameRouteProp;
  route: GameNavProp;
}

// Max players allowed per game
const MAX_PLAYERS = 20;

export default function GameScreen({ navigation, route }: Props) {
  const { gameId } = route.params;

  // The game object currently being edited
  const [game, setGame] = useState<Game | null>(null);

  // Whether the screen is in "remove player" mode (cards turn red with X)
  const [isRemoving, setIsRemoving] = useState(false);

  // Controls whether confetti is firing (triggered on game finish)
  const [showConfetti, setShowConfetti] = useState(false);

  // Ref to the confetti cannon so we can fire it imperatively


  // ─── Load game on mount ───────────────────────────────────────────────────
  useEffect(() => {
    loadGames().then((games) => {
      const found = games.find((g) => g.id === gameId) ?? null;
      setGame(found);
    });
  }, [gameId]);

  // ─── Persist helper ───────────────────────────────────────────────────────
  // Any time the game state changes, save it immediately.
  async function persist(updated: Game) {
    setGame(updated);
    await updateGame(updated);
  }

  if (!game) {
    // Show nothing while loading (brief flash)
    return <View style={styles.container} />;
  }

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
  // Each prompts the user for a number, then applies the change.

  function promptScore(
    player: Player,
    mode: 'set' | 'add' | 'subtract'
  ) {
    const labels = {
      set: 'Enter new score',
      add: 'Add to score',
      subtract: 'Subtract from score',
    };
    Alert.prompt(
      labels[mode],
      `Current score: ${player.score}`,
      (input) => {
        const value = parseFloat(input ?? '');
        if (isNaN(value)) return; // Ignore non-numeric input
        let newScore: number;
        if (mode === 'set') newScore = value;
        else if (mode === 'add') newScore = player.score + value;
        else newScore = player.score - value;

        const players = game!.players.map((p) =>
          p.id === player.id ? { ...p, score: clampScore(newScore) } : p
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
    const newPlayer: Player = {
      id: generateId(),
      name: `Player ${game!.players.length + 1}`,
      score: 0,
    };
    persist({ ...game!, players: [...game!.players, newPlayer] });
  }

  // ─── Remove player ────────────────────────────────────────────────────────
  function handleRemovePlayer(player: Player) {
    Alert.alert(
      'Remove player',
      `Remove ${player.name} from the game?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            const players = game!.players.filter((p) => p.id !== player.id);
            persist({ ...game!, players });
            // Exit removal mode if no players are left
            if (players.length === 0) setIsRemoving(false);
          },
        },
      ]
    );
  }

  // ─── Finish game ──────────────────────────────────────────────────────────
  function handleFinish() {
    Alert.alert(
      'End game?',
      'Mark this game as finished and lock the scores?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Finish',
          style: 'default',
          onPress: async () => {
            await persist({ ...game!, isFinished: true });
            // Fire confetti and navigate back after a short delay
            setShowConfetti(true);

            setTimeout(() => { if (navigation.canGoBack()) navigation.goBack(); }, 3000);
          },
        },
      ]
    );
  }

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <View style={styles.container}>
      {/* ── Header ── */}
      <View style={styles.header}>
        {/* Back button */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => { if (navigation.canGoBack()) navigation.goBack(); }}
        >
          <Text style={styles.backButtonText}>◀</Text>
        </TouchableOpacity>

        {/* Game name — editable by tapping */}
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

        {/* Green checkmark to finish the game (hidden when already finished) */}
        {!game.isFinished && (
          <TouchableOpacity
            style={styles.finishButton}
            onPress={handleFinish}
          >
            <Text style={styles.finishButtonText}>✓</Text>
          </TouchableOpacity>
        )}
        {game.isFinished && <View style={styles.finishButton} />}
      </View>

      {/* ── Player grid ── */}
      <ScrollView contentContainerStyle={styles.playerGrid}>
        {game.players.map((player) => (
          <View
            key={player.id}
            style={[
              styles.playerCard,
              isRemoving && styles.playerCardRemoving,
            ]}
          >
            {/* Player name — editable by tapping (disabled when finished) */}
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

            {/* Score display */}
            <Text style={styles.playerScore}>{player.score}</Text>

            {/* Score buttons or removal X */}
            {isRemoving ? (
              // In removal mode: show a big red X tap target
              <TouchableOpacity
                style={styles.removeX}
                onPress={() => handleRemovePlayer(player)}
              >
                <Text style={styles.removeXText}>✕</Text>
              </TouchableOpacity>
            ) : !game.isFinished ? (
              // Normal mode: show score action buttons
              <View style={styles.scoreButtons}>
                <TouchableOpacity
                  style={styles.scoreBtn}
                  onPress={() => promptScore(player, 'set')}
                >
                  <Text style={styles.scoreBtnText}>✎</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.scoreBtn}
                  onPress={() => promptScore(player, 'add')}
                >
                  <Text style={styles.scoreBtnText}>+</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.scoreBtn}
                  onPress={() => promptScore(player, 'subtract')}
                >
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
            // In removal mode: show a "Back" button to exit the mode
            <TouchableOpacity
              style={styles.cancelRemoveButton}
              onPress={() => setIsRemoving(false)}
            >
              <Text style={styles.cancelRemoveText}>Back</Text>
            </TouchableOpacity>
          ) : (
            <>
              {/* Remove player button */}
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => setIsRemoving(true)}
                disabled={game.players.length === 0}
              >
                <Text style={styles.actionButtonText}>👤−</Text>
              </TouchableOpacity>

              {/* Add player button (disabled at max) */}
              <TouchableOpacity
                style={[
                  styles.actionButton,
                  game.players.length >= MAX_PLAYERS && styles.actionButtonDisabled,
                ]}
                onPress={handleAddPlayer}
                disabled={game.players.length >= MAX_PLAYERS}
              >
                <Text style={styles.actionButtonText}>👤+</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      )}

      {/* ── Confetti ── fires when the game is finished ── */}
      {showConfetti && (
        {/* autoStart fires as soon as the component mounts, which happens right
            after setShowConfetti(true) triggers a re-render */}
        <ConfettiCannon
          count={200}
          origin={{ x: -10, y: 0 }}
          autoStart
          fadeOut
        />
      )}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const BEIGE = '#F5EDDA';
const BROWN = '#5C3D2E';
const GREEN = '#4CAF50';
const RED = '#E53935';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BEIGE,
    paddingTop: 56,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: BROWN,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  backButtonText: {
    fontSize: 18,
    color: BROWN,
  },
  gameName: {
    flex: 1,
    fontSize: 22,
    fontWeight: 'bold',
    color: BROWN,
    letterSpacing: 1,
    textAlign: 'center',
  },
  finishButton: {
    width: 36,
    height: 36,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  finishButtonText: {
    fontSize: 18,
    color: GREEN,
    fontWeight: 'bold',
  },
  playerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
    gap: 12,
    paddingBottom: 80,
  },
  playerCard: {
    width: '47%',          // Two columns with a gap between them
    backgroundColor: '#EDE0C4',
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: BROWN,
    padding: 12,
    alignItems: 'center',
  },
  playerCardRemoving: {
    // In removal mode the card turns red to signal it can be tapped to delete
    borderColor: RED,
    backgroundColor: '#FFEBEE',
  },
  playerName: {
    fontSize: 14,
    fontWeight: '600',
    color: BROWN,
    marginBottom: 6,
    textAlign: 'center',
    width: '100%',
  },
  playerScore: {
    fontSize: 28,
    fontWeight: 'bold',
    color: BROWN,
    marginBottom: 8,
  },
  scoreButtons: {
    flexDirection: 'row',
    gap: 6,
  },
  scoreBtn: {
    width: 32,
    height: 32,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: BROWN,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: BEIGE,
  },
  scoreBtnText: {
    fontSize: 16,
    color: BROWN,
  },
  removeX: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: 4,
  },
  removeXText: {
    fontSize: 28,
    color: RED,
    fontWeight: 'bold',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 24,
    right: 20,
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    width: 52,
    height: 52,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: BROWN,
    backgroundColor: '#EDE0C4',
    alignItems: 'center',
    justifyContent: 'center',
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
    borderRadius: 10,
    borderWidth: 2,
    borderColor: BROWN,
    backgroundColor: '#EDE0C4',
  },
  cancelRemoveText: {
    fontSize: 16,
    color: BROWN,
    fontWeight: '600',
  },
});
