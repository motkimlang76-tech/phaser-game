import { Input, Scene } from "phaser";
import {
  type Enemy as LevelEnemy,
  LEVELS,
  type Hazard,
  type LevelConfig,
  type Point,
  type Platform as LevelPlatform,
} from "../levels";
import { unlockLevelCount } from "../progress";
import { isMuted, playSound, toggleMute, unlockAudio } from "../sfx";
import { addBackdrop, addPanel, GAME_COLORS } from "../visuals";

type PlatformInstance = LevelPlatform & {
  sprite: Phaser.GameObjects.Rectangle;
  trim: Phaser.GameObjects.Rectangle;
  startX: number;
  startY: number;
  previousX: number;
  previousY: number;
  deltaX: number;
  deltaY: number;
};

type Coin = {
  x: number;
  y: number;
  radius: number;
  glow: Phaser.GameObjects.Arc;
  sprite: Phaser.GameObjects.Arc;
  shine: Phaser.GameObjects.Arc;
  collected: boolean;
};

type ExitDoor = {
  x: number;
  y: number;
  width: number;
  height: number;
  sprite: Phaser.GameObjects.Rectangle;
  unlocked: boolean;
};

type CheckpointFlag = {
  x: number;
  y: number;
  width: number;
  height: number;
  pole: Phaser.GameObjects.Rectangle;
  flag: Phaser.GameObjects.Rectangle;
  marker: Phaser.GameObjects.Text;
  active: boolean;
};

type EnemyInstance = LevelEnemy & {
  container: Phaser.GameObjects.Container;
  shadow: Phaser.GameObjects.Ellipse;
  body: Phaser.GameObjects.Rectangle;
  leftEye: Phaser.GameObjects.Arc;
  rightEye: Phaser.GameObjects.Arc;
  leftPupil: Phaser.GameObjects.Arc;
  rightPupil: Phaser.GameObjects.Arc;
  mouth: Phaser.GameObjects.Rectangle;
  startX: number;
  previousX: number;
  deltaX: number;
  facing: -1 | 1;
};

export class Game extends Scene {
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private jumpKey!: Phaser.Input.Keyboard.Key;
  private restartKey!: Phaser.Input.Keyboard.Key;
  private nextLevelKey!: Phaser.Input.Keyboard.Key;
  private menuKey!: Phaser.Input.Keyboard.Key;
  private muteKey!: Phaser.Input.Keyboard.Key;
  private playerShadow!: Phaser.GameObjects.Ellipse;
  private player!: Phaser.GameObjects.Rectangle;

  private platforms: PlatformInstance[] = [];
  private coins: Coin[] = [];
  private hazards: Hazard[] = [];
  private enemies: EnemyInstance[] = [];
  private exitDoor!: ExitDoor;
  private checkpoint: CheckpointFlag | null = null;
  private respawnPoint!: Point;
  private standingPlatform: PlatformInstance | null = null;

  private coinText!: Phaser.GameObjects.Text;
  private statusText!: Phaser.GameObjects.Text;
  private soundText!: Phaser.GameObjects.Text;

  private playerVelocityY = 0;
  private isOnGround = false;
  private collectedCoins = 0;
  private levelComplete = false;
  private levelIndex = 0;
  private currentLevel!: LevelConfig;
  private jumpBufferTimer = 0;
  private coyoteTimer = 0;
  private levelTime = 0;

  private readonly jumpBufferTime = 0.12;
  private readonly coyoteTime = 0.1;

  private readonly moveSpeed = 260;
  private readonly jumpSpeed = 700;
  private readonly gravity = 1400;
  private readonly worldWidth = 1024;
  private readonly worldHeight = 768;

  constructor() {
    super("Game");
  }

