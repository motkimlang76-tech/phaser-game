import { Scene } from "phaser";

export const GAME_COLORS = {
  skyTop: 0x60a5fa,
  skyBottom: 0xcffafe,
  sun: 0xfef08a,
  sunGlow: 0xfde68a,
  cloud: 0xffffff,
  hillBack: 0x86efac,
  hillMid: 0x4ade80,
  hillFront: 0x22c55e,
  panel: 0xf8fafc,
  panelStroke: 0xe2e8f0,
  textDark: 0x1f2937,
  textMuted: 0x475569,
  accent: 0x0f766e,
  accentDark: 0x115e59,
  accentSoft: 0xccfbf1,
  player: 0x3b82f6,
  playerWin: 0xf59e0b,
  ground: 0x7a5c3e,
  groundTop: 0xc08457,
  platform: 0x8b6b4a,
  platformTop: 0xd6a56c,
  movingPlatform: 0x0f766e,
  movingPlatformTop: 0x5eead4,
} as const;

export function addBackdrop(scene: Scene) {
  const sky = scene.add.graphics();
  sky.fillGradientStyle(
    GAME_COLORS.skyTop,
    GAME_COLORS.skyTop,
    GAME_COLORS.skyBottom,
    GAME_COLORS.skyBottom,
    1,
    1,
    1,
    1,
  );
  sky.fillRect(0, 0, 1024, 768);

  scene.add.circle(860, 118, 54, GAME_COLORS.sun, 0.98);
  scene.add.circle(860, 118, 84, GAME_COLORS.sunGlow, 0.18);

  addCloud(scene, 176, 118, 0.9, 0.64);
  addCloud(scene, 430, 94, 0.68, 0.56);
  addCloud(scene, 714, 156, 0.84, 0.58);

  scene.add.ellipse(180, 732, 520, 180, GAME_COLORS.hillBack, 0.74);
  scene.add.ellipse(550, 740, 640, 220, GAME_COLORS.hillMid, 0.82);
  scene.add.ellipse(910, 734, 520, 190, GAME_COLORS.hillFront, 0.78);
}

export function addPanel(
  scene: Scene,
  x: number,
  y: number,
  width: number,
  height: number,
  fillColor = GAME_COLORS.panel,
  fillAlpha = 0.86,
) {
  scene.add.rectangle(x + 8, y + 10, width, height, 0x0f172a, 0.12);

  return scene.add
    .rectangle(x, y, width, height, fillColor, fillAlpha)
    .setStrokeStyle(3, GAME_COLORS.panelStroke);
}

function addCloud(
  scene: Scene,
  x: number,
  y: number,
  scale: number,
  alpha: number,
) {
  const cloud = scene.add.container(x, y);
  cloud.setAlpha(alpha);

  const parts = [
    scene.add.circle(-34 * scale, 6 * scale, 24 * scale, GAME_COLORS.cloud),
    scene.add.circle(0, 0, 32 * scale, GAME_COLORS.cloud),
    scene.add.circle(36 * scale, 8 * scale, 22 * scale, GAME_COLORS.cloud),
    scene.add.ellipse(
      0,
      14 * scale,
      118 * scale,
      36 * scale,
      GAME_COLORS.cloud,
    ),
  ];

  cloud.add(parts);

  return cloud;
}
