import Phaser from "phaser";
import "./style.css";
import { WalkScene } from "./scenes/WalkScene.js";
import { NextScene } from "./scenes/NextScene.js";

const gameConfig = {
  type: Phaser.AUTO,
  parent: "app",
  width: 960,
  height: 540,
  backgroundColor: "#7dcf69",
  scene: [WalkScene, NextScene]
};

new Phaser.Game(gameConfig);
