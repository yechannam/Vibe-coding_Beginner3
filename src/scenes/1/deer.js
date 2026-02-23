import Phaser from "phaser";

export class DeerScene extends Phaser.Scene {
  constructor() {
    super("deer");
    this.deerSprite = null;
    this.arrow = null;
    this.arrowBaseY = 0;
  }

  create() {
    const { width, height } = this.scale;

    this.cameras.main.setBackgroundColor("#7dcf69");

    const source = this.textures.get("deer").getSourceImage();
    const targetHeight = height * 0.36;
    const scale = targetHeight / source.height;
    const centerX = width * 0.5;
    const deerY = height * 0.52;

    this.deerSprite = this.add
      .image(centerX, deerY, "deer")
      .setOrigin(0.5)
      .setScale(scale)
      .setDepth(220)
      .setInteractive({ useHandCursor: true });

    this.deerSprite.on("pointerdown", () => {
      this.scene.start("NextScene");
    });

    this.arrowBaseY = deerY - this.deerSprite.displayHeight * 0.72;
    this.arrow = this.add
      .triangle(this.deerSprite.x, this.arrowBaseY, 0, 0, 40, 0, 20, 40, 0xff2d2d)
      .setDepth(260);

    this.tweens.add({
      targets: this.arrow,
      y: this.arrowBaseY - 14,
      duration: 550,
      ease: "Sine.easeInOut",
      yoyo: true,
      repeat: -1
    });
  }
}
