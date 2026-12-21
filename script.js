
"use strict";

const $ = id => document.getElementById(id);
const canvas = $("gameCanvas");
const ctx = canvas.getContext("2d");
const stripCanvas = $("stripCanvas");
const stripCtx = stripCanvas.getContext("2d");
const slider = $("temperatureSlider");

let gameState = "menu";
let level = 1, score = 0, lives = 3, gems = 0, time = 60;
let temperature = 25, machineActivated = false;
let timerCounter = 0, lastTime = 0, animationTime = 0;
let message = "", messageTime = 0;
let particles = [], keys = {};
let platforms = [], movingPlatforms = [], crystals = [], hazards = [];

const player = {
  x: 45, y: 410, w: 32, h: 42,
  speed: 4.2, vy: 0, grounded: false,
  invincible: 0
};

const levelData = {
  1: { temp: 25, target: "55°C – 65°C", name: "HEATING LABORATORY" },
  2: { temp: 80, target: "35°C – 45°C", name: "COOLING CHAMBER" }
};

/* FRONT PAGE */
$("howBtn").onclick = () => {
  $("instructions").classList.remove("hidden");
};

$("closeHowBtn").onclick = () => {
  $("instructions").classList.add("hidden");
};

$("startBtn").onclick = startGame;

function startGame() {
  level = 1;
  score = 0;
  lives = 3;

  $("menuScreen").classList.add("hidden");
  $("gameHUD").classList.remove("hidden");
  $("gameArea").classList.remove("hidden");
  $("gameController").classList.remove("hidden");
  $("mobileControls").classList.remove("hidden");
  $("gameFooter").classList.remove("hidden");
  $("resultScreen").classList.add("hidden");

  setupLevel();
  gameState = "playing";
}

/* LEVEL SETUP */
function setupLevel() {
  gems = 0;
  time = 60;
  timerCounter = 0;
  machineActivated = false;
  temperature = levelData[level].temp;
  particles = [];
  message = "";
  messageTime = 0;

  player.x = 45;
  player.y = 410;
  player.vy = 0;
  player.grounded = false;
  player.invincible = 0;

  if (level === 1) {

    // LEVEL 1: LONGER CRYSTAL ROUTE
    platforms = [
      { x: 0, y: 465, w: 250, h: 35 },
      { x: 100, y: 390, w: 120, h: 14 },
      { x: 260, y: 325, w: 120, h: 14 },
      { x: 410, y: 390, w: 110, h: 14 },
      { x: 550, y: 325, w: 110, h: 14 },
      { x: 680, y: 390, w: 100, h: 14 },
      { x: 750, y: 465, w: 150, h: 35 }
    ];

    movingPlatforms = [];

    crystals = [
      { x: 150, y: 355, got: false },
      { x: 315, y: 290, got: false },
      { x: 580, y: 290, got: false }
    ];

    hazards = [
      { x: 275, y: 448, w: 35, h: 17, min: 260, max: 390, speed: 1.5 },
      { x: 440, y: 448, w: 35, h: 17, min: 400, max: 540, speed: 1.6 }
    ];

  } else {

    // LEVEL 2: HARDER CHALLENGE
    platforms = [
      { x: 0, y: 465, w: 210, h: 35 },
      { x: 270, y: 400, w: 80, h: 13 },
      { x: 410, y: 330, w: 75, h: 13 },
      { x: 570, y: 390, w: 75, h: 13 },
      { x: 750, y: 465, w: 150, h: 35 }
    ];

    movingPlatforms = [
      { x: 180, y: 435, w: 75, h: 12, min: 170, max: 270, speed: 1.7, dir: 1 },
      { x: 500, y: 435, w: 75, h: 12, min: 470, max: 650, speed: 2.2, dir: 1 }
    ];

    crystals = [
      { x: 305, y: 360, got: false },
      { x: 445, y: 290, got: false },
      { x: 605, y: 350, got: false }
    ];

    hazards = [
      { x: 220, y: 448, w: 40, h: 17, min: 210, max: 390, speed: 2.5 },
      { x: 395, y: 448, w: 45, h: 17, min: 370, max: 560, speed: 2.8 },
      { x: 650, y: 448, w: 45, h: 17, min: 640, max: 760, speed: 3 }
    ];
  }

  slider.value = temperature;
  updateHUD();
  updateTemperature();
}

