import Phaser from "phaser";

export class WalkScene extends Phaser.Scene {
  constructor() {
    super("WalkScene");
    this.forwardKey = null;
    this.ground = null;
    this.leftArm = null;
    this.rightArm = null;
    this.baseArmPose = null;
    this.walkBlend = 0;
    this.walkPhase = 0;
    this.scrollSpeed = 220;
    this.dogSprite = null;
    this.birdSprite = null;
    this.birdBaseY = 0;
    this.birdBaseScaleX = 1;
    this.birdBaseScaleY = 1;
    this.birdFlapPhase = 0;
    this.deerSprite = null;
    this.playerMovementLocked = false;
    this.isTransitioningScene = false;
  }

  preload() {
    this.load.image("arm-left", "asset/팔 왼쪽.png");
    this.load.image("arm-right", "asset/팔 오른쪽.png");
    this.load.image("dog", "asset/강아지.png");
    this.load.image("bird", "asset/노란새.png");
    this.load.image("deer", "asset/사슴.png");
  }

  create() {
    const { width, height } = this.scale;

    this.createGrassTexture();
    this.ground = this.add
      .tileSprite(width * 0.5, height * 0.5, width, height, "grass-tile")
      .setOrigin(0.5);

    this.forwardKey = this.input.keyboard.addKey(
      Phaser.Input.Keyboard.KeyCodes.W
    );

    this.createFirstPersonArms(width, height);
    this.scheduleAnimalEvents();
  }

  update(_, delta) {
    const canMoveForward =
      (this.forwardKey?.isDown ?? false) && !this.playerMovementLocked;
    const dt = delta / 1000;

    if (canMoveForward) {
      // Move the grass downward on screen while W is pressed.
      this.ground.tilePositionY -= this.scrollSpeed * dt;
    }

    this.updateFirstPersonArms(dt, canMoveForward);
    this.updateDog(dt);
    this.updateBird(dt);
  }

  scheduleAnimalEvents() {
    this.time.delayedCall(5000, () => {
      this.spawnDog();
    });

    this.time.delayedCall(15000, () => {
      this.spawnBird();
    });

    this.time.delayedCall(20000, () => {
      this.spawnDeer();
    });
  }

  spawnDog() {
    if (this.dogSprite?.active) {
      return;
    }

    const { width, height } = this.scale;
    const source = this.textures.get("dog").getSourceImage();
    const targetHeight = height * 0.26;
    const scale = targetHeight / source.height;
    const spawnY = height * 0.42;

    this.dogSprite = this.add
      .image(0, spawnY, "dog")
      .setOrigin(0.5)
      .setScale(scale)
      .setDepth(150)
      .setInteractive({ useHandCursor: true });

    this.dogSprite.x = -this.dogSprite.displayWidth * 0.5 - 8;
    this.dogSprite.on("pointerdown", () => {
      this.playBarkSound();
    });
  }

  updateDog(dt) {
    if (!this.dogSprite?.active) {
      return;
    }

    this.dogSprite.x += this.scrollSpeed * dt;

    const { width } = this.scale;
    if (this.dogSprite.x - this.dogSprite.displayWidth * 0.5 > width + 8) {
      this.dogSprite.destroy();
      this.dogSprite = null;
    }
  }

  spawnBird() {
    if (this.birdSprite?.active) {
      return;
    }

    const { width, height } = this.scale;
    const source = this.textures.get("bird").getSourceImage();
    const targetHeight = height * 0.15;
    const scale = targetHeight / source.height;
    const spawnY = height * 0.24;

    this.birdSprite = this.add
      .image(0, spawnY, "bird")
      .setOrigin(0.5)
      .setScale(scale)
      .setDepth(180)
      .setInteractive({ useHandCursor: true });

    this.birdSprite.x = width + this.birdSprite.displayWidth * 0.5 + 8;
    this.birdBaseY = spawnY;
    this.birdBaseScaleX = scale;
    this.birdBaseScaleY = scale;
    this.birdFlapPhase = 0;

    this.birdSprite.on("pointerdown", () => {
      this.playBirdSound();
    });
  }

