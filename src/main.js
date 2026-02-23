import Phaser from "phaser";
import "./style.css";
import { MoonScene } from "./scenes/1/moon.js";
import { SunScene } from "./scenes/1/sun.js";
import { WakeUpScene } from "./scenes/1/wake_up.js";
import { ForestScene } from "./scenes/1/forest.js";
import { DeerScene } from "./scenes/1/deer.js";
import { NextScene } from "./scenes/2/NextScene.js";

const gameConfig = {
  type: Phaser.AUTO,
  parent: "app",
  width: 960,
  height: 540,
  backgroundColor: "#7dcf69",
  scene: [MoonScene, SunScene, WakeUpScene, ForestScene, DeerScene, NextScene]
};

new Phaser.Game(gameConfig);