function updateHUD() {
  $("score").textContent = score;
  $("gems").textContent = gems + "/3";
  $("lives").textContent = lives;
  $("time").textContent = time;
  $("level").textContent = level;
}

/* TEMPERATURE */
function isCorrectTemperature() {
  return level === 1
    ? temperature >= 55 && temperature <= 65
    : temperature >= 35 && temperature <= 45;
}

function updateTemperature() {
  $("temperatureValue").textContent = temperature + "°C";
  $("thermometerFill").style.height = temperature + "%";
  $("targetText").textContent = "Target: " + levelData[level].target;

  $("temperatureStatus").textContent = isCorrectTemperature()
    ? "PERFECT ✓"
    : "ADJUST TEMP";

  $("machineMessage").textContent = isCorrectTemperature()
    ? "Perfect! The bimetallic strip is ready."
    : "Adjust temperature to reach the target range.";

  drawStrip();
}

slider.oninput = () => {
  temperature = Number(slider.value);
  updateTemperature();
};

$("plusBtn").onclick = () => {
  temperature = Math.min(100, temperature + 5);
  slider.value = temperature;
  updateTemperature();
};

$("minusBtn").onclick = () => {
  temperature = Math.max(0, temperature - 5);
  slider.value = temperature;
  updateTemperature();
};

function drawStrip() {
  stripCtx.clearRect(0, 0, 300, 100);
  stripCtx.fillStyle = "#123d3c";
  stripCtx.fillRect(0, 0, 300, 100);

  const bend = (temperature - 50) * 0.55;

  stripCtx.lineWidth = 13;
  stripCtx.lineCap = "round";
  stripCtx.strokeStyle = isCorrectTemperature() ? "#83ffd0" : "#d9a55c";
  stripCtx.beginPath();
  stripCtx.moveTo(30, 48);
  stripCtx.quadraticCurveTo(150, 48 + bend, 270, 48);
  stripCtx.stroke();

  stripCtx.fillStyle = "white";
  stripCtx.font = "12px Arial";
  stripCtx.fillText("BIMETALLIC STRIP", 96, 90);
}

/* PLAYER CONTROLS */
function jump() {
  if (gameState === "playing" && player.grounded) {
    player.vy = level === 2 ? -12.7 : -12;
    player.grounded = false;
  }
}

document.addEventListener("keydown", e => {
  const k = e.key.toLowerCase();

  if (["arrowleft", "arrowright", "arrowup", " "].includes(k)) {
    e.preventDefault();
  }

  keys[k] = true;

  if (k === " " || k === "arrowup" || k === "w") jump();
  if (k === "e") activateMachine();
});

document.addEventListener("keyup", e => {
  keys[e.key.toLowerCase()] = false;
});

document.querySelectorAll(".mobile-controls button").forEach(btn => {
  const action = btn.dataset.action;

  btn.addEventListener("pointerdown", e => {
    e.preventDefault();
    if (action === "jump") jump();
    else keys[action] = true;
  });

  const release = () => keys[action] = false;
  btn.addEventListener("pointerup", release);
  btn.addEventListener("pointerleave", release);
  btn.addEventListener("pointercancel", release);
});

/* MACHINE NEAR EXIT */
$("activateBtn").onclick = activateMachine;

function showMessage(text) {
  message = text;
  messageTime = 2.4;
}