  updateBird(dt) {
    if (!this.birdSprite?.active) {
      return;
    }

    const birdSpeed = this.scrollSpeed * 1.2;
    this.birdSprite.x -= birdSpeed * dt;
    this.birdFlapPhase += 16 * dt;

    const flap = Math.sin(this.birdFlapPhase);
    this.birdSprite.y = this.birdBaseY + flap * 6;
    this.birdSprite.rotation = flap * 0.08;
    this.birdSprite.setScale(
      this.birdBaseScaleX,
      this.birdBaseScaleY * (0.9 + Math.abs(flap) * 0.2)
    );

    if (this.birdSprite.x + this.birdSprite.displayWidth * 0.5 < -8) {
      this.birdSprite.destroy();
      this.birdSprite = null;
    }
  }

  spawnDeer() {
    if (this.deerSprite?.active) {
      return;
    }

    const { width, height } = this.scale;
    const source = this.textures.get("deer").getSourceImage();
    const targetHeight = height * 0.36;
    const scale = targetHeight / source.height;
    const centerX = width * 0.5;
    const targetY = height * 0.52;

    this.deerSprite = this.add
      .image(centerX, 0, "deer")
      .setOrigin(0.5)
      .setScale(scale)
      .setDepth(220)
      .setInteractive({ useHandCursor: true });

    this.deerSprite.y = -this.deerSprite.displayHeight * 0.5 - 12;
    this.deerSprite.on("pointerdown", () => {
      if (!this.playerMovementLocked) {
        return;
      }
      this.moveToNextScene();
    });

    this.tweens.add({
      targets: this.deerSprite,
      y: targetY,
      duration: 1900,
      ease: "Sine.easeOut",
      onComplete: () => {
        this.playerMovementLocked = true;
      }
    });
  }

  moveToNextScene() {
    if (this.isTransitioningScene) {
      return;
    }
    this.isTransitioningScene = true;
    this.scene.start("NextScene");
  }

  playBarkSound() {
    this.playSynthPulses([
      {
        type: "square",
        startFreq: 230,
        endFreq: 140,
        duration: 0.11,
        peakGain: 0.12,
        offset: 0
      },
      {
        type: "square",
        startFreq: 210,
        endFreq: 130,
        duration: 0.12,
        peakGain: 0.11,
        offset: 0.13
      }
    ]);
  }

  playBirdSound() {
    this.playSynthPulses([
      {
        type: "triangle",
        startFreq: 1900,
        endFreq: 1400,
        duration: 0.08,
        peakGain: 0.06,
        offset: 0
      },
      {
        type: "triangle",
        startFreq: 2200,
        endFreq: 1600,
        duration: 0.07,
        peakGain: 0.055,
        offset: 0.1
      }
    ]);
  }

  playSynthPulses(pulses) {
    const audioContext = this.sound?.context;
    if (!audioContext || typeof audioContext.createOscillator !== "function") {
      return;
    }

    if (audioContext.state === "suspended") {
      audioContext.resume().catch(() => {});
    }

    const baseTime = audioContext.currentTime + 0.005;

    pulses.forEach((pulse) => {
      const startTime = baseTime + pulse.offset;
      const attack = Math.min(0.015, pulse.duration * 0.4);
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();

      oscillator.type = pulse.type;
      oscillator.frequency.setValueAtTime(pulse.startFreq, startTime);
      oscillator.frequency.linearRampToValueAtTime(
        pulse.endFreq,
        startTime + pulse.duration
      );

      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(pulse.peakGain, startTime + attack);
      gain.gain.linearRampToValueAtTime(0, startTime + pulse.duration);

      oscillator.connect(gain);
      gain.connect(audioContext.destination);

      oscillator.start(startTime);
      oscillator.stop(startTime + pulse.duration + 0.02);

      oscillator.onended = () => {
        oscillator.disconnect();
        gain.disconnect();
      };
    });
  }

