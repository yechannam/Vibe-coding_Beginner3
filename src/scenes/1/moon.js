import Phaser from "phaser";

export class MoonScene extends Phaser.Scene {
  constructor() {
    super("moon");
  }

  create() {
    const { width, height } = this.scale;
    const moonRadius = Math.round(Math.min(width, height) * 0.08);
    const startX = width - moonRadius * 0.6;
    const startY = height - moonRadius * 0.6;
    const topLeftX = width * 0.34;
    const topLeftY = height * 0.2;

    this.cameras.main.setBackgroundColor("#0b1238");

    const moon = this.add.circle(startX, startY, moonRadius, 0xf2f4ff).setDepth(50);

    this.tweens.add({
      targets: moon,
      x: topLeftX,
      y: topLeftY,
      duration: 2000,
      ease: "Sine.easeInOut",
      onComplete: () => {
        this.moveMoonHorizontally(moon);
      }
    });
  }

  moveMoonHorizontally(moon) {
    const { width } = this.scale;

    this.tweens.add({
      targets: moon,
      x: width * 0.12,
      duration: 1600,
      ease: "Linear",
      onComplete: () => {
        this.moveMoonToBottomLeft(moon);
      }
    });
  }

  moveMoonToBottomLeft(moon) {
    const { height } = this.scale;

    this.tweens.add({
      targets: moon,
      x: moon.radius * 0.6,
      y: height - moon.radius * 0.6,
      alpha: 0,
      duration: 1200,
      ease: "Sine.easeInOut",
      onComplete: () => {
        moon.destroy();
        this.scene.start("sun");
      }
    });
  }
}