  init(data: { levelIndex?: number } = {}) {
    const requestedLevel =
      typeof data.levelIndex === "number" ? data.levelIndex : 0;

    this.levelIndex = Math.max(
      0,
      Math.min(requestedLevel, LEVELS.length - 1),
    );

    this.currentLevel = LEVELS[this.levelIndex];
    this.platforms = [];
    this.coins = [];
    this.hazards = [];
    this.enemies = [];
    this.checkpoint = null;
    this.collectedCoins = 0;
    this.levelComplete = false;
    this.playerVelocityY = 0;
    this.respawnPoint = { ...this.currentLevel.spawn };
    this.isOnGround = false;
    this.standingPlatform = null;
    this.jumpBufferTimer = 0;
    this.coyoteTimer = 0;
    this.levelTime = 0;
  }

  create() {
    this.cameras.main.setBackgroundColor("#60a5fa");
    addBackdrop(this);
    addPanel(this, 262, 165, 484, 250, 0xf8fafc, 0.82);

    this.cursors = this.input.keyboard!.createCursorKeys();
    this.jumpKey = this.input.keyboard!.addKey(Input.Keyboard.KeyCodes.SPACE);
    this.restartKey = this.input.keyboard!.addKey(Input.Keyboard.KeyCodes.R);
    this.nextLevelKey = this.input.keyboard!.addKey(Input.Keyboard.KeyCodes.N);
    this.menuKey = this.input.keyboard!.addKey(Input.Keyboard.KeyCodes.M);
    this.muteKey = this.input.keyboard!.addKey(Input.Keyboard.KeyCodes.K);

    this.input.keyboard!.once("keydown", () => {
      void unlockAudio();
    });

    this.input.once("pointerdown", () => {
      void unlockAudio();
    });

    this.add.text(32, 24, this.currentLevel.name, {
      fontFamily: "Arial",
      fontSize: 34,
      color: "#0f172a",
      fontStyle: "bold",
    });

    this.add.text(32, 64, "Arrow keys to move. Up or Space to jump.", {
      fontFamily: "Arial",
      fontSize: 20,
      color: "#334155",
    });

    this.add.text(32, 92, "Press R to restart the level.", {
      fontFamily: "Arial",
      fontSize: 18,
      color: "#475569",
    });

    this.add.text(32, 116, "Press M to go back to menu.", {
      fontFamily: "Arial",
      fontSize: 18,
      color: "#475569",
    });

    this.soundText = this.add.text(
      32,
      142,
      `Press K to ${isMuted() ? "unmute" : "mute"} sounds.`,
      {
        fontFamily: "Arial",
        fontSize: 18,
        color: "#475569",
      },
    );

    this.coinText = this.add.text(
      32,
      168,
      `Coins: 0 / ${this.currentLevel.requiredCoins}`,
      {
        fontFamily: "Arial",
        fontSize: 24,
        color: "#a16207",
        fontStyle: "bold",
      },
    );

    this.statusText = this.add.text(
      32,
      208,
      this.getLevelHintText(),
      {
        fontFamily: "Arial",
        fontSize: 20,
        color: "#334155",
        wordWrap: { width: 430 },
      },
    );

    this.platforms = this.currentLevel.platforms.map((platform, index) =>
      this.makePlatform(platform, index === 0),
    );

    this.coins = this.currentLevel.coins.map((coin) =>
      this.makeCoin(coin.x, coin.y),
    );

    this.hazards = this.currentLevel.hazards.map((hazard) =>
      this.makeHazard(hazard.x, hazard.y, hazard.width, hazard.height),
    );

    this.enemies = this.currentLevel.enemies.map((enemy) => this.makeEnemy(enemy));

    this.checkpoint = this.currentLevel.checkpoint
      ? this.makeCheckpoint(this.currentLevel.checkpoint)
      : null;

    this.exitDoor = this.makeExitDoor(
      this.currentLevel.exit.x,
      this.currentLevel.exit.y,
    );

    this.add.text(
      this.currentLevel.exit.x - 40,
      this.currentLevel.exit.y - 88,
      "Exit",
      {
        fontFamily: "Arial",
        fontSize: 20,
        color: "#1f2937",
      },
    );

    this.playerShadow = this.add.ellipse(
      this.currentLevel.spawn.x,
      this.currentLevel.spawn.y + 38,
      54,
      16,
      0x0f172a,
      0.16,
    );

    this.player = this.add.rectangle(
      this.currentLevel.spawn.x,
      this.currentLevel.spawn.y,
      48,
      64,
      GAME_COLORS.player,
    );
    this.player.setStrokeStyle(4, 0xdbeafe);

    this.isOnGround = true;
    this.updatePlayerVisuals();
  }