function activateMachine() {
  if (gameState !== "playing" || machineActivated) return;

  if (gems < 3) {
    showMessage("💎 Collect all 3 crystals first!");
    return;
  }

  if (!isCorrectTemperature()) {
    showMessage("🌡️ Temperature is not in target range!");
    return;
  }

  machineActivated = true;
  score += 50;
  addParticles(720, 420, "#8affce");
  showMessage("⚙️ MACHINE ACTIVATED! BRIDGE OPEN!");
  updateHUD();
}

/* PARTICLES */
function addParticles(x, y, color) {
  for (let i = 0; i < 18; i++) {
    particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 5,
      vy: (Math.random() - 0.5) * 5,
      life: 35,
      color
    });
  }
}

function overlaps(a, b) {
  return a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y;
}

/* UPDATE GAME */
function update(dt) {
  if (gameState !== "playing") return;

  animationTime += dt;
  timerCounter += dt;

  if (timerCounter >= 1) {
    time--;
    timerCounter -= 1;
    updateHUD();
  }

  if (time <= 0) {
    finishGame(false);
    return;
  }

  if (player.invincible > 0) player.invincible -= dt;

  if (keys["arrowleft"] || keys["a"] || keys["left"]) player.x -= player.speed;
  if (keys["arrowright"] || keys["d"] || keys["right"]) player.x += player.speed;

  player.x = Math.max(0, Math.min(868, player.x));

  const oldBottom = player.y + player.h;
  player.vy += 0.58;
  player.y += player.vy;
  player.grounded = false;

  const allPlatforms = [...platforms, ...movingPlatforms];

  // Bridge is now near the exit.
  if (machineActivated) {
    allPlatforms.push({ x: 650, y: 425, w: 180, h: 13 });
  }

  for (const p of allPlatforms) {
    const bottom = player.y + player.h;

    if (
      player.vy >= 0 &&
      oldBottom <= p.y + 4 &&
      bottom >= p.y &&
      player.x + player.w > p.x &&
      player.x < p.x + p.w
    ) {
      player.y = p.y - player.h;
      player.vy = 0;
      player.grounded = true;
    }
  }

  if (player.y > 520) {
    loseLife();
    return;
  }

  for (const p of movingPlatforms) {
    p.x += p.speed * p.dir;
    if (p.x > p.max || p.x < p.min) p.dir *= -1;
  }

  // Crystal collection
  for (const gem of crystals) {
    if (gem.got) continue;

    const dx = player.x + player.w / 2 - gem.x;
    const dy = player.y + player.h / 2 - gem.y;

    if (Math.hypot(dx, dy) < 29) {
      gem.got = true;
      gems++;
      score += 10;
      addParticles(gem.x, gem.y, "#70ffd0");
      showMessage("💎 JADE CRYSTAL COLLECTED!");
      updateHUD();
    }
  }

  // Hazards
  for (const h of hazards) {
    h.x += h.speed;

    if (h.x > h.max || h.x < h.min) h.speed *= -1;

    if (player.invincible <= 0 && overlaps(player, h)) {
      loseLife();
      return;
    }
  }

  particles.forEach(p => {
    p.x += p.vx;
    p.y += p.vy;
    p.life--;
  });

  particles = particles.filter(p => p.life > 0);

  if (messageTime > 0) messageTime -= dt;

  // EXIT is to the right of the machine.
  if (
    player.x + player.w > 830 &&
    player.y + player.h > 385 &&
    player.y < 465 &&
    machineActivated &&
    gems === 3
  ) {
    if (level === 1) {
      showResult(
        "🎉 LEVEL 1 COMPLETED!",
        "Excellent! You completed the Heating Laboratory. Get ready for the harder Cooling Chamber!",
        "ENTER LEVEL 2",
        "levelComplete"
      );
    } else {
      showResult(
        "🏆 ADVENTURE COMPLETED!",
        "Amazing! You completed both Jade Bimetallic challenges!",
        "PLAY AGAIN",
        "won"
      );
    }
  }
}

