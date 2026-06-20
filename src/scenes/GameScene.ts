import Phaser from "phaser";

const BEST_SCORE_KEY = "neon-rooftop-runner-best";

type PlatformRecord = {
  sprite: Phaser.Physics.Arcade.Image;
  left: number;
  width: number;
  y: number;
};

export class GameScene extends Phaser.Scene {
  private artBackground?: Phaser.GameObjects.Image;
  private artShade?: Phaser.GameObjects.Rectangle;
  private farCity?: Phaser.GameObjects.TileSprite;
  private nearCity?: Phaser.GameObjects.TileSprite;
  private sky?: Phaser.GameObjects.Graphics;
  private platforms!: Phaser.Physics.Arcade.StaticGroup;
  private obstacles!: Phaser.Physics.Arcade.StaticGroup;
  private collectibles!: Phaser.Physics.Arcade.Group;
  private player!: Phaser.Physics.Arcade.Sprite;
  private platformRecords: PlatformRecord[] = [];
  private jumpKeys: Phaser.Input.Keyboard.Key[] = [];
  private slideKeys: Phaser.Input.Keyboard.Key[] = [];
  private pauseKey?: Phaser.Input.Keyboard.Key;
  private restartKey?: Phaser.Input.Keyboard.Key;
  private scoreText?: Phaser.GameObjects.Text;
  private bestText?: Phaser.GameObjects.Text;
  private statusText?: Phaser.GameObjects.Text;
  private pauseOverlay?: Phaser.GameObjects.Container;
  private jumpButton?: Phaser.GameObjects.Container;
  private slideButton?: Phaser.GameObjects.Container;
  private pauseButton?: Phaser.GameObjects.Container;
  private groundY = 620;
  private lastPlatformY = 620;
  private nextPlatformX = 0;
  private jumpsLeft = 2;
  private isSliding = false;
  private slideUntil = 0;
  private isPaused = false;
  private gameOver = false;
  private score = 0;
  private energyScore = 0;
  private bestScore = 0;
  private runSpeed = 380;

  constructor() {
    super("GameScene");
  }

