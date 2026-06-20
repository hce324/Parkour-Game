import Phaser from "phaser";

export class MenuScene extends Phaser.Scene {
  private artBackground?: Phaser.GameObjects.Image;
  private artShade?: Phaser.GameObjects.Rectangle;
  private farCity?: Phaser.GameObjects.TileSprite;
  private nearCity?: Phaser.GameObjects.TileSprite;
  private title?: Phaser.GameObjects.Text;
  private subtitle?: Phaser.GameObjects.Text;
  private prompt?: Phaser.GameObjects.Text;
  private pulse?: Phaser.GameObjects.Arc;

  constructor() {
    super("MenuScene");
  }

  create() {
    document.body.dataset.scene = "MenuScene";
    this.cameras.main.setBackgroundColor("#f3bf67");
    this.artBackground = this.add.image(0, 0, "neon-rooftop-bg").setOrigin(0.5).setAlpha(0.9);
    this.artShade = this.add.rectangle(0, 0, 10, 10, 0x7a3f16, 0.16).setOrigin(0);
    this.addGrid();
    this.farCity = this.add.tileSprite(0, 0, this.scale.width, 360, "city-far").setOrigin(0, 1);
    this.nearCity = this.add.tileSprite(0, 0, this.scale.width, 360, "city-near").setOrigin(0, 1);

    this.pulse = this.add.circle(0, 0, 134, 0xf6c453, 0.1);
    this.title = this.add
      .text(0, 0, "DESERT\nRUINS\nRUNNER", {
        align: "center",
        fontFamily: "RajdhaniLocal, Segoe UI, sans-serif",
        fontSize: "74px",
        fontStyle: "700",
        color: "#f5fbff",
        stroke: "#4b260f",
        strokeThickness: 9
      })
      .setOrigin(0.5);
    this.subtitle = this.add
      .text(0, 0, "jump dunes  slide past ruins  chase the sun crystal", {
        align: "center",
        fontFamily: "RajdhaniLocal, Segoe UI, sans-serif",
        fontSize: "21px",
        color: "#fff1b8"
      })
      .setOrigin(0.5);
    this.prompt = this.add
      .text(0, 0, "SPACE / TAP TO START", {
        align: "center",
        fontFamily: "RajdhaniLocal, Segoe UI, sans-serif",
        fontSize: "28px",
        fontStyle: "700",
        color: "#f6c453"
      })
      .setOrigin(0.5);

    this.addPlatformStrip();
    this.layout();

    this.tweens.add({
      targets: this.prompt,
      alpha: 0.32,
      duration: 760,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut"
    });
    this.tweens.add({
      targets: this.pulse,
      scale: 1.26,
      alpha: 0.02,
      duration: 1400,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut"
    });

    this.input.keyboard?.once("keydown-SPACE", () => this.scene.start("GameScene"));
    this.input.once("pointerdown", () => this.scene.start("GameScene"));
    this.scale.on("resize", this.layout, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.scale.off("resize", this.layout, this));
  }

  update(_time: number, delta: number) {
    if (this.farCity) {
      this.farCity.tilePositionX += delta * 0.01;
    }
    if (this.nearCity) {
      this.nearCity.tilePositionX += delta * 0.04;
    }
  }

  private layout() {
    const { width, height } = this.scale;
    this.artBackground?.setPosition(width / 2, height / 2).setDisplaySize(width, height);
    this.artShade?.setSize(width, height);
    this.farCity?.setPosition(0, height).setSize(width, 360);
    this.nearCity?.setPosition(0, height + 8).setSize(width, 360);
    this.title?.setPosition(width / 2, height * 0.34).setFontSize(Math.min(74, Math.max(46, width * 0.072)));
    this.subtitle?.setPosition(width / 2, height * 0.6).setFontSize(Math.min(21, Math.max(15, width * 0.018)));
    this.prompt?.setPosition(width / 2, height * 0.72).setFontSize(Math.min(28, Math.max(19, width * 0.026)));
    this.pulse?.setPosition(width / 2, height * 0.34);
  }

  private addGrid() {
    const graphics = this.add.graphics();
    graphics.lineStyle(1, 0xffe4a3, 0.1);
    for (let x = 0; x <= 1280; x += 64) {
      graphics.lineBetween(x, 0, x + 220, 720);
    }
    for (let y = 80; y <= 720; y += 80) {
      graphics.lineBetween(0, y, 1280, y - 120);
    }
    graphics.setScrollFactor(0);
  }

  private addPlatformStrip() {
    for (let x = 0; x < 1500; x += 88) {
      this.add.image(x, this.scale.height - 66, "platform").setOrigin(0, 0.5).setDisplaySize(92, 36);
    }
  }
}
