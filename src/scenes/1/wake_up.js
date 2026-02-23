import Phaser from "phaser";

export class WakeUpScene extends Phaser.Scene {
  constructor() {
    super("wake_up");
    this.sceneRoot = null;
    this.clock = null;
    this.arrow = null;
    this.darkOverlay = null;
    this.canGoNext = false;
    this.arrowBaseY = 0;
    this.clockRadius = 0;
    this.hasStartedForest = false;
  }

  create() {
    const { width, height } = this.scale;

    this.cameras.main.setBackgroundColor("#2b3040");
    this.sceneRoot = this.add.container(0, 0);
    this.sceneRoot.setDepth(50);
    this.canGoNext = false;
    this.hasStartedForest = false;

    this.createRoom(width, height);
    this.createClock(width, height);
    this.createArrow();

    this.darkOverlay = this.add
      .rectangle(width * 0.5, height * 0.5, width, height, 0x000000)
      .setDepth(500)
      .setAlpha(0);

    this.playWakeUpAnimations();
  }

  createRoom(width, height) {
    const wall = this.add
      .rectangle(width * 0.5, height * 0.38, width, height * 0.76, 0xf4e7d0)
      .setDepth(10);
    const floor = this.add
      .rectangle(width * 0.5, height * 0.87, width, height * 0.26, 0x7a5134)
      .setDepth(11);
    const windowFrame = this.add
      .rectangle(width * 0.74, height * 0.31, width * 0.2, height * 0.24, 0xc7defa)
      .setDepth(15);
    const bed = this.add
      .rectangle(width * 0.25, height * 0.72, width * 0.34, height * 0.16, 0x708bc2)
      .setDepth(20);
    const pillow = this.add
      .rectangle(width * 0.16, height * 0.66, width * 0.12, height * 0.06, 0xf2f5ff)
      .setDepth(21);
    this.sceneRoot.add([wall, floor, windowFrame, bed, pillow]);
  }

  createClock(width, height) {
    const clockX = width * 0.5;
    const clockY = height * 0.34;
    const clockRadius = Math.round(Math.min(width, height) * 0.1);
    this.clockRadius = clockRadius;

    this.clock = this.add.container(clockX, clockY);

    const body = this.add
      .circle(0, 0, clockRadius, 0xfff4cf)
      .setStrokeStyle(6, 0x6a4a3d);
    const minuteHand = this.add
      .rectangle(0, 0, 4, clockRadius * 0.62, 0x3b2f2a)
      .setOrigin(0.5, 0.9)
      .setRotation(Phaser.Math.DegToRad(34));
    const hourHand = this.add
      .rectangle(0, 0, 6, clockRadius * 0.42, 0x4a3a33)
      .setOrigin(0.5, 0.9)
      .setRotation(Phaser.Math.DegToRad(-56));
    const centerPin = this.add.circle(0, 0, 5, 0x3b2f2a);

    this.clock.add([body, minuteHand, hourHand, centerPin]);
    this.clock.setDepth(100);
    this.clock.setSize(clockRadius * 2, clockRadius * 2);
    body.setInteractive({ useHandCursor: true });
    body.on("pointerdown", () => {
      this.startForestScene();
    });

    this.clock.setInteractive(
      new Phaser.Geom.Circle(0, 0, clockRadius),
      Phaser.Geom.Circle.Contains
    );
    this.clock.input.cursor = "pointer";
    this.clock.on("pointerdown", () => {
      this.startForestScene();
    });

    this.sceneRoot.add(this.clock);
  }

  startForestScene() {
    if (this.hasStartedForest) {
      return;
    }

    this.hasStartedForest = true;
    this.scene.start("forest");
  }

  createArrow() {
    this.arrowBaseY = this.clock.y - this.clockRadius * 1.55;
    this.arrow = this.add
      .triangle(this.clock.x, this.arrowBaseY, 0, 0, 42, 0, 21, 38, 0xff2d2d)
      .setDepth(130)
      .setVisible(false);

    this.sceneRoot.add(this.arrow);
  }

  playWakeUpAnimations() {
    this.tweens.chain({
      targets: this.darkOverlay,
      tweens: [
        {
          alpha: 1,
          duration: 1000,
          ease: "Linear"
        },
        {
          alpha: 0,
          duration: 1000,
          ease: "Linear"
        }
      ],
      repeat: 2,
      onComplete: () => {
        this.playHorizontalShake();
      }
    });
  }

  playHorizontalShake() {
    this.tweens.add({
      targets: this.sceneRoot,
      x: 10,
      duration: 60,
      ease: "Sine.easeInOut",
      yoyo: true,
      repeat: 4,
      onComplete: () => {
        this.sceneRoot.x = 0;
        this.showArrowAndEnableClock();
      }
    });
  }

  showArrowAndEnableClock() {
    this.canGoNext = true;
    this.arrow.setVisible(true);
    this.arrow.y = this.arrowBaseY;

    this.tweens.add({
      targets: this.arrow,
      y: this.arrowBaseY - 12,
      duration: 500,
      ease: "Sine.easeInOut",
      yoyo: true,
      repeat: -1
    });
  }
}
