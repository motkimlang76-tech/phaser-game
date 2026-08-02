# Coin Climber

A relaxing web platformer built with **Phaser 4**, **TypeScript**, and **Vite**.

Play online: https://phaser-game-khaki.vercel.app/

<p>
  <img src="./screenshot.png" alt="Coin Climber screenshot" width="49%" /> </b>
  <img src="./public/readme/level-3.png" alt="Coin Climber gameplay (Level 3)" width="49%" />
</p>

## About

Coin Climber is a small platformer where the goal is simple:

- Move through each level
- Collect enough coins
- Unlock the exit
- Avoid hazards and roaming enemies

The project was built step by step and now includes:

- 4 playable levels
- Coin-gated exits + clear objective UI
- Checkpoints
- Moving platforms
- Patrol enemies
- Sound effects + mute toggle
- Saved level progress (localStorage)
- Main menu + victory screen

## Gameplay systems (tech highlights)

- **Custom platformer movement** (gravity, jump buffering, and coyote time)
- **Data-driven levels** defined in code
- **State persistence** for unlocked levels across sessions
- **Procedural SFX** (simple synth sounds)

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
- `src/game/progress.ts`: unlock + progress persistence helpers
- `src/game/sfx.ts`: procedural sound effects + mute toggle
- `src/game/visuals.ts`: shared colors and background visuals

## Deploy

This game is deployed on Vercel.

To publish a new version:

```bash
npx vercel --prod
```
