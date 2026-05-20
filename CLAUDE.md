@AGENTS.md

# Stampy app

## Overview 
A simple app that allow to keep track of scores for games. You can add and remove players, add, lower and change scores, as well as change players names.
The games will all be saved so you can come back later to check on them.

## Tech stack
- Mobile only (iOS and Android)
- Framework : React Native with Expo
- Language : TypeScript
- Local persistence : AsyncStorage (JSON-based, no backend, no cloud sync)

## Project structure

```
src/
  screens/
    WelcomeScreen.tsx   — Home screen: game list + new game button
    GameScreen.tsx      — Game screen: players, scores, finish
  types/
    index.ts            — Game, Player, and navigation types
  storage/
    storage.ts          — AsyncStorage read/write helpers
  utils/
    dateUtils.ts        — Date formatting and default game name
    scoreUtils.ts       — Score clamping (SCORE_MIN / SCORE_MAX)
    idUtils.ts          — Unique ID generation
assets/                 — Expo default assets (icon, splash)
App.tsx                 — Navigation container + stack setup
```

## Project interface
The UX and UI can be found in the "UXandUI" folder of the project.

## Project flow
The flow and details can be found in the "Flow" folder of the project.

## Code guidelines
- Make sure to comment the code, so I can check it, and learn from it. Comment the code to explain what the block does, and what is the intention and the logic.


## Core features and requirements

- Welcome screen : The lists of current and past games are listed.
	- New game : The user can create a new game by pressing the green "+" button at the top right, and will be taken to the game screen.
	- Game list : The list is sorted by creation date (most recent first). No sorting/filtering UI for now (upcoming feature). The list consist of a series of cards. The user can press any game to be taken to the game's screen score.
		- Game card : A game card consist of several elements :
			- Game name : The name of the game given by the user
			- Date : The date the game was started, in DD/MM/YY format
			- Players : The current amount of players
			- Finished checkmark : If the game is marked as finished, a checkmark will appear.

- Game : On pressing the "+" button on the welcome screen, a new game will start and consist of several things :
	- Name : The game has a name. The default will be the date of the day and the time. The user can edit the name at any time by touching the game name at the top of the screen.
	- Players : Players are listed as cards in two columns. Players list is scrollable. Maximum 20 players per game.
		- Current score : Below the name is displayed a number that can be changed with the buttons below. Default to zero. Score is limited to -99999 and 99999.
		- Change name : By pressing the name of the player, the user can change the name of the player.
		- Change score : By pressing the leftmost button below the player card, the user will be prompted to enter a new number (replaces current score).
		- Add score : By pressing the middle button below the player card, the user will be prompted to add a number to the existing score.
		- Minus score : By pressing the rightmost button below the player card, the user will be prompted to remove a number from the existing score.
	- Add a player : By pressing the "Add" button at the bottom right, a new player card will be added to the list. Disabled when the player count reaches 20.
	- Remove a player : By pressing the "Minus" button at the bottom right, left of the "Add player" button, players cards will appear red, with a red cross over them. If touched, it will prompt the user to confirm if the user want to remove the player.
		- You can exit the "Remove a player" state by pressing a "Back" button that will replace the "Add" and "Remove" player buttons when in a removal state.
	- Finish the game : If the user touches the green checkmark at the top right, a popup will ask the player to confirm if the game is over. If yes, confettis will be thrown at the screen, and the scores will be locked.
		- When the scores are locked, the user cannot modify scores or add / remove players. A green checkmark will be displayed on the game card on the welcome screen.
	- Back : The user can go back at any time by pressing the "Back" button at the top left. In that case, the game isn't considered finished. All progress is saved automatically.
