import Phaser from "phaser";

type GameOverData = {
  score?: number;
  best?: number;
};

export class GameOverScene extends Phaser.Scene {
  private score = 0;
  private best = 0;

  constructor() {
    super("GameOverScene");
  }

  create(data: GameOverData) {
    document.body.dataset.scene = "GameOverScene";
    this.score = data.score ?? 0;
    this.best = data.best ?? this.score;
    this.cameras.main.setBackgroundColor("#f3bf67");
    this.add.image(this.scale.width / 2, this.scale.height / 2, "neon-rooftop-bg").setDisplaySize(
      this.scale.width,
      this.scale.height
    );
    this.add.rectangle(0, 0, this.scale.width, this.scale.height, 0x4b260f, 0.42).setOrigin(0);
    this.add.tileSprite(0, this.scale.height, this.scale.width, 360, "city-far").setOrigin(0, 1);
    this.add.tileSprite(0, this.scale.height + 8, this.scale.width, 360, "city-near").setOrigin(0, 1);

    this.add
      .text(this.scale.width / 2, this.scale.height * 0.32, "RUN ENDED", {
        align: "center",
        fontFamily: "RajdhaniLocal, Segoe UI, sans-serif",
        fontSize: `${Math.min(70, Math.max(44, this.scale.width * 0.07))}px`,
        fontStyle: "700",
        color: "#f6c453",
        stroke: "#4b260f",
        strokeThickness: 8
      })
      .setOrigin(0.5);

    this.add
      .text(this.scale.width / 2, this.scale.height * 0.5, `SCORE ${this.score}\nBEST ${this.best}`, {
        align: "center",
        fontFamily: "RajdhaniLocal, Segoe UI, sans-serif",
        fontSize: `${Math.min(34, Math.max(24, this.scale.width * 0.032))}px`,
        color: "#fff7d6"
      })
      .setOrigin(0.5);

    this.add
      .text(this.scale.width / 2, this.scale.height * 0.68, "R / TAP TO RERUN", {
        align: "center",
        fontFamily: "RajdhaniLocal, Segoe UI, sans-serif",
        fontSize: `${Math.min(28, Math.max(20, this.scale.width * 0.026))}px`,
        fontStyle: "700",
        color: "#7ee0dc"
      })
      .setOrigin(0.5);

    this.input.keyboard?.once("keydown-R", () => this.scene.start("GameScene"));
    this.input.once("pointerdown", () => this.scene.start("GameScene"));
  }
}
