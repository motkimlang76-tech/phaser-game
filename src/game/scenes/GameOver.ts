import { Scene } from "phaser";
import { addBackdrop, addPanel, GAME_COLORS } from "../visuals";

type VictoryData = {
  finalLevelName?: string;
  totalLevels?: number;
};

export class GameOver extends Scene {
  constructor() {
    super("GameOver");
  }

  create(data: VictoryData = {}) {
    const totalLevels = data.totalLevels ?? 4;
    const finalLevelName = data.finalLevelName ?? `Level ${totalLevels}`;

    this.cameras.main.setBackgroundColor("#60a5fa");
    addBackdrop(this);
    addPanel(this, 512, 384, 820, 520, 0xf8fafc, 0.9);
    this.add
      .rectangle(512, 200, 420, 76, GAME_COLORS.accent)
      .setStrokeStyle(4, 0xdcfce7);
    this.add.circle(342, 200, 18, 0xfacc15).setStrokeStyle(4, 0xfef3c7);
    this.add.circle(682, 200, 18, 0xfacc15).setStrokeStyle(4, 0xfef3c7);

    this.add
      .text(512, 200, "You Finished Coin Climber!", {
        fontFamily: "Arial",
        fontSize: 36,
        color: "#ffffff",
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    this.add
      .text(512, 282, "Relaxed run complete. Nice work.", {
        fontFamily: "Arial",
        fontSize: 28,
        color: "#134e4a",
      })
      .setOrigin(0.5);

    this.add
      .text(512, 340, `Final stage cleared: ${finalLevelName}`, {
        fontFamily: "Arial",
        fontSize: 24,
        color: "#1f2937",
      })
      .setOrigin(0.5);

    this.add
      .text(512, 382, `Levels completed: ${totalLevels}`, {
        fontFamily: "Arial",
        fontSize: 24,
        color: "#1f2937",
      })
      .setOrigin(0.5);

    this.add
      .text(512, 432, "You can replay from the start or jump back to the menu.", {
        fontFamily: "Arial",
        fontSize: 22,
        color: "#334155",
      })
      .setOrigin(0.5);

    this.createButton(380, 540, 240, 84, 0x22c55e, "Play Again", () => {
      this.scene.start("Game", { levelIndex: 0 });
    });

    this.createButton(644, 540, 240, 84, 0x334155, "Main Menu", () => {
      this.scene.start("MainMenu");
    });

    this.add
      .text(512, 640, "Press Enter or Space to replay. Press M for menu.", {
        fontFamily: "Arial",
        fontSize: 20,
        color: "#475569",
      })
      .setOrigin(0.5);

    this.input.keyboard!.once("keydown-ENTER", () => {
      this.scene.start("Game", { levelIndex: 0 });
    });

    this.input.keyboard!.once("keydown-SPACE", () => {
      this.scene.start("Game", { levelIndex: 0 });
    });

    this.input.keyboard!.once("keydown-M", () => {
      this.scene.start("MainMenu");
    });
  }

  private createButton(
    x: number,
    y: number,
    width: number,
    height: number,
    color: number,
    label: string,
    onClick: () => void,
  ) {
    const shadow = this.add.rectangle(x, y + 8, width, height, 0x0f172a, 0.16);
    const button = this.add.rectangle(x, y, width, height, color);
    button.setStrokeStyle(4, 0xffffff);
    button.setInteractive({ useHandCursor: true });

    const text = this.add
      .text(x, y, label, {
        fontFamily: "Arial",
        fontSize: 28,
        color: "#ffffff",
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    button.on("pointerover", () => {
      button.setScale(1.03);
      text.setScale(1.03);
      shadow.setScale(1.03);
    });

    button.on("pointerout", () => {
      button.setScale(1);
      text.setScale(1);
      shadow.setScale(1);
    });

    button.on("pointerdown", onClick);
  }
}
