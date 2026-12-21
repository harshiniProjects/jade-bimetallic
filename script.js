
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 900;
canvas.height = 500;

const $ = id => document.getElementById(id);

const scoreElement = $("score");
const highScoreElement = $("highScore");
const livesElement = $("lives");
const timerElement = $("timer");
const heatValue = $("heatValue");
const heatFill = $("heatFill");
const stripStatus = $("stripStatus");
const latchOneStatus = $("latchOneStatus");
const latchTwoStatus = $("latchTwoStatus");
const gateStatus = $("gateStatus");
const gameMessage = $("gameMessage");
const startScreen = $("startScreen");
const startButton = $("startButton");

let score = 0;
let highScore = Number(sessionStorage.getItem("jadeHighScore")) || 0;
let lives = 3;
let timeLeft = 60;
let temperature = 20;
let currentLevel = 1;

let gameRunning = false;
let gameEnded = false;
let timerInterval = null;
let animationFrame = 0;

let heating = false;
let windActive = false;
let windDirection = 1;
let windForce = 0;
let windStrength = "Calm";

let invulnerabilityFrames = 0;
let damageFlash = 0;
let lastTimerWarning = 0;

const keys = {};

const player = {
  x: 450,
  y: 420,
  width: 34,
  height: 48,
  speed: 4.2,
  direction: "right"
};

let gems = [];
let latches = [];
let hazards = [];
let particles = [];
let floatingTexts = [];

const levelData = {
  1: {
    name: "Imperial Training Terrace",
    gems: [
      { x: 120, y: 390, phase: 0 },
      { x: 300, y: 350, phase: 1 },
      { x: 470, y: 390, phase: 2 },
      { x: 590, y: 350, phase: 3 },
      { x: 790, y: 390, phase: 4 }
    ],
    latches: [
      { x: 240, y: 395 },
      { x: 660, y: 395 }
    ],
    hazards: [
      { x: 365, y: 445, radius: 25 },
      { x: 535, y: 445, radius: 25 }
    ]
  },
  2: {
    name: "Royal Jade Challenge",
    gems: [
      { x: 90, y: 390, phase: 0 },
      { x: 220, y: 350, phase: 1 },
      { x: 350, y: 390, phase: 2 },
      { x: 450, y: 350, phase: 3 },
      { x: 550, y: 390, phase: 4 },
      { x: 680, y: 350, phase: 5 },
      { x: 810, y: 390, phase: 6 }
    ],
    latches: [
      { x: 180, y: 395 },
      { x: 720, y: 395 }
    ],
    hazards: [
      { x: 300, y: 445, radius: 25 },
      { x: 450, y: 445, radius: 25 },
      { x: 600, y: 445, radius: 25 }
    ]
  }
};

function loadLevel(level) {
  currentLevel = level;

  const data = levelData[level];

  gems = data.gems.map(gem => ({
    ...gem,
    collected: false
  }));

  latches = data.latches.map(latch => ({
    ...latch,
    activated: false
  }));

  hazards = data.hazards.map(hazard => ({ ...hazard }));

  player.x = 450;
  player.y = 420;

  temperature = 20;
  invulnerabilityFrames = 0;
  damageFlash = 0;

  updateDashboard();
}

function updateDashboard() {
  scoreElement.textContent = score;
  highScoreElement.textContent = highScore;
  livesElement.textContent = lives;
  timerElement.textContent = timeLeft;

  heatValue.textContent = Math.round(temperature) + "°C";
  heatFill.style.width = temperature + "%";

  if (temperature >= 70 && temperature <= 80) {
    stripStatus.textContent = "Ideal temperature";
  } else if (temperature < 70) {
    stripStatus.textContent = "Heating required";
  } else {
    stripStatus.textContent = "Too hot – allow cooling";
  }

  latchOneStatus.textContent =
    latches[0]?.activated ? "Activated" : "Inactive";

  latchTwoStatus.textContent =
    latches[1]?.activated ? "Activated" : "Inactive";

  gateStatus.textContent =
    latches.length && latches.every(latch => latch.activated)
      ? "Unlocked"
      : "Locked";

  timerElement.style.color =
    timeLeft <= 5 ? "#ff3333" :
    timeLeft <= 10 ? "#ff9900" : "";
}

