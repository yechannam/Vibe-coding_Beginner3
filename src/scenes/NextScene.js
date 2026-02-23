import Phaser from "phaser";

export class NextScene extends Phaser.Scene {
  constructor() {
    super("NextScene");
  }

  create() {
    const { width, height } = this.scale;

    this.cameras.main.setBackgroundColor("#b9e8ff");

    this.add
      .text(width * 0.5, height * 0.5, "Next Scene", {
        fontFamily: "Verdana",
        fontSize: "56px",
        color: "#1e3a5f"
      })
      .setOrigin(0.5);
  }
}