/* LIVES */
function loseLife() {
  if (player.invincible > 0) return;

  lives--;
  updateHUD();

  if (lives <= 0) {
    finishGame(false);
    return;
  }

  player.x = 45;
  player.y = 410;
  player.vy = 0;
  player.invincible = 1.5;

  showMessage("❤️ Careful! One life lost.");
}

/* RESULTS */
function showResult(title, text, button, state) {
  gameState = state;

  $("resultTitle").textContent = title;
  $("resultMessage").textContent = text;
  $("resultBtn").textContent = button;
  $("resultScreen").classList.remove("hidden");
}

function finishGame(won) {
  showResult(
    won ? "🏆 YOU WON!" : "GAME OVER!",
    won
      ? "You completed the Jade Bimetallic Adventure!"
      : "The challenge was difficult. Try again!",
    "PLAY AGAIN",
    won ? "won" : "lost"
  );
}

$("resultBtn").onclick = () => {
  if (gameState === "levelComplete") {
    level = 2;
    setupLevel();
    $("resultScreen").classList.add("hidden");
    gameState = "playing";
  } else {
    $("resultScreen").classList.add("hidden");
    $("gameHUD").classList.add("hidden");
    $("gameArea").classList.add("hidden");
    $("gameController").classList.add("hidden");
    $("mobileControls").classList.add("hidden");
    $("gameFooter").classList.add("hidden");
    $("menuScreen").classList.remove("hidden");
    $("instructions").classList.add("hidden");
    gameState = "menu";
  }
};

