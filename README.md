# Coin Climber

A relaxing web platformer built with Phaser and Vite.

Play online: [phaser-game-khaki.vercel.app](https://phaser-game-khaki.vercel.app)

![Coin Climber screenshot](screenshot.png)

## About

Coin Climber is a small platformer where the goal is simple:

- move through each level
- collect enough coins
- unlock the exit
- avoid hazards and enemies

The project was built step by step and now includes:

- 4 playable levels
- moving platforms
- checkpoints
- walking enemies
- sound effects
- saved level progress
- main menu and victory screen

## Controls

- `Left / Right Arrow`: move
- `Up Arrow` or `Space`: jump
- `R`: restart level
- `M`: back to menu
- `N`: next level after completing one
- `K`: mute or unmute sound

## Run Locally

```bash
npm install
npm run dev
```

Then open:

```text
http://localhost:8080
```

## Build

```bash
npm run build
```

## Tech

- Phaser 4
- Vite
- TypeScript

## Project Structure

- `src/game/scenes`: game scenes such as menu, gameplay, and ending screen
- `src/game/levels.ts`: level layouts and gameplay data
- `src/game/sfx.ts`: simple procedural sound effects
- `src/game/visuals.ts`: shared colors and background visuals

## Deploy

This game is deployed on Vercel.

To publish a new version:

```bash
npx vercel --prod
```
