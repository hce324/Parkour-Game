import Phaser from "phaser";

const desertBgUrl = new URL("../assets/desert-bg.png", import.meta.url).href;
const desertDunesFarUrl = new URL("../assets/desert-dunes-far.png", import.meta.url).href;
const desertDunesNearUrl = new URL("../assets/desert-dunes-near.png", import.meta.url).href;
const desertPlatformUrl = new URL("../assets/desert-platform.png", import.meta.url).href;
const desertSpikeUrl = new URL("../assets/desert-spike.png", import.meta.url).href;
const desertGateUrl = new URL("../assets/desert-gate.png", import.meta.url).href;
const desertEnergyUrl = new URL("../assets/desert-energy.png", import.meta.url).href;
const runnerRunUrl = new URL("../assets/doubao-runner-run.png", import.meta.url).href;
const runnerJumpUrl = new URL("../assets/doubao-runner-jump.png", import.meta.url).href;
const runnerSlideUrl = new URL("../assets/doubao-runner-slide.png", import.meta.url).href;

export class BootScene extends Phaser.Scene {
  constructor() {
    super("BootScene");
  }

  preload() {
    this.load.image("neon-rooftop-bg", desertBgUrl);
    this.load.image("city-far", desertDunesFarUrl);
    this.load.image("city-near", desertDunesNearUrl);
    this.load.image("platform", desertPlatformUrl);
    this.load.image("spike", desertSpikeUrl);
    this.load.image("gate", desertGateUrl);
    this.load.image("energy", desertEnergyUrl);
    this.load.spritesheet("runner-run", runnerRunUrl, { frameWidth: 128, frameHeight: 160 });
    this.load.image("runner-jump", runnerJumpUrl);
    this.load.image("runner-slide", runnerSlideUrl);
  }

  create() {
    document.body.dataset.scene = "BootScene";
    this.createNeonTextures();
    this.scene.start("MenuScene");
  }

  private createNeonTextures() {
    this.createRunnerAnimations();
  }

  private createRunnerAnimations() {
    if (!this.anims.exists("runner-run")) {
      this.anims.create({
        key: "runner-run",
        frames: this.anims.generateFrameNumbers("runner-run", { start: 0, end: 5 }),
        frameRate: 14,
        repeat: -1
      });
    }
  }
}