function addScore(points, x, y, message) {
  score += points;

  if (score > highScore) {
    highScore = score;
    sessionStorage.setItem("jadeHighScore", highScore);
  }

  floatingTexts.push({
    x,
    y,
    text: message || `+${points}`,
    life: 55
  });

  updateDashboard();
}

function drawBackground() {
  const sky = ctx.createLinearGradient(0, 0, 0, 500);

  if (currentLevel === 1) {
    sky.addColorStop(0, "#8bd4e8");
    sky.addColorStop(1, "#f5e9bd");
  } else {
    sky.addColorStop(0, "#253e70");
    sky.addColorStop(1, "#b5a5cf");
  }

  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 900, 500);

  if (currentLevel === 1) {
    drawLevelOneBackground();
  } else {
    drawLevelTwoBackground();
  }
}

function drawLevelOneBackground() {
  ctx.fillStyle = "#91b58c";
  ctx.beginPath();
  ctx.moveTo(0, 300);
  ctx.lineTo(150, 130);
  ctx.lineTo(290, 300);
  ctx.lineTo(430, 145);
  ctx.lineTo(590, 300);
  ctx.lineTo(740, 155);
  ctx.lineTo(900, 300);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#dfbd83";
  ctx.fillRect(330, 145, 240, 145);

  ctx.fillStyle = "#a84d3b";
  ctx.beginPath();
  ctx.moveTo(300, 150);
  ctx.lineTo(450, 65);
  ctx.lineTo(600, 150);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#713c32";
  ctx.fillRect(425, 205, 50, 85);

  ctx.fillStyle = "#78a95e";
  ctx.fillRect(0, 300, 900, 200);

  drawTree(75, 275);
  drawTree(825, 275);
  drawTree(180, 285);
  drawTree(720, 285);

  drawPlatforms();
}

