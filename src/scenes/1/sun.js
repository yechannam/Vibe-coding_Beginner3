import Phaser from "phaser";

export class SunScene extends Phaser.Scene {
  constructor() {
    super("sun");
    this.sun = null;
    this.hasMovedToWakeUp = false;
    this.fallbackTimer = null;
  }

  create() {
    const { width, height } = this.scale;
    const radius = Math.round(Math.min(width, height) * 0.09);

    this.cameras.main.setBackgroundColor("#8fd4ff");

    const start = { x: width * 0.08, y: height * 0.88 };
    const topRight = { x: width * 0.66, y: height * 0.2 };
    const right = { x: width * 0.88, y: height * 0.2 };
    const bottomRight = { x: width * 0.93, y: height * 0.88 };

    this.sun = this.add
      .circle(start.x, start.y, radius, 0xffce3a)
      .setStrokeStyle(6, 0xff9f1c)
      .setDepth(50);

    this.hasMovedToWakeUp = false;
    this.fallbackTimer = this.time.delayedCall(8000, () => {
      this.startWakeUp();
    });

    this.moveSunToTopRight(topRight, right, bottomRight);

    this.events.once("shutdown", () => {
      this.clearFallbackTimer();
    });

    this.events.once("destroy", () => {
      this.clearFallbackTimer();
    });
  }

  moveSunToTopRight(topRight, right, bottomRight) {
    this.tweens.add({
      targets: this.sun,
      x: topRight.x,
      y: topRight.y,
      duration: 2000,
      ease: "Sine.easeInOut",
      onComplete: () => {
        this.moveSunHorizontally(right, bottomRight);
      }
    });
  }

  moveSunHorizontally(right, bottomRight) {
    this.tweens.add({
      targets: this.sun,
      x: right.x,
      y: right.y,
      duration: 1600,
      ease: "Linear",
      onComplete: () => {
        this.moveSunToBottomRight(bottomRight);
      }
    });
  }

  moveSunToBottomRight(bottomRight) {
    this.tweens.add({
      targets: this.sun,
      x: bottomRight.x,
      y: bottomRight.y,
      alpha: 0,
      duration: 1200,
      ease: "Sine.easeInOut",
      onComplete: () => {
        this.startWakeUp();
      }
    });
  }

  clearFallbackTimer() {
    if (!this.fallbackTimer) {
      return;
    }

    this.fallbackTimer.remove(false);
    this.fallbackTimer = null;
  }

  startWakeUp() {
    if (this.hasMovedToWakeUp) {
      return;
    }

    this.hasMovedToWakeUp = true;
    this.clearFallbackTimer();

    this.scene.start("wake_up");
  }
}
