const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreElement = document.getElementById("score");
const highScoreElement = document.getElementById("highScore");
const livesElement = document.getElementById("lives");
const levelElement = document.getElementById("level");
const timerElement = document.getElementById("timer");

const heatValue = document.getElementById("heatValue");
const heatFill = document.getElementById("heatFill");
const stripStatus = document.getElementById("stripStatus");
const bimetalStrip = document.getElementById("bimetalStrip");

const latchOneStatus = document.getElementById("latchOneStatus");
const latchTwoStatus = document.getElementById("latchTwoStatus");
const gateStatus = document.getElementById("gateStatus");
const gameMessage = document.getElementById("gameMessage");

const startScreen = document.getElementById("startScreen");
const startButton = document.getElementById("startButton");

let score = 0;
let highScore = Number(sessionStorage.getItem("jadeHighScore")) || 0;
let lives = 3;
let level = 1;
let timeLeft = 60;

let temperature = 20;
let heating = false;
let gameRunning = false;
let animationFrame = 0;

let particles = [];
let floatingTexts = [];
let keys = {};

let gems = [];
let collectedGems = 0;

let windForce = 0;
let windDirection = 1;
let windStrength = "Calm";
let windActive = false;

const MIN_TEMP = 70;
const MAX_TEMP = 80;

let latches = [
  { x: 240, y: 395, activated: false, number: 1 },
  { x: 660, y: 395, activated: false, number: 2 }
];

const player = {
  x: 450,
  y: 420,
  width: 32,
  height: 45,
  speed: 3.5,
  walking: false
};

const gate = {
  x: 405,
  y: 265,
  width: 90,
  height: 115
};

const platforms = [
  { x: 85, y: 350, w: 125, h: 22 },
  { x: 245, y: 320, w: 120, h: 22 },
  { x: 410, y: 345, w: 125, h: 22 },
  { x: 575, y: 310, w: 120, h: 22 },
  { x: 730, y: 350, w: 110, h: 22 }
];

let timerInterval = null;

// ---------------- HUD ----------------

function updateHUD() {
  scoreElement.textContent = score;
  highScoreElement.textContent = highScore;
  livesElement.textContent = lives;
  levelElement.textContent = level;
  timerElement.textContent = timeLeft;
}

function addPoints(points, x, y, message) {
  score += points;

  if (score > highScore) {
    highScore = score;
    sessionStorage.setItem("jadeHighScore", highScore);
  }

  floatingTexts.push({
    x,
    y,
    text: message,
    life: 70
  });

  updateHUD();
}

// ---------------- BACKGROUND ----------------

function drawCloud(x, y) {
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.beginPath();
  ctx.arc(x, y, 20, 0, Math.PI * 2);
  ctx.arc(x + 25, y - 10, 25, 0, Math.PI * 2);
  ctx.arc(x + 50, y, 20, 0, Math.PI * 2);
  ctx.fill();
}

function drawPalace() {
  ctx.fillStyle = "#e7d7a8";
  ctx.fillRect(315, 185, 270, 125);

  ctx.fillStyle = "#a84f3c";
  ctx.fillRect(335, 215, 230, 95);

  ctx.fillStyle = "#245d43";
  ctx.beginPath();
  ctx.moveTo(285, 190);
  ctx.lineTo(450, 110);
  ctx.lineTo(615, 190);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#d8b96a";
  ctx.fillRect(310, 185, 280, 9);

  for (let x = 355; x <= 545; x += 47) {
    ctx.fillStyle = "#f2d9a1";
    ctx.fillRect(x, 220, 15, 90);
  }

  ctx.fillStyle = "#183b32";

  for (let x = 375; x <= 520; x += 48) {
    ctx.fillRect(x, 230, 22, 35);
  }
}