/* BACKGROUND */
function drawBackground() {
  const g = ctx.createLinearGradient(0, 0, 0, 500);

  if (level === 1) {
    g.addColorStop(0, "#143e50");
    g.addColorStop(1, "#155344");
  } else {
    g.addColorStop(0, "#172c50");
    g.addColorStop(1, "#123d4a");
  }

  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 900, 500);

  for (let i = 0; i < 18; i++) {
    const x = (i * 83 + animationTime * 10) % 900;
    const y = 70 + (i * 47) % 340;

    ctx.fillStyle = level === 1
      ? "rgba(119,255,203,.10)"
      : "rgba(132,201,255,.13)";

    ctx.beginPath();
    ctx.arc(x, y, 3 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "#102b35";
  ctx.fillRect(0, 465, 900, 35);
}

/* PLATFORMS AND BRIDGE */
function drawPlatforms() {
  for (const p of platforms) {
    ctx.fillStyle = level === 1 ? "#267b65" : "#3b7190";
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = level === 1 ? "#85ffd0" : "#9ad8ff";
    ctx.fillRect(p.x, p.y, p.w, 4);
  }

  for (const p of movingPlatforms) {
    ctx.fillStyle = "#d3a7ff";
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = "#f3ddff";
    ctx.fillRect(p.x, p.y, p.w, 3);
  }

  if (machineActivated) {
    ctx.fillStyle = "#8affce";
    ctx.fillRect(650, 425, 180, 13);

    ctx.fillStyle = "white";
    ctx.fillRect(650, 425, 180, 3);

    ctx.fillStyle = "#caffeb";
    ctx.font = "bold 14px Arial";
    ctx.fillText("BRIDGE ACTIVATED!", 660, 410);
  } else {
    ctx.strokeStyle = "#e7a54b";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(650, 445);
    ctx.quadraticCurveTo(740, 485, 830, 445);
    ctx.stroke();
  }
}

/* PLAYER */
function drawPlayer() {
  if (player.invincible > 0 && Math.floor(animationTime * 12) % 2 === 0) return;

  const bob = Math.sin(animationTime * 8) * 2;

  ctx.save();
  ctx.translate(player.x, player.y + bob);

  ctx.fillStyle = "#46dca6";
  ctx.fillRect(3, 12, 27, 29);

  ctx.fillStyle = "#eafff4";
  ctx.beginPath();
  ctx.arc(16, 11, 12, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#174c3f";
  ctx.fillRect(10, 9, 3, 3);
  ctx.fillRect(20, 9, 3, 3);

  ctx.fillStyle = "#ffc47c";
  ctx.fillRect(8, 24, 16, 5);

  ctx.fillStyle = "#183f3b";
  ctx.fillRect(4, 37, 10, 5);
  ctx.fillRect(19, 37, 10, 5);

  ctx.restore();
}

/* CRYSTALS */
function drawCrystals() {
  for (const gem of crystals) {
    if (gem.got) continue;

    const bob = Math.sin(animationTime * 4 + gem.x) * 4;

    ctx.save();
    ctx.translate(gem.x, gem.y + bob);
    ctx.rotate(Math.PI / 4);
    ctx.shadowBlur = 18;
    ctx.shadowColor = "#5effcf";
    ctx.fillStyle = "#38d9ff";
    ctx.fillRect(-11, -11, 22, 22);
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#baffff";
    ctx.fillRect(-3, -11, 6, 22);
    ctx.restore();
  }
}

/* HAZARDS */
function drawHazards() {
  for (const h of hazards) {
    ctx.fillStyle = "#ff656d";
    ctx.fillRect(h.x, h.y, h.w, h.h);
    ctx.fillStyle = "#ffe2a8";
    ctx.fillRect(h.x + 7, h.y + 4, 8, 5);
    ctx.fillRect(h.x + h.w - 15, h.y + 4, 8, 5);
  }
}

/* EXIT AND MACHINE */
function drawExit() {
  // Machine decoration near EXIT
  ctx.fillStyle = machineActivated ? "#8affce" : "#d9a55c";
  ctx.fillRect(680, 340, 70, 55);

  ctx.fillStyle = "#143c38";
  ctx.fillRect(687, 347, 56, 41);

  ctx.fillStyle = machineActivated ? "#8affce" : "#ffcf77";
  ctx.beginPath();
  ctx.arc(715, 367, 13, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#153b35";
  ctx.font = "bold 10px Arial";
  ctx.fillText("BIMETAL", 691, 405);

  ctx.fillStyle = machineActivated ? "#62f5b3" : "#79898b";
  ctx.fillRect(830, 385, 48, 80);

  ctx.fillStyle = "#133e37";
  ctx.fillRect(839, 395, 30, 70);

  ctx.fillStyle = "white";
  ctx.font = "bold 14px Arial";
  ctx.fillText("EXIT", 831, 375);
}

/* PARTICLES */
function drawParticles() {
  for (const p of particles) {
    ctx.globalAlpha = p.life / 35;
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, 5, 5);
  }

  ctx.globalAlpha = 1;
}

/* DRAW */
function draw() {
  drawBackground();
  drawPlatforms();
  drawCrystals();
  drawHazards();
  drawExit();
  drawPlayer();
  drawParticles();

  ctx.fillStyle = "white";
  ctx.font = "bold 20px Arial";
  ctx.fillText("LEVEL " + level, 20, 30);

  ctx.font = "13px Arial";
  ctx.fillText(levelData[level].name, 20, 51);

  if (level === 2) {
    ctx.fillStyle = "#ffb4a7";
    ctx.font = "bold 13px Arial";
    ctx.fillText("HARD MODE", 760, 30);
  }

  if (messageTime > 0) {
    ctx.fillStyle = "#fff0a5";
    ctx.font = "bold 17px Arial";
    ctx.textAlign = "center";
    ctx.fillText(message, 450, 85);
    ctx.textAlign = "left";
  }
}

/* GAME LOOP */
function loop(timestamp) {
  const dt = Math.min((timestamp - lastTime) / 1000 || 0, 0.05);
  lastTime = timestamp;

  if (gameState === "playing") update(dt);
  if (gameState !== "menu") draw();

  requestAnimationFrame(loop);
}

/* INITIALIZE */
setupLevel();
requestAnimationFrame(loop);