function drawLevelTwoBackground() {
  // Moonlit royal garden
  ctx.fillStyle = "#293d68";
  ctx.beginPath();
  ctx.arc(760, 85, 34, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#dce8f5";
  ctx.beginPath();
  ctx.arc(770, 77, 30, 0, Math.PI * 2);
  ctx.fill();

  // Stars
  for (let i = 0; i < 35; i++) {
    const x = (i * 137) % 900;
    const y = 30 + (i * 47) % 190;

    ctx.fillStyle = "#fff4c4";
    ctx.fillRect(x, y, 3, 3);
  }

  // Distant hills
  ctx.fillStyle = "#425a79";
  ctx.beginPath();
  ctx.moveTo(0, 290);
  ctx.lineTo(180, 140);
  ctx.lineTo(350, 290);
  ctx.lineTo(550, 125);
  ctx.lineTo(720, 290);
  ctx.lineTo(850, 160);
  ctx.lineTo(900, 220);
  ctx.lineTo(900, 500);
  ctx.lineTo(0, 500);
  ctx.closePath();
  ctx.fill();

  // Royal palace
  ctx.fillStyle = "#8d82a9";
  ctx.fillRect(320, 145, 260, 155);

  ctx.fillStyle = "#4d426e";
  ctx.beginPath();
  ctx.moveTo(285, 150);
  ctx.lineTo(450, 45);
  ctx.lineTo(615, 150);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#d8c5ed";
  ctx.fillRect(355, 180, 35, 40);
  ctx.fillRect(510, 180, 35, 40);

  ctx.fillStyle = "#41375c";
  ctx.fillRect(425, 210, 50, 90);

  // Garden
  ctx.fillStyle = "#47745d";
  ctx.fillRect(0, 300, 900, 200);

  // Decorative pools
  ctx.fillStyle = "#3c9bb1";
  ctx.beginPath();
  ctx.ellipse(150, 385, 65, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(750, 385, 65, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  drawTree(65, 275);
  drawTree(835, 275);
  drawTree(180, 280);
  drawTree(720, 280);

  drawPlatforms();

  // Glowing garden stones
  for (let x = 100; x <= 800; x += 140) {
    ctx.fillStyle = "rgba(116,235,207,0.55)";
    ctx.beginPath();
    ctx.arc(x, 470, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPlatforms() {
  ctx.fillStyle = currentLevel === 1 ? "#8e8a7d" : "#69647c";

  ctx.fillRect(90, 320, 150, 15);
  ctx.fillRect(365, 320, 170, 15);
  ctx.fillRect(660, 320, 150, 15);

  ctx.fillStyle = "#b5aa91";
  ctx.fillRect(90, 335, 150, 5);
  ctx.fillRect(365, 335, 170, 5);
  ctx.fillRect(660, 335, 150, 5);

  // Main path
  ctx.fillStyle = currentLevel === 1 ? "#c7b99a" : "#9992ad";
  ctx.fillRect(0, 420, 900, 80);

  ctx.fillStyle = "rgba(60,45,70,0.2)";
  for (let x = 0; x < 900; x += 90) {
    ctx.fillRect(x, 420, 2, 80);
  }
}

function drawTree(x, y) {
  ctx.fillStyle = "#795438";
  ctx.fillRect(x - 9, y, 18, 55);

  ctx.fillStyle = currentLevel === 1 ? "#2e7547" : "#245b58";
  ctx.beginPath();
  ctx.arc(x, y - 10, 38, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = currentLevel === 1 ? "#438c4f" : "#347d70";
  ctx.beginPath();
  ctx.arc(x - 17, y - 25, 22, 0, Math.PI * 2);
  ctx.arc(x + 18, y - 25, 22, 0, Math.PI * 2);
  ctx.fill();
}

function drawLevelTitle() {
  ctx.fillStyle = "rgba(20,45,50,0.8)";
  ctx.fillRect(15, 15, 220, 48);

  ctx.fillStyle = "#ffe58a";
  ctx.font = "bold 17px Arial";
  ctx.textAlign = "left";
  ctx.fillText(`LEVEL ${currentLevel}`, 27, 35);

  ctx.fillStyle = "#fff";
  ctx.font = "12px Arial";
  ctx.fillText(levelData[currentLevel].name, 27, 52);
}

function drawInstructionsOnCanvas() {
  ctx.fillStyle = "rgba(20,45,50,0.75)";
  ctx.fillRect(280, 15, 370, 38);

  ctx.fillStyle = "#fff";
  ctx.font = "13px Arial";
  ctx.textAlign = "center";
  ctx.fillText(
    "Collect Jade  •  Activate 2 Latches  •  Unlock Gate",
    465,
    39
  );
}

function drawGate() {
  const unlocked = latches.every(latch => latch.activated);

  ctx.fillStyle = "#75513b";
  ctx.fillRect(405, 250, 90, 125);

  ctx.fillStyle = unlocked ? "#35d6a0" : "#174b46";
  ctx.fillRect(417, 265, 66, 110);

  ctx.strokeStyle = unlocked ? "#baffdf" : "#d2b45f";
  ctx.lineWidth = 5;
  ctx.strokeRect(417, 265, 66, 110);

  ctx.fillStyle = "#f5dc78";
  ctx.beginPath();
  ctx.arc(450, 315, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#fff";
  ctx.font = "bold 13px Arial";
  ctx.textAlign = "center";
  ctx.fillText(unlocked ? "GATE OPEN" : "JADE GATE", 450, 245);
}

function getGemPosition(gem) {
  return {
    x: gem.x +
      Math.sin(animationFrame * 0.025 + gem.phase) * 4 +
      windForce * 3,
    y: gem.y
  };
}

function drawGem(gem) {
  if (gem.collected) return;

  const position = getGemPosition(gem);
  const bob = Math.sin(animationFrame * 0.06 + gem.phase) * 5;

  ctx.save();
  ctx.translate(position.x, position.y + bob);
  ctx.rotate(Math.sin(animationFrame * 0.04 + gem.phase) * 0.12);

  ctx.fillStyle = currentLevel === 1 ? "#39e0b0" : "#a6fff1";

  ctx.beginPath();
  ctx.moveTo(0, -15);
  ctx.lineTo(12, -3);
  ctx.lineTo(8, 12);
  ctx.lineTo(-8, 12);
  ctx.lineTo(-12, -3);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.restore();
}

function drawLatch(latch, index) {
  ctx.fillStyle = latch.activated ? "#3ce0a0" : "#76513d";
  ctx.fillRect(latch.x - 20, latch.y - 20, 40, 40);

  ctx.strokeStyle = latch.activated ? "#caffdf" : "#f2d078";
  ctx.lineWidth = 3;
  ctx.strokeRect(latch.x - 20, latch.y - 20, 40, 40);

  ctx.fillStyle = latch.activated ? "#eafff4" : "#fff0b8";
  ctx.beginPath();
  ctx.arc(latch.x, latch.y, 9, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#fff";
  ctx.font = "12px Arial";
  ctx.textAlign = "center";
  ctx.fillText(`Latch ${index + 1}`, latch.x, latch.y + 34);
}

function drawHazard(hazard) {
  ctx.fillStyle = "#315d35";
  ctx.beginPath();
  ctx.ellipse(hazard.x, hazard.y + 8, 25, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#397c3c";

  for (let i = 0; i < 5; i++) {
    const angle = Math.PI * 2 * i / 5;

    ctx.beginPath();
    ctx.arc(
      hazard.x + Math.cos(angle) * 13,
      hazard.y + Math.sin(angle) * 10,
      11,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  ctx.fillStyle = "#e8e0a0";

  for (let i = 0; i < 5; i++) {
    const tx = hazard.x - 15 + i * 7;

    ctx.beginPath();
    ctx.moveTo(tx, hazard.y + 1);
    ctx.lineTo(tx + 3, hazard.y - 8);
    ctx.lineTo(tx + 6, hazard.y + 1);
    ctx.fill();
  }
}

function drawPlayer() {
  if (
    invulnerabilityFrames > 0 &&
    Math.floor(invulnerabilityFrames / 6) % 2 === 0
  ) return;

  ctx.save();
  ctx.translate(player.x, player.y);

  ctx.fillStyle = "#256b9a";
  ctx.fillRect(-13, -8, 26, 29);

  ctx.fillStyle = "#f1c49b";
  ctx.beginPath();
  ctx.arc(0, -20, 13, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#d9a441";
  ctx.fillRect(-16, -34, 32, 6);
  ctx.fillRect(-10, -43, 20, 10);

  ctx.fillStyle = "#252525";
  ctx.fillRect(-5, -22, 3, 3);
  ctx.fillRect(4, -22, 3, 3);

  ctx.fillStyle = "#493d35";
  ctx.fillRect(-10, 20, 8, 9);
  ctx.fillRect(3, 20, 8, 9);

  ctx.restore();
}

function drawWind() {
  if (!windActive) return;

  ctx.strokeStyle = "rgba(255,255,255,0.7)";
  ctx.lineWidth = 2;

  for (let i = 0; i < 12; i++) {
    const x = (i * 83 + animationFrame * windDirection * 3) % 900;
    const y = 70 + i * 29;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + windDirection * 35, y);
    ctx.stroke();
  }
}

function drawWindInformation() {
  ctx.fillStyle = "rgba(20,50,40,0.75)";
  ctx.fillRect(740, 65, 145, 32);

  ctx.fillStyle = "#fff";
  ctx.font = "bold 15px Arial";
  ctx.textAlign = "center";
  ctx.fillText(`Wind: ${windStrength}`, 812, 86);
}

function createParticles(x, y, color = "#c9ffe8") {
  for (let i = 0; i < 12; i++) {
    particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 4,
      vy: (Math.random() - 0.5) * 4,
      size: 2 + Math.random() * 3,
      life: 35,
      color
    });
  }
}

function drawEffects() {
  particles.forEach(particle => {
    ctx.fillStyle = particle.color;
    ctx.globalAlpha = Math.max(0, particle.life / 35);

    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.globalAlpha = 1;

  floatingTexts.forEach(item => {
    ctx.fillStyle = "#fff7a8";
    ctx.font = "bold 17px Arial";
    ctx.textAlign = "center";
    ctx.fillText(item.text, item.x, item.y);
  });
}

function updateEffects() {
  particles.forEach(particle => {
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.life--;
  });

  particles = particles.filter(particle => particle.life > 0);

  floatingTexts.forEach(item => {
    item.y -= 0.7;
    item.life--;
  });

  floatingTexts = floatingTexts.filter(item => item.life > 0);
}

function updateWind() {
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

function updatePlayer() {
  let dx = 0;
  let dy = 0;

  if (keys.ArrowLeft || keys.a || keys.A) {
    dx -= player.speed;
    player.direction = "left";
  }

  if (keys.ArrowRight || keys.d || keys.D) {
    dx += player.speed;
    player.direction = "right";
  }

  if (keys.ArrowUp || keys.w || keys.W) dy -= player.speed;
  if (keys.ArrowDown || keys.s || keys.S) dy += player.speed;

  player.x += dx + windForce;
  player.y += dy;

  player.x = Math.max(25, Math.min(875, player.x));
  player.y = Math.max(330, Math.min(465, player.y));

  if (invulnerabilityFrames > 0) invulnerabilityFrames--;
  if (damageFlash > 0) damageFlash--;
}

function checkHazardCollision() {
  if (invulnerabilityFrames > 0 || !gameRunning) return;

  for (const hazard of hazards) {
    const dx = player.x - hazard.x;
    const dy = player.y - hazard.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < hazard.radius + 15) {
      takeDamage(hazard);
      break;
    }
  }
}

function takeDamage(hazard) {
  if (lives <= 0 || invulnerabilityFrames > 0) return;

  lives--;
  invulnerabilityFrames = 100;
  damageFlash = 20;

  const dx = player.x - hazard.x;
  const dy = player.y - hazard.y;
  const distance = Math.sqrt(dx * dx + dy * dy) || 1;

  player.x += dx / distance * 55;
  player.y += dy / distance * 35;

  player.x = Math.max(30, Math.min(870, player.x));
  player.y = Math.max(330, Math.min(465, player.y));

  createParticles(player.x, player.y, "#f4d06f");

  floatingTexts.push({
    x: player.x,
    y: player.y - 35,
    text: "-1 LIFE",
    life: 65
  });

  gameMessage.textContent = "Careful! You touched a thorn bush.";
  updateDashboard();

  if (lives <= 0) {
    endGame("No lives remaining! Try again.");
  }
}

function updateTemperature() {
  if (heating) {
    temperature += 0.65;
  } else {
    temperature -= 0.25;
  }

  temperature = Math.max(0, Math.min(100, temperature));
  updateDashboard();
}

function checkGemCollection() {
  gems.forEach(gem => {
    if (gem.collected) return;

    const position = getGemPosition(gem);
    const dx = player.x - position.x;
    const dy = player.y - position.y;

    if (Math.sqrt(dx * dx + dy * dy) < 28) {
      gem.collected = true;

      const reward = currentLevel === 1 ? 100 : 150;

      addScore(
        reward,
        gem.x,
        gem.y - 15,
        `+${reward} JADE`
      );

      createParticles(gem.x, gem.y, "#5bffcc");
    }
  });
}

function interactWithLatch() {
  if (!gameRunning) return;

  let nearbyLatch = null;

  for (const latch of latches) {
    const distance = Math.hypot(
      player.x - latch.x,
      player.y - latch.y
    );

    if (distance < 65 && !latch.activated) {
      nearbyLatch = latch;
      break;
    }
  }

  if (!nearbyLatch) {
    gameMessage.textContent = "Move closer to an inactive latch.";
    return;
  }

  if (temperature < 70 || temperature > 80) {
    gameMessage.textContent =
      "Temperature must be between 70°C and 80°C!";
    return;
  }

  nearbyLatch.activated = true;

  const reward = currentLevel === 1 ? 250 : 350;

  addScore(
    reward,
    nearbyLatch.x,
    nearbyLatch.y - 35,
    `+${reward} LATCH`
  );

  createParticles(nearbyLatch.x, nearbyLatch.y, "#7affc7");

  if (latches.every(latch => latch.activated)) {
    addScore(500, 450, 220, "+500 GATE UNLOCKED");
    gameMessage.textContent =
      "Both latches activated! The Jade Gate is unlocked!";
  } else {
    gameMessage.textContent = "Great! One circuit latch activated.";
  }

  updateDashboard();
}

function completeLevel() {
  if (currentLevel === 1) {
    gameRunning = false;

    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }

    gameMessage.textContent =
      "Level 1 completed! Get ready for the Royal Jade Challenge.";

    startScreen.style.display = "flex";
    startButton.textContent = "Start Level 2";
  } else {
    endGame("Congratulations! You completed both levels!");
    startButton.textContent = "Play Again";
  }
}

function drawGame() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawBackground();
  drawGate();
  drawLevelTitle();
  drawInstructionsOnCanvas();

  gems.forEach(drawGem);
  latches.forEach((latch, index) => drawLatch(latch, index));
  hazards.forEach(drawHazard);

  drawWind();
  drawPlayer();
  drawEffects();
  drawWindInformation();

  if (damageFlash > 0) {
    ctx.fillStyle = `rgba(255,80,50,${damageFlash / 65})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  if (invulnerabilityFrames > 0) {
    ctx.fillStyle = "#fff";
    ctx.font = "13px Arial";
    ctx.textAlign = "left";
    ctx.fillText("Protection active", 15, 82);
  }
}

function gameLoop() {
  if (!gameRunning) return;

  animationFrame++;

  updateWind();
  updatePlayer();
  checkHazardCollision();

  if (!gameRunning) return;

  updateTemperature();
  checkGemCollection();
  updateEffects();
  drawGame();

  requestAnimationFrame(gameLoop);
}

function startGame() {
  if (currentLevel === 1 && gameEnded) {
    score = 0;
    lives = 3;
  }

  if (currentLevel === 1 && gameMessage.textContent.includes("Level 1 completed")) {
    currentLevel = 2;
    lives = 3;
    timeLeft = 60;
  } else if (gameEnded) {
    currentLevel = 1;
    score = 0;
    lives = 3;
    timeLeft = 60;
  }

  loadLevel(currentLevel);

  particles = [];
  floatingTexts = [];

  heating = false;
  windActive = false;
  windForce = 0;
  windStrength = "Calm";

  lastTimerWarning = 0;
  animationFrame = 0;

  gameRunning = true;
  gameEnded = false;

  gameMessage.textContent =
    `Welcome to Level ${currentLevel}! Collect jade and activate both latches.`;

  startScreen.style.display = "none";
  startButton.textContent = "Start Game";

  updateDashboard();

  if (timerInterval) clearInterval(timerInterval);

  timerInterval = setInterval(() => {
    if (!gameRunning) return;

    timeLeft--;
    updateDashboard();

    if (timeLeft === 10 && lastTimerWarning !== 10) {
      gameMessage.textContent = "Hurry up! Only 10 seconds remaining!";
      lastTimerWarning = 10;
    }

    if (timeLeft === 5 && lastTimerWarning !== 5) {
      gameMessage.textContent = "Final 5 seconds! Complete your mission!";
      lastTimerWarning = 5;
    }

    if (timeLeft <= 0) {
      timeLeft = 0;
      updateDashboard();
      endGame("Time is over! Try again.");
    }
  }, 1000);

  drawGame();
  requestAnimationFrame(gameLoop);
}

function endGame(message) {
  if (gameEnded) return;

  gameRunning = false;
  gameEnded = true;

  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }

  gameMessage.textContent = message;
  startScreen.style.display = "flex";
  startButton.textContent = "Play Again";
}

document.addEventListener("keydown", event => {
  keys[event.key] = true;

  if (event.code === "Space" || event.key.startsWith("Arrow")) {
    event.preventDefault();
  }

  if (event.code === "Space") heating = true;

  if (event.key.toLowerCase() === "e" && !event.repeat) {
    interactWithLatch();
  }
});

document.addEventListener("keyup", event => {
  keys[event.key] = false;

  if (event.code === "Space") heating = false;
});

startButton.addEventListener("click", startGame);

loadLevel(1);
updateDashboard();
drawGame();