function drawGardenTrees() {
  for (let x of [65, 180, 720, 835]) {
    ctx.fillStyle = "#65472d";
    ctx.fillRect(x, 230, 18, 100);

    ctx.fillStyle = "#1e693e";
    ctx.beginPath();
    ctx.arc(x + 8, 220, 40, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#368b50";
    ctx.beginPath();
    ctx.arc(x - 10, 205, 25, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 20; i++) {
    const x = (i * 47 + 20) % 900;
    const y = 310 + (i % 4) * 35;

    ctx.fillStyle = i % 2 ? "#ffdc82" : "#f7a9bc";
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBackground() {
  const sky = ctx.createLinearGradient(0, 0, 0, 500);
  sky.addColorStop(0, "#72b8c4");
  sky.addColorStop(0.55, "#b9d9b3");
  sky.addColorStop(1, "#376f45");

  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 900, 500);

  ctx.fillStyle = "#ffe69a";
  ctx.beginPath();
  ctx.arc(750, 75, 38, 0, Math.PI * 2);
  ctx.fill();

  drawCloud(120, 80);
  drawCloud(380, 65);
  drawCloud(590, 115);

  ctx.fillStyle = "#729b83";
  ctx.beginPath();
  ctx.moveTo(0, 250);
  ctx.lineTo(150, 100);
  ctx.lineTo(300, 250);
  ctx.lineTo(450, 120);
  ctx.lineTo(620, 250);
  ctx.lineTo(760, 110);
  ctx.lineTo(900, 250);
  ctx.lineTo(900, 500);
  ctx.lineTo(0, 500);
  ctx.fill();

  drawPalace();

  ctx.fillStyle = "#397747";
  ctx.fillRect(0, 300, 900, 200);

  ctx.fillStyle = "#578c50";
  ctx.fillRect(0, 310, 900, 10);

  ctx.fillStyle = "#b9a77e";
  ctx.beginPath();
  ctx.moveTo(300, 500);
  ctx.lineTo(380, 300);
  ctx.lineTo(520, 300);
  ctx.lineTo(600, 500);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#d7c69d";

  for (let i = 0; i < 5; i++) {
    ctx.fillRect(350 + i * 25, 350 + i * 28, 100, 5);
  }

  drawGardenTrees();
}

// ---------------- PLATFORMS ----------------

function drawPlatforms() {
  platforms.forEach(p => {
    ctx.fillStyle = "#514c3d";
    ctx.fillRect(p.x, p.y + 8, p.w, p.h);

    ctx.fillStyle = "#b7ad8b";
    ctx.fillRect(p.x, p.y, p.w, 12);

    ctx.fillStyle = "#d5c9a3";
    ctx.fillRect(p.x + 5, p.y + 2, p.w - 10, 3);

    ctx.fillStyle = "#547b45";
    ctx.fillRect(p.x + 15, p.y + 12, 20, 3);
  });
}

// ---------------- GEMS ----------------

function resetGems() {
  gems = [
    { x: 130, y: 410, collected: false },
    { x: 285, y: 375, collected: false },
    { x: 460, y: 420, collected: false },
    { x: 625, y: 375, collected: false },
    { x: 790, y: 410, collected: false }
  ];

  collectedGems = 0;
}

function getGemPosition(gem, index) {
  const sway = Math.sin(animationFrame * 0.04 + index) * 5;
  const windSway = windForce * 3;

  return {
    x: gem.x + sway + windSway,
    y: gem.y + Math.sin(animationFrame * 0.08 + index) * 3
  };
}

function drawGems() {
  gems.forEach((gem, index) => {
    if (gem.collected) return;

    const position = getGemPosition(gem, index);

    ctx.save();
    ctx.translate(position.x, position.y);

    ctx.shadowBlur = 15;
    ctx.shadowColor = "#7affb3";

    ctx.fillStyle = "#27d98b";
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.lineTo(11, -4);
    ctx.lineTo(8, 10);
    ctx.lineTo(0, 15);
    ctx.lineTo(-8, 10);
    ctx.lineTo(-11, -4);
    ctx.closePath();
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.fillStyle = "#baffd6";
    ctx.fillRect(-3, -8, 4, 7);

    ctx.restore();
  });
}

function checkGemCollection() {
  gems.forEach((gem, index) => {
    if (gem.collected) return;

    const position = getGemPosition(gem, index);

    const dx = player.x - position.x;
    const dy = player.y - position.y;

    if (Math.sqrt(dx * dx + dy * dy) < 27) {
      gem.collected = true;
      collectedGems++;

      addPoints(100, position.x, position.y, "+100 JADE!");
      createParticles(position.x, position.y, 15, "#7affb3");

      gameMessage.textContent = "Great! You collected a Jade Gem!";
    }
  });
}

// ---------------- PLAYER ----------------

function drawPlayer() {
  ctx.save();
  ctx.translate(player.x, player.y);

  const walk = player.walking
    ? Math.sin(animationFrame * 0.2) * 4
    : Math.sin(animationFrame * 0.05) * 2;

  // Shadow
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.beginPath();
  ctx.ellipse(0, 22, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs
  ctx.fillStyle = "#344d38";
  ctx.fillRect(-10, 8 + walk, 8, 14);
  ctx.fillRect(3, 8 - walk, 8, 14);

  // Shoes
  ctx.fillStyle = "#563b29";
  ctx.fillRect(-13, 19 + walk, 12, 6);
  ctx.fillRect(2, 19 - walk, 12, 6);

  // Body
  ctx.fillStyle = "#258a54";
  ctx.fillRect(-13, -13, 26, 25);

  // Backpack
  ctx.fillStyle = "#a66a36";
  ctx.fillRect(-18, -11, 7, 20);

  // Arms
  ctx.strokeStyle = "#eab58b";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-12, -8);
  ctx.lineTo(-19, 4 + walk);
  ctx.moveTo(12, -8);
  ctx.lineTo(19, 4 - walk);
  ctx.stroke();

  // Head
  ctx.fillStyle = "#eab58b";
  ctx.beginPath();
  ctx.arc(0, -23, 12, 0, Math.PI * 2);
  ctx.fill();

  // Hair
  ctx.fillStyle = "#493024";
  ctx.beginPath();
  ctx.arc(0, -27, 12, Math.PI, Math.PI * 2);
  ctx.fill();

  // Hat
  ctx.fillStyle = "#b98a3f";
  ctx.fillRect(-14, -35, 28, 5);
  ctx.fillRect(-8, -43, 16, 9);

  // Eyes
  ctx.fillStyle = "#27231e";
  ctx.fillRect(-5, -24, 2, 3);
  ctx.fillRect(4, -24, 2, 3);

  ctx.restore();
}

// ---------------- WIND SYSTEM ----------------

function updateWind() {
  // Wind cycle repeats every 600 animation frames.
  const cycle = animationFrame % 600;

  if (cycle >= 100 && cycle < 300) {
    windActive = true;
    windDirection = 1;
    windForce = 0.9 + Math.sin(animationFrame * 0.04) * 0.45;
    windStrength = "Strong →";
  } else if (cycle >= 400 && cycle < 520) {
    windActive = true;
    windDirection = -1;
    windForce = -(0.9 + Math.sin(animationFrame * 0.04) * 0.45);
    windStrength = "Strong ←";
  } else {
    windActive = false;
    windForce = 0;
    windStrength = "Calm";
  }
}

function drawWind() {
  if (!windActive) return;

  ctx.save();

  ctx.strokeStyle = "rgba(225,255,245,0.65)";
  ctx.lineWidth = 2;

  for (let i = 0; i < 12; i++) {
    const x = (animationFrame * windDirection * 3 + i * 95) % 1000;
    const adjustedX = windDirection > 0
      ? x
      : 900 - x;

    const y = 100 + ((i * 37) % 350);

    ctx.beginPath();
    ctx.moveTo(adjustedX, y);
    ctx.lineTo(adjustedX + windDirection * 35, y - 4);
    ctx.stroke();
  }

  ctx.restore();
}

function drawWindInformation() {
  ctx.fillStyle = "rgba(0,35,25,0.75)";
  ctx.fillRect(690, 12, 195, 38);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 15px Arial";
  ctx.textAlign = "center";

  ctx.fillText("WIND: " + windStrength, 787, 36);
}

// ---------------- LATCHES ----------------

function drawLatches() {
  latches.forEach(latch => {
    const glow = Math.sin(animationFrame * 0.1) * 4;

    ctx.save();
    ctx.translate(latch.x, latch.y);

    ctx.fillStyle = "#514c3d";
    ctx.fillRect(-20, -8, 40, 35);

    ctx.fillStyle = "#a69a77";
    ctx.fillRect(-23, -13, 46, 9);

    ctx.shadowBlur = latch.activated ? 24 : 8;
    ctx.shadowColor = latch.activated ? "#58ffad" : "#d4a94c";

    ctx.fillStyle = latch.activated ? "#41ef9b" : "#a87936";

    ctx.beginPath();
    ctx.arc(
      0,
      -19,
      13 + (latch.activated ? glow * 0.2 : 0),
      0,
      Math.PI * 2
    );
    ctx.fill();

    ctx.shadowBlur = 0;

    ctx.fillStyle = "#f7ffe8";
    ctx.beginPath();
    ctx.arc(0, -19, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 13px Arial";
    ctx.textAlign = "center";
    ctx.fillText("L" + latch.number, 0, 45);

    if (latch.activated) {
      ctx.fillStyle = "#baffd6";
      ctx.fillText("ACTIVE", 0, 59);
    }

    ctx.restore();
  });
}

function updateLatchHUD() {
  latchOneStatus.textContent =
    "Latch 1: " + (latches[0].activated ? "Activated ✓" : "Inactive");

  latchTwoStatus.textContent =
    "Latch 2: " + (latches[1].activated ? "Activated ✓" : "Inactive");

  const unlocked = latches.every(latch => latch.activated);

  gateStatus.textContent =
    "Jade Gate: " + (unlocked ? "Unlocked!" : "Locked");

  latchOneStatus.style.color =
    latches[0].activated ? "#8affb8" : "#ffffff";

  latchTwoStatus.style.color =
    latches[1].activated ? "#8affb8" : "#ffffff";

  gateStatus.style.color = unlocked ? "#8affb8" : "#ffe58a";
}

function activateNearbyLatch() {
  if (!gameRunning) return;

  const nearbyLatch = latches.find(latch => {
    const dx = player.x - latch.x;
    const dy = player.y - latch.y;

    return Math.sqrt(dx * dx + dy * dy) < 65;
  });

  if (!nearbyLatch) {
    gameMessage.textContent = "Move closer to a circuit latch!";
    return;
  }

  if (nearbyLatch.activated) {
    gameMessage.textContent = "This circuit is already activated!";
    return;
  }

  if (temperature < 70 || temperature > 80) {
    gameMessage.textContent =
      "Incorrect temperature! Heat the strip to 70°C–80°C.";
    return;
  }

  nearbyLatch.activated = true;

  addPoints(250, nearbyLatch.x, nearbyLatch.y, "+250 LATCH!");
  createParticles(nearbyLatch.x, nearbyLatch.y, 25, "#65ffb0");

  gameMessage.textContent =
    "Excellent! Latch " + nearbyLatch.number + " activated!";

  updateLatchHUD();

  if (latches.every(latch => latch.activated)) {
    addPoints(500, 450, 270, "+500 GATE UNLOCKED!");

    gameMessage.textContent =
      "Amazing! Both circuits are active. Jade Gate unlocked!";

    createParticles(450, 300, 40, "#a0ffca");
  }
}

// ---------------- GATE ----------------

function drawGate() {
  const unlocked = latches.every(latch => latch.activated);

  ctx.fillStyle = "#443c2e";
  ctx.fillRect(gate.x, gate.y, gate.width, gate.height);

  ctx.fillStyle = unlocked ? "#27c878" : "#1d6145";
  ctx.fillRect(
    gate.x + 9,
    gate.y + 10,
    gate.width - 18,
    gate.height - 10
  );

  ctx.strokeStyle = "#d8b96a";
  ctx.lineWidth = 5;
  ctx.strokeRect(gate.x, gate.y, gate.width, gate.height);

  ctx.fillStyle = unlocked ? "#e1ffac" : "#9a8b5a";

  ctx.beginPath();
  ctx.arc(gate.x + gate.width / 2, gate.y + 55, 12, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 12px Arial";
  ctx.textAlign = "center";
  ctx.fillText(unlocked ? "OPEN" : "LOCKED", 450, 250);
}

// ---------------- TEMPERATURE ----------------

function updateTemperature() {
  if (heating) {
    temperature += 0.65;
  } else {
    temperature -= 0.25;
  }

  temperature = Math.max(0, Math.min(100, temperature));

  heatValue.textContent = Math.round(temperature) + "°C";
  heatFill.style.width = temperature + "%";

  if (temperature >= 70 && temperature <= 80) {
    stripStatus.textContent = "✓ Ideal temperature!";
    stripStatus.style.color = "#8affb8";
  } else if (temperature < 70) {
    stripStatus.textContent = "Heat to reach 70°C";
    stripStatus.style.color = "#ffe58a";
  } else {
    stripStatus.textContent = "Too hot! Allow cooling.";
    stripStatus.style.color = "#ff9c79";
  }

  const bend = (temperature - 20) * 0.12;

  bimetalStrip.style.transform =
    `rotate(${-5 - bend}deg) translateY(${Math.abs(bend) * 0.3}px)`;
}

// ---------------- EFFECTS ----------------

function createParticles(x, y, amount, color) {
  for (let i = 0; i < amount; i++) {
    particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 4,
      vy: (Math.random() - 0.5) * 4,
      size: Math.random() * 4 + 2,
      life: 35,
      color
    });
  }
}

function updateEffects() {
  particles.forEach(p => {
    p.x += p.vx;
    p.y += p.vy;
    p.life--;
  });

  particles = particles.filter(p => p.life > 0);

  floatingTexts.forEach(t => {
    t.y -= 0.7;
    t.life--;
  });

  floatingTexts = floatingTexts.filter(t => t.life > 0);
}

function drawEffects() {
  particles.forEach(p => {
    ctx.globalAlpha = p.life / 35;
    ctx.fillStyle = p.color;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.globalAlpha = 1;

  floatingTexts.forEach(t => {
    ctx.globalAlpha = t.life / 70;
    ctx.fillStyle = "#fff4a3";
    ctx.font = "bold 17px Arial";
    ctx.textAlign = "center";
    ctx.fillText(t.text, t.x, t.y);
  });

  ctx.globalAlpha = 1;
}

// ---------------- PLAYER MOVEMENT ----------------

function updatePlayer() {
  let dx = 0;
  let dy = 0;

  if (keys["arrowleft"] || keys["a"]) dx--;
  if (keys["arrowright"] || keys["d"]) dx++;
  if (keys["arrowup"] || keys["w"]) dy--;
  if (keys["arrowdown"] || keys["s"]) dy++;

  if (dx && dy) {
    dx *= 0.707;
    dy *= 0.707;
  }

  // Wind pushes the player horizontally.
  player.x += dx * player.speed;
  player.y += dy * player.speed;

  player.x += windForce;

  player.x = Math.max(25, Math.min(875, player.x));
  player.y = Math.max(325, Math.min(465, player.y));

  player.walking = dx !== 0 || dy !== 0;
}

// ---------------- GAME LOOP ----------------

function drawGame() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawBackground();
  drawPlatforms();
  drawWind();
  drawGate();
  drawLatches();
  drawGems();
  drawPlayer();
  drawEffects();
  drawWindInformation();

  const nearby = latches.some(latch => {
    const dx = player.x - latch.x;
    const dy = player.y - latch.y;

    return Math.sqrt(dx * dx + dy * dy) < 65 && !latch.activated;
  });

  if (nearby) {
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 15px Arial";
    ctx.textAlign = "center";
    ctx.fillText("PRESS E TO ACTIVATE", player.x, player.y - 42);
  }

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 15px Arial";
  ctx.textAlign = "left";
  ctx.fillText("Jade Gems: " + collectedGems + " / 5", 15, 25);

  animationFrame++;
}

function gameLoop() {
  if (!gameRunning) return;

  updateWind();
  updatePlayer();
  updateTemperature();
  checkGemCollection();
  updateEffects();
  drawGame();

  requestAnimationFrame(gameLoop);
}

// ---------------- TIMER ----------------

function startTimer() {
  clearInterval(timerInterval);

  timerInterval = setInterval(() => {
    if (!gameRunning) return;

    timeLeft--;
    timerElement.textContent = timeLeft;

    if (timeLeft <= 0) {
      endGame("Time is over! Try again.");
    }
  }, 1000);
}

// ---------------- START GAME ----------------

function startGame() {
  score = 0;
  lives = 3;
  level = 1;
  timeLeft = 60;

  temperature = 20;
  heating = false;

  animationFrame = 0;
  windForce = 0;
  windActive = false;
  windStrength = "Calm";

  player.x = 450;
  player.y = 420;

  particles = [];
  floatingTexts = [];

  keys = {};

  latches = [
    { x: 240, y: 395, activated: false, number: 1 },
    { x: 660, y: 395, activated: false, number: 2 }
  ];

  resetGems();
  updateHUD();
  updateLatchHUD();

  heatValue.textContent = "20°C";
  heatFill.style.width = "20%";
  stripStatus.textContent = "Heat to reach 70°C";

  gameMessage.textContent =
    "Explore the garden and activate both circuits!";

  startScreen.style.display = "none";
  gameRunning = true;

  startTimer();
  requestAnimationFrame(gameLoop);
}

// ---------------- END GAME ----------------

function endGame(message) {
  gameRunning = false;
  heating = false;

  clearInterval(timerInterval);

  gameMessage.textContent = message;

  startButton.textContent = "Play Again";
  startScreen.style.display = "flex";

  startScreen.querySelector("h2").textContent = "Adventure Finished!";
  startScreen.querySelector("p").textContent = message;
}

// ---------------- KEYBOARD ----------------

window.addEventListener("keydown", event => {
  const key = event.key.toLowerCase();

  if (
    ["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)
  ) {
    event.preventDefault();
  }

  keys[key] = true;

  if (key === " ") {
    heating = true;
  }

  if (key === "e" && !event.repeat) {
    activateNearbyLatch();
  }
});

window.addEventListener("keyup", event => {
  const key = event.key.toLowerCase();

  keys[key] = false;

  if (key === " ") {
    heating = false;
  }
});

window.addEventListener("blur", () => {
  keys = {};
  heating = false;
});

startButton.addEventListener("click", () => {
  startScreen.querySelector("h2").textContent = "Jade Adventure";
  startScreen.querySelector("p").textContent =
    "Explore the garden and activate both circuit latches.";

  startGame();
});

// ---------------- INITIAL DISPLAY ----------------

updateHUD();
updateLatchHUD();
drawGame();