  update(_time: number, delta: number) {
    if (Input.Keyboard.JustDown(this.muteKey)) {
      const muted = toggleMute();

      if (!muted) {
        void unlockAudio();
        playSound("menu");
      }

      this.soundText.setText(`Press K to ${muted ? "unmute" : "mute"} sounds.`);
      return;
    }

    if (Input.Keyboard.JustDown(this.menuKey)) {
      playSound("menu");
      this.scene.start("MainMenu");
      return;
    }

    if (Input.Keyboard.JustDown(this.restartKey)) {
      playSound("menu");
      this.scene.restart({ levelIndex: this.levelIndex });
      return;
    }

    if (this.levelComplete) {
      const nextLevel = LEVELS[this.levelIndex + 1];

      if (nextLevel && Input.Keyboard.JustDown(this.nextLevelKey)) {
        playSound("menu");
        this.scene.restart({ levelIndex: this.levelIndex + 1 });
      }

      return;
    }

    const dt = delta / 1000;
    this.levelTime += dt;
    this.movePlatforms(this.levelTime);
    this.moveEnemies(this.levelTime);
    this.movePlayerWithPlatform();

    const previousY = this.player.y;
    const wasOnGround = this.isOnGround;

    let direction = 0;

    if (this.cursors.left?.isDown) {
      direction = -1;
    } else if (this.cursors.right?.isDown) {
      direction = 1;
    }

    this.player.x += direction * this.moveSpeed * dt;

    const jumpPressed =
      Input.Keyboard.JustDown(this.cursors.up!) ||
      Input.Keyboard.JustDown(this.jumpKey);

    if (jumpPressed) {
      this.jumpBufferTimer = this.jumpBufferTime;
    } else {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    if (wasOnGround) {
      this.coyoteTimer = this.coyoteTime;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      this.playerVelocityY = -this.jumpSpeed;
      this.isOnGround = false;
      this.standingPlatform = null;
      this.jumpBufferTimer = 0;
      this.coyoteTimer = 0;
      playSound("jump");
    }

    const jumpHeld = this.cursors.up?.isDown || this.jumpKey.isDown;

    if (!jumpHeld && this.playerVelocityY < -260) {
      this.playerVelocityY = -260;
    }

    this.playerVelocityY += this.gravity * dt;
    this.player.y += this.playerVelocityY * dt;

    this.keepPlayerInsideWorld();
    this.resolvePlatformLanding(previousY);
    this.collectCoins();
    this.checkCheckpoint();
    this.checkEnemies();
    this.checkHazards();
    this.checkExitDoor();
    this.updatePlayerVisuals();
  }

  private getLevelHintText() {
    const hints = ["Collect all the coins to unlock the exit."];

    if (this.currentLevel.platforms.some((platform) => platform.movement)) {
      hints.push("Teal platforms move.");
    }

    if (this.currentLevel.checkpoint) {
      hints.push("Touch the flag to save your place.");
    }

    if (this.currentLevel.enemies.length > 0) {
      hints.push("Purple walkers patrol ahead.");
    }

    return hints.join(" ");
  }

  private makePlatform(
    platform: LevelPlatform,
    isGround: boolean,
  ): PlatformInstance {
    const isMoving = Boolean(platform.movement);
    const color = isGround
      ? GAME_COLORS.ground
      : isMoving
        ? GAME_COLORS.movingPlatform
        : GAME_COLORS.platform;
    const trimColor = isGround
      ? GAME_COLORS.groundTop
      : isMoving
        ? GAME_COLORS.movingPlatformTop
        : GAME_COLORS.platformTop;
    const sprite = this.add.rectangle(
      platform.x,
      platform.y,
      platform.width,
      platform.height,
      color,
    );
    const trimHeight = Math.min(12, platform.height * 0.35);
    const trim = this.add.rectangle(
      platform.x,
      platform.y - platform.height / 2 + trimHeight / 2,
      platform.width,
      trimHeight,
      trimColor,
    );

    if (isMoving) {
      sprite.setStrokeStyle(3, 0xccfbf1);
    }

    return {
      ...platform,
      sprite,
      trim,
      startX: platform.x,
      startY: platform.y,
      previousX: platform.x,
      previousY: platform.y,
      deltaX: 0,
      deltaY: 0,
    };
  }

  private makeCoin(x: number, y: number): Coin {
    const glow = this.add.circle(x, y, 18, 0xfef08a, 0.18);
    const sprite = this.add.circle(x, y, 12, 0xfacc15);
    sprite.setStrokeStyle(3, 0xeab308);
    const shine = this.add.circle(x - 4, y - 4, 3, 0xffffff, 0.8);

    this.tweens.add({
      targets: [glow, sprite, shine],
      scale: { from: 1, to: 1.08 },
      duration: 700 + ((x + y) % 5) * 70,
      yoyo: true,
      repeat: -1,
      ease: "Sine.inOut",
    });

    return {
      x,
      y,
      radius: 12,
      glow,
      sprite,
      shine,
      collected: false,
    };
  }

  private makeHazard(
    x: number,
    y: number,
    width: number,
    height: number,
  ): Hazard {
    this.add.rectangle(x, y, width, height, 0xef4444);

    const toothWidth = width / 5;

    for (let index = 0; index < 5; index += 1) {
      const toothX = x - width / 2 + toothWidth * index + toothWidth / 2;

      this.add.rectangle(
        toothX,
        y - height / 2 - 6,
        toothWidth - 4,
        12,
        0xf87171,
      );
    }

    return { x, y, width, height };
  }

  private makeEnemy(enemy: LevelEnemy): EnemyInstance {
    const shadow = this.add.ellipse(0, enemy.height / 2 + 6, enemy.width * 0.8, 10, 0x1f2937, 0.18);
    const body = this.add.rectangle(0, 0, enemy.width, enemy.height, 0x7c3aed);
    body.setStrokeStyle(3, 0xe9d5ff);

    const eyeOffsetX = enemy.width * 0.18;
    const eyeY = -6;
    const leftEye = this.add.circle(-eyeOffsetX, eyeY, 5, 0xffffff);
    const rightEye = this.add.circle(eyeOffsetX, eyeY, 5, 0xffffff);
    const leftPupil = this.add.circle(-eyeOffsetX + 2, eyeY, 2, 0x111827);
    const rightPupil = this.add.circle(eyeOffsetX + 2, eyeY, 2, 0x111827);
    const mouth = this.add.rectangle(0, 8, enemy.width * 0.28, 3, 0x312e81);

    const container = this.add.container(enemy.x, enemy.y, [
      shadow,
      body,
      leftEye,
      rightEye,
      leftPupil,
      rightPupil,
      mouth,
    ]);

    return {
      ...enemy,
      container,
      shadow,
      body,
      leftEye,
      rightEye,
      leftPupil,
      rightPupil,
      mouth,
      startX: enemy.x,
      previousX: enemy.x,
      deltaX: 0,
      facing: 1,
    };
  }

  private makeExitDoor(x: number, y: number): ExitDoor {
    const sprite = this.add.rectangle(x, y, 56, 90, 0x64748b);
    sprite.setStrokeStyle(4, 0xe2e8f0);

    return {
      x,
      y,
      width: 56,
      height: 90,
      sprite,
      unlocked: false,
    };
  }

  private makeCheckpoint(point: Point): CheckpointFlag {
    const poleBaseY = point.y + this.playerHeightHalf();
    const poleX = point.x - 34;
    const pole = this.add.rectangle(poleX, poleBaseY - 34, 8, 68, 0x475569);
    const flag = this.add.rectangle(poleX + 18, poleBaseY - 48, 28, 20, 0xf59e0b);
    flag.setStrokeStyle(2, 0xfef3c7);

    const marker = this.add
      .text(poleX + 6, poleBaseY - 88, "Flag", {
        fontFamily: "Arial",
        fontSize: 18,
        color: "#7c2d12",
        backgroundColor: "#fef3c7",
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5);

    return {
      x: poleX + 12,
      y: poleBaseY - 36,
      width: 44,
      height: 76,
      pole,
      flag,
      marker,
      active: false,
    };
  }

  private movePlatforms(elapsedSeconds: number) {
    for (const platform of this.platforms) {
      platform.previousX = platform.x;
      platform.previousY = platform.y;

      if (!platform.movement) {
        platform.deltaX = 0;
        platform.deltaY = 0;
        continue;
      }

      const phase = platform.movement.phase ?? 0;
      const wave = Math.sin(elapsedSeconds * platform.movement.speed + phase);

      const nextX =
        platform.movement.axis === "x"
          ? platform.startX + wave * platform.movement.distance
          : platform.startX;
      const nextY =
        platform.movement.axis === "y"
          ? platform.startY + wave * platform.movement.distance
          : platform.startY;

      platform.deltaX = nextX - platform.previousX;
      platform.deltaY = nextY - platform.previousY;
      platform.x = nextX;
      platform.y = nextY;
      platform.sprite.setPosition(nextX, nextY);
      platform.trim.setPosition(
        nextX,
        nextY - platform.height / 2 + platform.trim.height / 2,
      );
    }
  }

  private moveEnemies(elapsedSeconds: number) {
    for (const enemy of this.enemies) {
      enemy.previousX = enemy.x;

      const phase = enemy.phase ?? 0;
      const wave = Math.sin(elapsedSeconds * enemy.speed + phase);
      const nextX = enemy.startX + wave * enemy.patrolDistance;

      enemy.deltaX = nextX - enemy.previousX;
      enemy.x = nextX;
      enemy.container.setPosition(nextX, enemy.y);

      const bob = Math.sin(elapsedSeconds * enemy.speed * 3 + phase) * 1.2;
      enemy.body.y = bob;
      enemy.leftEye.y = -6 + bob;
      enemy.rightEye.y = -6 + bob;
      enemy.leftPupil.y = -6 + bob;
      enemy.rightPupil.y = -6 + bob;
      enemy.mouth.y = 8 + bob;
      enemy.shadow.scaleX = 0.92 + Math.abs(bob) * 0.04;

      if (Math.abs(enemy.deltaX) > 0.02) {
        this.updateEnemyFacing(enemy, enemy.deltaX > 0 ? 1 : -1);
      }
    }
  }

  private updateEnemyFacing(enemy: EnemyInstance, facing: -1 | 1) {
    if (enemy.facing === facing) {
      return;
    }

    enemy.facing = facing;

    const eyeOffsetX = enemy.width * 0.18;
    const pupilOffset = 1.8 * facing;
    enemy.leftPupil.x = -eyeOffsetX + pupilOffset;
    enemy.rightPupil.x = eyeOffsetX + pupilOffset;
  }

  private movePlayerWithPlatform() {
    if (!this.standingPlatform || !this.isOnGround) {
      return;
    }

    const platform = this.standingPlatform;
    const halfWidth = this.player.width / 2;
    const halfHeight = this.player.height / 2;
    const playerLeft = this.player.x - halfWidth;
    const playerRight = this.player.x + halfWidth;
    const playerBottom = this.player.y + halfHeight;

    const platformLeft = platform.previousX - platform.width / 2;
    const platformRight = platform.previousX + platform.width / 2;
    const previousPlatformTop = platform.previousY - platform.height / 2;

    const overlapsHorizontally =
      playerRight > platformLeft && playerLeft < platformRight;
    const wasStandingOnTop =
      Math.abs(playerBottom - previousPlatformTop) <= 8 &&
      overlapsHorizontally;

    if (!wasStandingOnTop) {
      this.standingPlatform = null;
      return;
    }

    this.player.x += platform.deltaX;
    this.player.y += platform.deltaY;
  }

  private playerHeightHalf() {
    return 32;
  }

  private updatePlayerVisuals() {
    const lift = Math.min(Math.abs(this.playerVelocityY) / this.jumpSpeed, 1);
    this.playerShadow.setPosition(this.player.x, this.player.y + 38);
    this.playerShadow.setScale(1 - lift * 0.22, 1 - lift * 0.08);
    this.playerShadow.setAlpha(this.isOnGround ? 0.16 : 0.11);
  }

  private keepPlayerInsideWorld() {
    const halfWidth = this.player.width / 2;
    const halfHeight = this.player.height / 2;

    if (this.player.x < halfWidth) {
      this.player.x = halfWidth;
    }

    if (this.player.x > this.worldWidth - halfWidth) {
      this.player.x = this.worldWidth - halfWidth;
    }

    if (this.player.y > this.worldHeight - halfHeight) {
      this.player.y = this.worldHeight - halfHeight;
      this.playerVelocityY = 0;
      this.isOnGround = true;
      this.standingPlatform = null;
    }
  }

  private resolvePlatformLanding(previousY: number) {
    const halfWidth = this.player.width / 2;
    const halfHeight = this.player.height / 2;

    const playerLeft = this.player.x - halfWidth;
    const playerRight = this.player.x + halfWidth;
    const previousBottom = previousY + halfHeight;
    const currentBottom = this.player.y + halfHeight;

    this.isOnGround = false;
    this.standingPlatform = null;

    for (const platform of this.platforms) {
      const platformLeft = platform.x - platform.width / 2;
      const platformRight = platform.x + platform.width / 2;
      const previousPlatformTop = platform.previousY - platform.height / 2;
      const platformTop = platform.y - platform.height / 2;

      const overlapsHorizontally =
        playerRight > platformLeft && playerLeft < platformRight;

      const landsThisFrame =
        previousBottom <= previousPlatformTop + 10 &&
        currentBottom >= platformTop &&
        this.playerVelocityY >= 0;

      if (overlapsHorizontally && landsThisFrame) {
        this.player.y = platformTop - halfHeight;
        this.playerVelocityY = 0;
        this.isOnGround = true;
        this.standingPlatform = platform;
        return;
      }
    }
  }

  private collectCoins() {
    const halfWidth = this.player.width / 2;
    const halfHeight = this.player.height / 2;

    const playerLeft = this.player.x - halfWidth;
    const playerRight = this.player.x + halfWidth;
    const playerTop = this.player.y - halfHeight;
    const playerBottom = this.player.y + halfHeight;

    for (const coin of this.coins) {
      if (coin.collected) {
        continue;
      }

      const coinLeft = coin.x - coin.radius;
      const coinRight = coin.x + coin.radius;
      const coinTop = coin.y - coin.radius;
      const coinBottom = coin.y + coin.radius;

      const overlaps =
        playerRight > coinLeft &&
        playerLeft < coinRight &&
        playerBottom > coinTop &&
        playerTop < coinBottom;

      if (overlaps) {
        coin.collected = true;
        coin.glow.destroy();
        coin.sprite.destroy();
        coin.shine.destroy();
        this.collectedCoins += 1;
        playSound("coin");
        this.coinText.setText(
          `Coins: ${this.collectedCoins} / ${this.currentLevel.requiredCoins}`,
        );

        if (this.collectedCoins === this.currentLevel.requiredCoins) {
          this.unlockExitDoor();
        }
      }
    }
  }

  private checkCheckpoint() {
    if (!this.checkpoint || this.checkpoint.active) {
      return;
    }

    const halfWidth = this.player.width / 2;
    const halfHeight = this.player.height / 2;

    const playerLeft = this.player.x - halfWidth;
    const playerRight = this.player.x + halfWidth;
    const playerTop = this.player.y - halfHeight;
    const playerBottom = this.player.y + halfHeight;

    const checkpointLeft = this.checkpoint.x - this.checkpoint.width / 2;
    const checkpointRight = this.checkpoint.x + this.checkpoint.width / 2;
    const checkpointTop = this.checkpoint.y - this.checkpoint.height / 2;
    const checkpointBottom = this.checkpoint.y + this.checkpoint.height / 2;

    const overlaps =
      playerRight > checkpointLeft &&
      playerLeft < checkpointRight &&
      playerBottom > checkpointTop &&
      playerTop < checkpointBottom;

    if (overlaps) {
      this.activateCheckpoint();
    }
  }

  private activateCheckpoint() {
    if (!this.checkpoint || this.checkpoint.active || !this.currentLevel.checkpoint) {
      return;
    }

    this.checkpoint.active = true;
    this.respawnPoint = { ...this.currentLevel.checkpoint };
    this.checkpoint.flag.setFillStyle(0x22c55e, 1);
    this.checkpoint.flag.setStrokeStyle(2, 0xdcfce7);
    this.checkpoint.marker
      .setText("Saved")
      .setColor("#166534")
      .setBackgroundColor("#dcfce7");

    this.tweens.add({
      targets: [this.checkpoint.flag, this.checkpoint.marker],
      alpha: { from: 0.45, to: 1 },
      duration: 140,
      yoyo: true,
      repeat: 2,
    });

    this.statusText.setText("Checkpoint saved! Hazards now send you back here.");
    playSound("checkpoint");
  }

  private checkEnemies() {
    const halfWidth = this.player.width / 2;
    const halfHeight = this.player.height / 2;

    const playerLeft = this.player.x - halfWidth;
    const playerRight = this.player.x + halfWidth;
    const playerTop = this.player.y - halfHeight;
    const playerBottom = this.player.y + halfHeight;

    for (const enemy of this.enemies) {
      const enemyLeft = enemy.x - enemy.width / 2;
      const enemyRight = enemy.x + enemy.width / 2;
      const enemyTop = enemy.y - enemy.height / 2;
      const enemyBottom = enemy.y + enemy.height / 2;

      const overlaps =
        playerRight > enemyLeft &&
        playerLeft < enemyRight &&
        playerBottom > enemyTop &&
        playerTop < enemyBottom;

      if (overlaps) {
        this.respawnPlayer("enemy");
        return;
      }
    }
  }

  private unlockExitDoor() {
    this.exitDoor.unlocked = true;
    this.exitDoor.sprite.setFillStyle(0x22c55e, 1);
    this.statusText.setText("Exit unlocked! Go to the green door.");
    playSound("unlock");
  }

  private checkHazards() {
    const halfWidth = this.player.width / 2;
    const halfHeight = this.player.height / 2;

    const playerLeft = this.player.x - halfWidth;
    const playerRight = this.player.x + halfWidth;
    const playerTop = this.player.y - halfHeight;
    const playerBottom = this.player.y + halfHeight;

    for (const hazard of this.hazards) {
      const hazardLeft = hazard.x - hazard.width / 2;
      const hazardRight = hazard.x + hazard.width / 2;
      const hazardTop = hazard.y - hazard.height / 2;
      const hazardBottom = hazard.y + hazard.height / 2;

      const overlaps =
        playerRight > hazardLeft &&
        playerLeft < hazardRight &&
        playerBottom > hazardTop &&
        playerTop < hazardBottom;

      if (overlaps) {
        this.respawnPlayer("hazard");
        return;
      }
    }
  }

  private respawnPlayer(reason: "enemy" | "hazard") {
    this.player.x = this.respawnPoint.x;
    this.player.y = this.respawnPoint.y;
    this.playerVelocityY = 0;
    this.isOnGround = true;
    this.jumpBufferTimer = 0;
    this.coyoteTimer = 0;
    this.standingPlatform = null;
    this.player.setFillStyle(GAME_COLORS.player, 1);
    playSound("hit");

    this.statusText.setText(this.getRespawnMessage(reason));
  }

  private getRespawnMessage(reason: "enemy" | "hazard") {
    const hitText =
      reason === "enemy"
        ? "A walker got you."
        : "Ouch!";

    if (this.checkpoint?.active && this.exitDoor.unlocked) {
      return `${hitText} Back to checkpoint. The exit is still unlocked.`;
    }

    if (this.checkpoint?.active) {
      return reason === "enemy"
        ? "A walker got you. Back to checkpoint."
        : "Ouch! Back to checkpoint. Keep going.";
    }

    if (this.exitDoor.unlocked) {
      return `${hitText} Back to start. The exit is still unlocked.`;
    }

    return reason === "enemy"
      ? "A walker got you. Avoid the purple enemy."
      : "Ouch! Back to start. Avoid the red hazard.";
  }

  private checkExitDoor() {
    if (!this.exitDoor.unlocked) {
      return;
    }

    const halfWidth = this.player.width / 2;
    const halfHeight = this.player.height / 2;

    const playerLeft = this.player.x - halfWidth;
    const playerRight = this.player.x + halfWidth;
    const playerTop = this.player.y - halfHeight;
    const playerBottom = this.player.y + halfHeight;

    const doorLeft = this.exitDoor.x - this.exitDoor.width / 2;
    const doorRight = this.exitDoor.x + this.exitDoor.width / 2;
    const doorTop = this.exitDoor.y - this.exitDoor.height / 2;
    const doorBottom = this.exitDoor.y + this.exitDoor.height / 2;

    const overlaps =
      playerRight > doorLeft &&
      playerLeft < doorRight &&
      playerBottom > doorTop &&
      playerTop < doorBottom;

    if (overlaps) {
      this.completeLevel();
    }
  }

  private completeLevel() {
    this.levelComplete = true;
    this.player.setFillStyle(GAME_COLORS.playerWin, 1);
    playSound("complete");
    unlockLevelCount(
      Math.min(this.levelIndex + 2, LEVELS.length),
      LEVELS.length,
    );

    const nextLevel = LEVELS[this.levelIndex + 1];

    if (nextLevel) {
      this.statusText.setText(`Level complete! Press N for ${nextLevel.name}.`);

      this.add
        .text(512, 280, "Level Complete!", {
          fontFamily: "Arial",
          fontSize: 40,
          color: "#166534",
          backgroundColor: "#dcfce7",
          padding: { x: 16, y: 10 },
        })
        .setOrigin(0.5);

      this.add
        .text(512, 340, `Press N for ${nextLevel.name}`, {
          fontFamily: "Arial",
          fontSize: 24,
          color: "#1f2937",
          backgroundColor: "#fef3c7",
          padding: { x: 12, y: 8 },
        })
        .setOrigin(0.5);
    } else {
      this.statusText.setText("You finished all levels! Opening your victory screen...");

      this.add
        .text(512, 280, "You Beat All Levels!", {
          fontFamily: "Arial",
          fontSize: 40,
          color: "#166534",
          backgroundColor: "#dcfce7",
          padding: { x: 16, y: 10 },
        })
        .setOrigin(0.5);

      this.add
        .text(512, 340, "Great job. Loading the ending screen...", {
          fontFamily: "Arial",
          fontSize: 24,
          color: "#1f2937",
          backgroundColor: "#fef3c7",
          padding: { x: 12, y: 8 },
        })
        .setOrigin(0.5);

      this.time.delayedCall(1000, () => {
        this.scene.start("GameOver", {
          totalLevels: LEVELS.length,
          finalLevelName: this.currentLevel.name,
        });
      });
    }
  }
}
