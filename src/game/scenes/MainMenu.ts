import { Scene } from "phaser";
import { LEVELS } from "../levels";
import { readUnlockedLevelCount } from "../progress";
import { isMuted, playSound, toggleMute, unlockAudio } from "../sfx";
import { addBackdrop, addPanel, GAME_COLORS } from "../visuals";

export class MainMenu extends Scene {
  private readonly totalLevels = LEVELS.length;
  private muteKey?: Phaser.Input.Keyboard.Key;
  private soundText?: Phaser.GameObjects.Text;

  constructor() {
    super("MainMenu");
  }

  create() {
    this.cameras.main.setBackgroundColor("#60a5fa");
    addBackdrop(this);
    addPanel(this, 512, 384, 920, 650, 0xf8fafc, 0.78);
    this.muteKey = this.input.keyboard?.addKey("K");
    const unlockedLevelCount = readUnlockedLevelCount(this.totalLevels);
    const quickStartLevelIndex = Math.max(0, unlockedLevelCount - 1);

    this.add.rectangle(512, 158, 240, 16, GAME_COLORS.accent, 0.12);

    this.add
      .text(512, 170, "Coin Climber", {
        fontFamily: "Arial",
        fontSize: 58,
        color: "#0f172a",
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    this.add
      .text(512, 240, "A relaxing coin platformer", {
        fontFamily: "Arial",
        fontSize: 26,
        color: "#0f766e",
      })
      .setOrigin(0.5);

    this.add
      .text(512, 310, "Collect coins, avoid hazards, unlock the exit.", {
        fontFamily: "Arial",
        fontSize: 24,
        color: "#1e293b",
      })
      .setOrigin(0.5);

    this.add
      .text(512, 350, "Arrow keys to move. Space or Up to jump.", {
        fontFamily: "Arial",
        fontSize: 22,
        color: "#334155",
      })
      .setOrigin(0.5);

    this.add
      .text(512, 405, "Choose a level", {
        fontFamily: "Arial",
        fontSize: 24,
        color: "#0f766e",
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    this.add
      .text(512, 620, "Your progress saves automatically.", {
        fontFamily: "Arial",
        fontSize: 20,
        color: "#475569",
      })
      .setOrigin(0.5);

    this.add
      .text(
        512,
        648,
        `Unlocked levels: ${unlockedLevelCount} / ${this.totalLevels}`,
        {
          fontFamily: "Arial",
          fontSize: 20,
          color: "#475569",
        },
      )
      .setOrigin(0.5);

    this.add
      .text(512, 678, "Press Space or Enter to continue from your latest level.", {
        fontFamily: "Arial",
        fontSize: 18,
        color: "#64748b",
      })
      .setOrigin(0.5);

    this.soundText = this.add
      .text(
        512,
        706,
        `Press K to ${isMuted() ? "unmute" : "mute"} sounds.`,
        {
          fontFamily: "Arial",
          fontSize: 18,
          color: "#64748b",
        },
      )
      .setOrigin(0.5);

    const buttonSpacing = 210;
    const centerOffset = ((this.totalLevels - 1) * buttonSpacing) / 2;

    LEVELS.forEach((level, index) => {
      const x = 512 - centerOffset + index * buttonSpacing;
      const unlocked = index < unlockedLevelCount;

      this.createLevelButton(
        x,
        500,
        unlocked ? level.name : `${level.name} Locked`,
        index,
        unlocked,
      );
    });

    this.input.keyboard!.once("keydown-SPACE", () => {
      void unlockAudio();
      playSound("menu");
      this.startGame(quickStartLevelIndex);
    });

    this.input.keyboard!.once("keydown-ENTER", () => {
      void unlockAudio();
      playSound("menu");
      this.startGame(quickStartLevelIndex);
    });

    this.input.keyboard!.on("keydown-K", () => {
      const muted = toggleMute();

      if (!muted) {
        void unlockAudio();
        playSound("menu");
      }

      this.soundText?.setText(`Press K to ${muted ? "unmute" : "mute"} sounds.`);
    });
  }

  private createLevelButton(
    x: number,
    y: number,
    label: string,
    levelIndex: number,
    unlocked: boolean,
  ) {
    const buttonWidth = 190;
    const buttonHeight = 88;
    const buttonColor = unlocked ? 0x0f766e : 0x94a3b8;
    const hoverColor = unlocked ? 0x115e59 : 0x94a3b8;
    const shadow = this.add.rectangle(
      x,
      y + 8,
      buttonWidth,
      buttonHeight,
      0x0f172a,
      0.14,
    );
    const button = this.add.rectangle(x, y, buttonWidth, buttonHeight, buttonColor);

    button.setStrokeStyle(4, 0xffffff);

    const text = this.add
      .text(x, y, label, {
        fontFamily: "Arial",
        fontSize: label.length > 10 ? 21 : 28,
        color: "#ffffff",
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    if (!unlocked) {
      return;
    }

    button.setInteractive({ useHandCursor: true });
    button.on("pointerover", () => {
      button.setFillStyle(hoverColor, 1);
      button.setScale(1.03);
      text.setScale(1.03);
      shadow.setScale(1.03);
    });
    button.on("pointerout", () => {
      button.setFillStyle(buttonColor, 1);
      button.setScale(1);
      text.setScale(1);
      shadow.setScale(1);
    });
    button.on("pointerdown", async () => {
      await unlockAudio();
      playSound("menu");
      this.startGame(levelIndex);
    });
  }

  private startGame(levelIndex: number) {
    this.scene.start("Game", { levelIndex });
  }
}
