export type Point = {
  x: number;
  y: number;
};

export type Platform = {
  x: number;
  y: number;
  width: number;
  height: number;
  movement?: {
    axis: "x" | "y";
    distance: number;
    speed: number;
    phase?: number;
  };
};

export type Hazard = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type Enemy = {
  x: number;
  y: number;
  width: number;
  height: number;
  patrolDistance: number;
  speed: number;
  phase?: number;
};

export type LevelConfig = {
  name: string;
  requiredCoins: number;
  spawn: Point;
  checkpoint?: Point;
  exit: Point;
  platforms: Platform[];
  coins: Point[];
  hazards: Hazard[];
  enemies: Enemy[];
};

export const LEVELS: LevelConfig[] = [
  {
    name: "Level 1",
    requiredCoins: 5,
    spawn: { x: 120, y: 640 },
    exit: { x: 950, y: 627 },
    platforms: [
      { x: 512, y: 720, width: 1024, height: 96 },
      { x: 340, y: 560, width: 220, height: 24 },
      { x: 700, y: 460, width: 220, height: 24 },
    ],
    coins: [
      { x: 220, y: 640 },
      { x: 340, y: 520 },
      { x: 460, y: 640 },
      { x: 700, y: 420 },
      { x: 860, y: 640 },
    ],
    hazards: [{ x: 820, y: 660, width: 110, height: 24 }],
    enemies: [],
  },
  {
    name: "Level 2",
    requiredCoins: 6,
    spawn: { x: 100, y: 640 },
    checkpoint: { x: 780, y: 386 },
    exit: { x: 950, y: 283 },
    platforms: [
      { x: 512, y: 720, width: 1024, height: 96 },
      { x: 260, y: 600, width: 160, height: 24 },
      {
        x: 500,
        y: 520,
        width: 180,
        height: 24,
        movement: {
          axis: "x",
          distance: 130,
          speed: 1.4,
          phase: 0.6,
        },
      },
      { x: 760, y: 430, width: 180, height: 24 },
      { x: 920, y: 340, width: 160, height: 24 },
    ],
    coins: [
      { x: 180, y: 640 },
      { x: 260, y: 560 },
      { x: 500, y: 470 },
      { x: 760, y: 390 },
      { x: 920, y: 300 },
      { x: 620, y: 640 },
    ],
    hazards: [
      { x: 390, y: 660, width: 100, height: 24 },
      { x: 700, y: 660, width: 120, height: 24 },
    ],
    enemies: [
      {
        x: 540,
        y: 655,
        width: 42,
        height: 34,
        patrolDistance: 52,
        speed: 1.5,
        phase: 0.3,
      },
    ],
  },
  {
    name: "Level 3",
    requiredCoins: 6,
    spawn: { x: 90, y: 640 },
    checkpoint: { x: 660, y: 416 },
    exit: { x: 930, y: 243 },
    platforms: [
      { x: 512, y: 720, width: 1024, height: 96 },
      { x: 220, y: 620, width: 170, height: 24 },
      {
        x: 460,
        y: 540,
        width: 170,
        height: 24,
        movement: {
          axis: "x",
          distance: 120,
          speed: 1.2,
          phase: 1.8,
        },
      },
      { x: 660, y: 460, width: 170, height: 24 },
      {
        x: 820,
        y: 350,
        width: 170,
        height: 24,
        movement: {
          axis: "y",
          distance: 80,
          speed: 1.6,
          phase: 0.5,
        },
      },
      { x: 920, y: 280, width: 150, height: 24 },
    ],
    coins: [
      { x: 160, y: 640 },
      { x: 220, y: 580 },
      { x: 460, y: 500 },
      { x: 660, y: 420 },
      { x: 820, y: 300 },
      { x: 920, y: 240 },
    ],
    hazards: [
      { x: 330, y: 660, width: 90, height: 24 },
      { x: 540, y: 660, width: 100, height: 24 },
      { x: 760, y: 660, width: 120, height: 24 },
    ],
    enemies: [
      {
        x: 220,
        y: 591,
        width: 42,
        height: 34,
        patrolDistance: 44,
        speed: 1.2,
      },
      {
        x: 645,
        y: 655,
        width: 42,
        height: 34,
        patrolDistance: 24,
        speed: 1.8,
        phase: 1.2,
      },
    ],
  },
  {
    name: "Level 4",
    requiredCoins: 8,
    spawn: { x: 90, y: 640 },
    checkpoint: { x: 610, y: 416 },
    exit: { x: 950, y: 143 },
    platforms: [
      { x: 512, y: 720, width: 1024, height: 96 },
      { x: 210, y: 620, width: 150, height: 24 },
      {
        x: 390,
        y: 540,
        width: 150,
        height: 24,
        movement: {
          axis: "x",
          distance: 95,
          speed: 1.45,
          phase: 0.4,
        },
      },
      { x: 610, y: 460, width: 170, height: 24 },
      { x: 760, y: 370, width: 130, height: 24 },
      {
        x: 900,
        y: 280,
        width: 140,
        height: 24,
        movement: {
          axis: "y",
          distance: 65,
          speed: 1.55,
          phase: 1.2,
        },
      },
      { x: 860, y: 200, width: 170, height: 24 },
    ],
    coins: [
      { x: 150, y: 640 },
      { x: 210, y: 580 },
      { x: 390, y: 500 },
      { x: 560, y: 420 },
      { x: 650, y: 420 },
      { x: 760, y: 330 },
      { x: 900, y: 240 },
      { x: 860, y: 160 },
    ],
    hazards: [
      { x: 330, y: 660, width: 80, height: 24 },
      { x: 520, y: 660, width: 100, height: 24 },
      { x: 720, y: 660, width: 110, height: 24 },
    ],
    enemies: [
      {
        x: 620,
        y: 655,
        width: 42,
        height: 34,
        patrolDistance: 18,
        speed: 1.5,
        phase: 0.5,
      },
      {
        x: 760,
        y: 341,
        width: 42,
        height: 34,
        patrolDistance: 28,
        speed: 1.7,
        phase: 1.1,
      },
    ],
  },
];