  create() {
    document.body.dataset.scene = "GameScene";
    this.resetState();
    this.cameras.main.setBackgroundColor("#f3bf67");
    this.createBackground();
    this.createWorld();
    this.createPlayer();
    this.createInput();
    this.createHud();
    this.spawnInitialWorld();

    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.collider(this.player, this.obstacles, () => this.endRun());
    this.physics.add.overlap(this.player, this.collectibles, (_player, item) => {
      this.collectEnergy(item as Phaser.Physics.Arcade.Image);
    });

    this.scale.on("resize", this.layoutScreen, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off("resize", this.layoutScreen, this);
    });
  }

  update(time: number, delta: number) {
    if (this.gameOver) {
      return;
    }

    if (this.restartKey && Phaser.Input.Keyboard.JustDown(this.restartKey)) {
      this.scene.restart();
      return;
    }

    if (this.pauseKey && Phaser.Input.Keyboard.JustDown(this.pauseKey)) {
      this.togglePause();
    }

    if (this.isPaused) {
      return;
    }

    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const grounded = this.isGrounded();
    const distance = Math.max(0, this.player.x - 160);
    this.runSpeed = 380 + Math.min(330, distance * 0.032);
    body.setVelocityX(this.runSpeed);

    if (grounded && body.velocity.y >= 0) {
      this.jumpsLeft = 2;
    }

    if (this.consumeJumpInput()) {
      this.jump();
    }

    if (this.consumeSlideInput()) {
      this.startSlide(time);
    }

    if (this.isSliding && time >= this.slideUntil) {
      this.endSlide();
    }

    this.updatePlayerAnimation(grounded);

    this.generateAhead();
    this.cleanupBehind();
    this.updateCameraAndBackground(delta);
    this.updateScore(distance);

    if (this.player.y > this.scale.height + 520) {
      this.endRun();
    }
  }

  private resetState() {
    this.platformRecords = [];
    this.jumpKeys = [];
    this.slideKeys = [];
    this.groundY = Math.max(420, this.scale.height - 86);
    this.lastPlatformY = this.groundY;
    this.nextPlatformX = 0;
    this.jumpsLeft = 2;
    this.isSliding = false;
    this.slideUntil = 0;
    this.isPaused = false;
    this.gameOver = false;
    this.score = 0;
    this.energyScore = 0;
    this.runSpeed = 380;
    this.bestScore = this.readBestScore();
  }

  private createBackground() {
    this.sky = this.add.graphics().setScrollFactor(0);
    this.artBackground = this.add.image(0, 0, "neon-rooftop-bg").setOrigin(0.5).setAlpha(0.88).setScrollFactor(0);
    this.artShade = this.add.rectangle(0, 0, 10, 10, 0x7a3f16, 0.08).setOrigin(0).setScrollFactor(0);
    this.farCity = this.add.tileSprite(0, this.scale.height, this.scale.width, 360, "city-far").setOrigin(0, 1);
    this.nearCity = this.add.tileSprite(0, this.scale.height + 8, this.scale.width, 360, "city-near").setOrigin(0, 1);
    this.farCity.setScrollFactor(0);
    this.nearCity.setScrollFactor(0);
    this.layoutScreen();
  }

  private createWorld() {
    this.platforms = this.physics.add.staticGroup();
    this.obstacles = this.physics.add.staticGroup();
    this.collectibles = this.physics.add.group({ allowGravity: false, immovable: true });
  }

  private createPlayer() {
    this.player = this.physics.add.sprite(160, this.groundY - 72, "runner-run", 0);
    this.player.setDepth(10);
    this.player.setDragX(0);
    this.player.setMaxVelocity(780, 1400);
    this.player.setCollideWorldBounds(false);
    this.setStandingBody();
    this.player.play("runner-run");
  }

  private createInput() {
    const keyboard = this.input.keyboard;
    if (!keyboard) {
      return;
    }

    this.jumpKeys = [
      keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP)
    ];
    this.slideKeys = [
      keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT),
      keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN)
    ];
    this.pauseKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.P);
    this.restartKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R);
  }

  private createHud() {
    const textStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: "RajdhaniLocal, Segoe UI, sans-serif",
      fontSize: "24px",
      fontStyle: "700",
      color: "#f5fbff",
      stroke: "#05070a",
      strokeThickness: 5
    };

    this.scoreText = this.add.text(24, 20, "SCORE 0", textStyle).setScrollFactor(0).setDepth(30);
    this.bestText = this.add.text(0, 20, `BEST ${this.bestScore}`, textStyle).setOrigin(1, 0).setScrollFactor(0).setDepth(30);
    this.statusText = this.add
      .text(24, 54, "SPACE jump  SHIFT slide  P pause", {
        ...textStyle,
        fontSize: "17px",
        color: "#fff27a"
      })
      .setScrollFactor(0)
      .setDepth(30);

    this.pauseOverlay = this.add.container(0, 0).setDepth(50).setScrollFactor(0).setVisible(false);
    const dim = this.add.rectangle(0, 0, 10, 10, 0x05070a, 0.72).setOrigin(0);
    const pauseTitle = this.add
      .text(0, 0, "PAUSED", {
        fontFamily: "RajdhaniLocal, Segoe UI, sans-serif",
        fontSize: "58px",
        fontStyle: "700",
        color: "#10fff4",
        stroke: "#05070a",
        strokeThickness: 7
      })
      .setOrigin(0.5);
    const pauseHint = this.add
      .text(0, 0, "P / TAP PAUSE TO RESUME", {
        fontFamily: "RajdhaniLocal, Segoe UI, sans-serif",
        fontSize: "22px",
        fontStyle: "700",
        color: "#fff27a"
      })
      .setOrigin(0.5);
    this.pauseOverlay.add([dim, pauseTitle, pauseHint]);
    dim.setData("role", "dim");
    pauseTitle.setData("role", "title");
    pauseHint.setData("role", "hint");

    this.jumpButton = this.createTouchButton("^", () => this.jump());
    this.slideButton = this.createTouchButton("v", () => this.startSlide(this.time.now));
    this.pauseButton = this.createTouchButton("P", () => this.togglePause());
    this.layoutScreen();
  }

  private spawnInitialWorld() {
    this.createPlatform(-260, 1180, this.groundY);
    this.spawnSpike(720, this.groundY);
    this.nextPlatformX = 920;
    this.lastPlatformY = this.groundY;

    while (this.nextPlatformX < 3300) {
      this.spawnNextPlatform();
    }
  }

  private generateAhead() {
    const cameraRight = this.cameras.main.scrollX + this.scale.width;
    while (this.nextPlatformX < cameraRight + 1800) {
      this.spawnNextPlatform();
    }
  }

  private spawnNextPlatform() {
    const distance = Math.max(0, this.player?.x ?? 0);
    const difficulty = Phaser.Math.Clamp(distance / 11000, 0, 1);
    const minGap = 130 + Math.floor(difficulty * 60);
    const maxGap = 230 + Math.floor(difficulty * 125);
    const gap = Phaser.Math.Between(minGap, Math.min(maxGap, 360));
    const minWidth = Math.max(320, 520 - Math.floor(difficulty * 130));
    const maxWidth = Math.max(minWidth + 80, 760 - Math.floor(difficulty * 120));
    const width = Phaser.Math.Between(minWidth, maxWidth);
    const yShift = Phaser.Math.Between(-72, 72);
    const yMin = Math.max(320, this.scale.height * 0.48);
    const yMax = this.groundY + 36;
    const y = Phaser.Math.Clamp(this.lastPlatformY + yShift, yMin, yMax);
    const left = this.nextPlatformX + gap;

    this.createPlatform(left, width, y);
    this.spawnPlatformExtras(left, width, y, difficulty);

    this.lastPlatformY = y;
    this.nextPlatformX = left + width;
  }

  private createPlatform(left: number, width: number, y: number) {
    const platform = this.platforms.create(left + width / 2, y, "platform") as Phaser.Physics.Arcade.Image;
    platform.setOrigin(0.5);
    platform.setDisplaySize(width, 42);
    platform.setDepth(6);
    platform.refreshBody();
    this.platformRecords.push({ sprite: platform, left, width, y });
  }

  private spawnPlatformExtras(left: number, width: number, y: number, difficulty: number) {
    if (width > 410) {
      const orbCount = Phaser.Math.Between(1, 3);
      for (let i = 0; i < orbCount; i += 1) {
        const x = left + 120 + i * 58 + Phaser.Math.Between(0, 24);
        if (x < left + width - 80) {
          this.spawnEnergy(x, y - Phaser.Math.Between(112, 150));
        }
      }
    }

    const canSpawnObstacle = left > 650 && width > 340;
    const obstacleChance = 0.52 + difficulty * 0.28;
    if (canSpawnObstacle && Math.random() < obstacleChance) {
      const x = left + Phaser.Math.Between(130, Math.max(150, width - 120));
      if (Math.random() < 0.75) {
        this.spawnSpike(x, y);
      } else {
        this.spawnGate(x, y);
      }
    }
  }

  private spawnSpike(x: number, platformY: number) {
    const cactusHeight = 118;
    const platformTop = platformY - 21;
    const spike = this.obstacles.create(x, platformTop - cactusHeight / 2 + 4, "spike") as Phaser.Physics.Arcade.Image;
    spike.setDisplaySize(80, cactusHeight);
    spike.setDepth(9);
    spike.refreshBody();
  }

  private spawnGate(x: number, platformY: number) {
    const gate = this.obstacles.create(x, platformY - 92, "gate") as Phaser.Physics.Arcade.Image;
    gate.setDisplaySize(132, 88);
    gate.setDepth(9);
    gate.refreshBody();
  }

  private spawnEnergy(x: number, y: number) {
    const energy = this.collectibles.create(x, y, "energy") as Phaser.Physics.Arcade.Image;
    energy.setDepth(8);
    energy.setCircle(20, 8, 8);
    energy.setData("collected", false);
    this.tweens.add({
      targets: energy,
      y: y - 12,
      duration: 650,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut"
    });
  }

  private collectEnergy(item: Phaser.Physics.Arcade.Image) {
    if (item.getData("collected")) {
      return;
    }
    item.setData("collected", true);
    this.energyScore += 25;
    this.tweens.killTweensOf(item);
    this.tweens.add({
      targets: item,
      alpha: 0,
      scale: 1.8,
      duration: 180,
      ease: "Sine.easeOut",
      onComplete: () => item.destroy()
    });
  }

  private consumeJumpInput() {
    return this.jumpKeys.some((key) => Phaser.Input.Keyboard.JustDown(key));
  }

  private consumeSlideInput() {
    return this.slideKeys.some((key) => Phaser.Input.Keyboard.JustDown(key));
  }

  private jump() {
    if (this.isPaused || this.gameOver) {
      return;
    }

    const grounded = this.isGrounded();
    if (grounded) {
      this.jumpsLeft = 2;
    }

    if (this.jumpsLeft <= 0) {
      return;
    }

    if (this.isSliding) {
      this.endSlide();
    }

    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body.setVelocityY(grounded ? -870 : -790);
    this.jumpsLeft -= 1;
    this.player.anims.stop();
    this.player.setTexture("runner-jump");
    this.player.setTint(0xfef27a);
    this.time.delayedCall(90, () => this.player.clearTint());
  }

  private startSlide(time: number) {
    if (this.isPaused || this.gameOver || this.isSliding || !this.isGrounded()) {
      return;
    }

    this.isSliding = true;
    this.slideUntil = time + 470;
    this.player.anims.stop();
    this.player.setTexture("runner-slide");
    this.player.setDisplaySize(112, 56);
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body.setSize(88, 34);
    body.setOffset(12, 16);
    body.setVelocityY(120);
  }

  private endSlide() {
    if (!this.isSliding) {
      return;
    }
    this.isSliding = false;
    this.player.setTexture("runner-run", 0);
    this.setStandingBody();
    this.player.play("runner-run", true);
  }

  private setStandingBody() {
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    this.player.setDisplaySize(84, 104);
    body.setSize(42, 84);
    body.setOffset(21, 16);
  }

  private updatePlayerAnimation(grounded: boolean) {
    if (this.isSliding) {
      return;
    }

    if (grounded) {
      this.setStandingBody();
      this.player.play("runner-run", true);
      return;
    }

    this.player.anims.stop();
    if (this.player.texture.key !== "runner-jump") {
      this.player.setTexture("runner-jump");
      this.player.setDisplaySize(84, 104);
    }
  }

  private isGrounded() {
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    return body.blocked.down || body.touching.down;
  }

  private updateCameraAndBackground(delta: number) {
    const targetScrollX = Math.max(0, this.player.x - this.scale.width * 0.34);
    this.cameras.main.scrollX = Phaser.Math.Linear(this.cameras.main.scrollX, targetScrollX, 0.12);

    if (this.farCity) {
      this.farCity.tilePositionX = this.cameras.main.scrollX * 0.12 + delta * 0.004;
    }
    if (this.nearCity) {
      this.nearCity.tilePositionX = this.cameras.main.scrollX * 0.32 + delta * 0.012;
    }
  }

  private updateScore(distance: number) {
    this.score = Math.floor(distance * 0.1) + this.energyScore;
    const liveBest = Math.max(this.bestScore, this.score);
    this.scoreText?.setText(`SCORE ${this.score}`);
    this.bestText?.setText(`BEST ${liveBest}`);
    this.statusText?.setText(`SPEED ${Math.round(this.runSpeed)}  GAPS ${Math.min(99, Math.floor(distance / 120))}`);
  }

  private cleanupBehind() {
    const cutoff = this.cameras.main.scrollX - 760;
    this.platformRecords = this.platformRecords.filter((record) => {
      if (record.left + record.width < cutoff) {
        record.sprite.destroy();
        return false;
      }
      return true;
    });

    this.obstacles.children.each((child) => {
      const obstacle = child as Phaser.GameObjects.GameObject & { x: number; destroy: () => void };
      if (obstacle.x < cutoff) {
        obstacle.destroy();
      }
      return true;
    });

    this.collectibles.children.each((child) => {
      const collectible = child as Phaser.GameObjects.GameObject & { x: number; destroy: () => void };
      if (collectible.x < cutoff) {
        collectible.destroy();
      }
      return true;
    });
  }

  private togglePause() {
    if (this.gameOver) {
      return;
    }
    this.isPaused = !this.isPaused;
    this.pauseOverlay?.setVisible(this.isPaused);
    if (this.isPaused) {
      this.physics.world.pause();
      this.tweens.pauseAll();
    } else {
      this.physics.world.resume();
      this.tweens.resumeAll();
    }
  }

  private endRun() {
    if (this.gameOver) {
      return;
    }
    this.gameOver = true;
    const finalScore = Math.floor(this.score);
    const best = Math.max(this.bestScore, finalScore);
    this.writeBestScore(best);
    this.scene.start("GameOverScene", { score: finalScore, best });
  }

  private createTouchButton(label: string, onDown: () => void) {
    const ring = this.add.circle(0, 0, 42, 0xf6c453, 0.12).setStrokeStyle(2, 0xf6c453, 0.82);
    const text = this.add
      .text(0, -1, label, {
        fontFamily: "RajdhaniLocal, Segoe UI, sans-serif",
        fontSize: "28px",
        fontStyle: "700",
        color: "#f5fbff"
      })
      .setOrigin(0.5);
    const container = this.add.container(0, 0, [ring, text]).setDepth(40).setScrollFactor(0);
    ring.setInteractive({ useHandCursor: true });
    ring.on("pointerdown", () => {
      ring.setFillStyle(0x2aa8c7, 0.28);
      onDown();
    });
    ring.on("pointerup", () => ring.setFillStyle(0xf6c453, 0.12));
    ring.on("pointerout", () => ring.setFillStyle(0xf6c453, 0.12));
    return container;
  }

  private layoutScreen() {
    const { width, height } = this.scale;
    this.sky?.clear();
    this.sky?.fillGradientStyle(0x78d6d0, 0x9edfd6, 0xf3bf67, 0xd9823b, 1);
    this.sky?.fillRect(0, 0, width, height);
    this.sky?.lineStyle(1, 0xffe4a3, 0.08);
    for (let y = height * 0.44; y < height; y += 54) {
      this.sky?.lineBetween(0, y, width, y - width * 0.08);
    }

    this.artBackground?.setPosition(width / 2, height / 2).setDisplaySize(width, height);
    this.artShade?.setSize(width, height);
    this.farCity?.setPosition(0, height + 10).setSize(width, 360);
    this.nearCity?.setPosition(0, height + 38).setSize(width, 360);
    this.bestText?.setPosition(width - 24, 20);

    const showTouch = this.sys.game.device.input.touch || width < 900;
    this.jumpButton?.setVisible(showTouch).setPosition(width - 76, height - 92);
    this.slideButton?.setVisible(showTouch).setPosition(width - 176, height - 92);
    this.pauseButton?.setPosition(width - 54, 76);

    if (this.pauseOverlay) {
      const dim = this.pauseOverlay.list.find((item) => item.getData("role") === "dim") as
        | Phaser.GameObjects.Rectangle
        | undefined;
      const title = this.pauseOverlay.list.find((item) => item.getData("role") === "title") as
        | Phaser.GameObjects.Text
        | undefined;
      const hint = this.pauseOverlay.list.find((item) => item.getData("role") === "hint") as
        | Phaser.GameObjects.Text
        | undefined;
      dim?.setSize(width, height);
      title?.setPosition(width / 2, height * 0.43);
      hint?.setPosition(width / 2, height * 0.55);
    }
  }

  private readBestScore() {
    try {
      return Number.parseInt(window.localStorage.getItem(BEST_SCORE_KEY) ?? "0", 10) || 0;
    } catch {
      return 0;
    }
  }

  private writeBestScore(score: number) {
    try {
      window.localStorage.setItem(BEST_SCORE_KEY, `${score}`);
    } catch {
      // Private browsing or locked storage should not break the run loop.
    }
  }
}