  createFirstPersonArms(width, height) {
    const leftSource = this.textures.get("arm-left").getSourceImage();
    const rightSource = this.textures.get("arm-right").getSourceImage();
    const targetArmHeight = height * 0.25;
    const leftScale = targetArmHeight / leftSource.height;
    const rightScale = targetArmHeight / rightSource.height;
    const leftDisplayWidth = leftSource.width * leftScale;
    const rightDisplayWidth = rightSource.width * rightScale;
    const centerX = width * 0.5;
    const baseY = height - targetArmHeight * 0.75;
    const armSeparation = Math.max(
      width * 0.14,
      (leftDisplayWidth + rightDisplayWidth) * 0.42
    );
    const leftX = centerX - armSeparation * 0.5;
    const rightX = centerX + armSeparation * 0.5;

    this.baseArmPose = {
      left: {
        x: leftX,
        y: baseY,
        rotation: Phaser.Math.DegToRad(-11)
      },
      right: {
        x: rightX,
        y: baseY,
        rotation: Phaser.Math.DegToRad(11)
      }
    };

    this.leftArm = this.add
      .image(leftX, baseY, "arm-left")
      .setOrigin(0.65, 0.08)
      .setScale(leftScale)
      .setScrollFactor(0)
      .setDepth(1000)
      .setRotation(this.baseArmPose.left.rotation);

    this.rightArm = this.add
      .image(rightX, baseY, "arm-right")
      .setOrigin(0.35, 0.08)
      .setScale(rightScale)
      .setScrollFactor(0)
      .setDepth(1001)
      .setRotation(this.baseArmPose.right.rotation);
  }

  updateFirstPersonArms(dt, isWalking) {
    if (!this.leftArm || !this.rightArm || !this.baseArmPose) {
      return;
    }

    const blendTarget = isWalking ? 1 : 0;
    const blendSpeed = isWalking ? 10 : 7;
    const blendLerp = 1 - Math.exp(-blendSpeed * dt);

    this.walkBlend = Phaser.Math.Linear(this.walkBlend, blendTarget, blendLerp);

    if (isWalking || this.walkBlend > 0.001) {
      this.walkPhase += 9.5 * dt;
    } else {
      this.walkBlend = 0;
      this.walkPhase = 0;
    }

    const swing = Math.sin(this.walkPhase);
    const bob = Math.abs(Math.sin(this.walkPhase * 2));
    const strideX = 18;
    const strideY = 10;
    const rotationSwing = Phaser.Math.DegToRad(7) * swing * this.walkBlend;

    this.leftArm.x = this.baseArmPose.left.x + swing * strideX * this.walkBlend;
    this.rightArm.x =
      this.baseArmPose.right.x - swing * strideX * this.walkBlend;

    this.leftArm.y =
      this.baseArmPose.left.y +
      swing * strideY * this.walkBlend +
      bob * 4 * this.walkBlend;
    this.rightArm.y =
      this.baseArmPose.right.y -
      swing * strideY * this.walkBlend +
      bob * 4 * this.walkBlend;

    this.leftArm.rotation = this.baseArmPose.left.rotation + rotationSwing;
    this.rightArm.rotation = this.baseArmPose.right.rotation - rotationSwing;
  }

  createGrassTexture() {
    if (this.textures.exists("grass-tile")) {
      return;
    }

    const size = 256;
    const graphics = this.add.graphics();

    graphics.fillStyle(0x2e9f3d, 1);
    graphics.fillRect(0, 0, size, size);

    graphics.fillStyle(0x38b54a, 0.9);
    for (let i = 0; i < 220; i += 1) {
      const x = Phaser.Math.Between(0, size);
      const y = Phaser.Math.Between(0, size);
      const bladeH = Phaser.Math.Between(8, 16);
      const bladeW = Phaser.Math.Between(2, 3);
      graphics.fillRect(x, y, bladeW, bladeH);
    }

    graphics.fillStyle(0x63cc66, 0.45);
    for (let i = 0; i < 100; i += 1) {
      const x = Phaser.Math.Between(0, size);
      const y = Phaser.Math.Between(0, size);
      graphics.fillCircle(x, y, Phaser.Math.Between(1, 2));
    }

    graphics.generateTexture("grass-tile", size, size);
    graphics.destroy();
  }
}
