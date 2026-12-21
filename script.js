
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const startButton = document.getElementById("startButton");

const scoreDisplay = document.getElementById("score");
const highScoreDisplay = document.getElementById("highScore");
const livesDisplay = document.getElementById("lives");
const levelDisplay = document.getElementById("level");
const timerDisplay = document.getElementById("timer");

let score = 0;
let highScore = Number(sessionStorage.getItem("jadeHighScore")) || 0;

let gameStarted = false;
let animationFrame = 0;

const keys = {};

const player = {
    x: 450,
    y: 390,
    speed: 3.5,
    walking: false
};

// Thermal strip settings
let temperature = 25;
const minTemperature = 0;
const maxTemperature = 100;
const targetMin = 70;
const targetMax = 80;

const heatingSpeed = 0.65;
const coolingSpeed = 0.3;

const platforms = [
    { x: 85, y: 350, w: 125, h: 22 },
    { x: 245, y: 320, w: 120, h: 22 },
    { x: 410, y: 345, w: 125, h: 22 },
    { x: 575, y: 310, w: 120, h: 22 },
    { x: 730, y: 350, w: 110, h: 22 }
];

let gems = [];
let particles = [];
let scorePopups = [];

let message = "";
let messageTimer = 0;

function createGems() {
    gems = [
        { x: 130, y: 405, collected: false },
        { x: 285, y: 375, collected: false },
        { x: 460, y: 415, collected: false },
        { x: 625, y: 375, collected: false },
        { x: 790, y: 410, collected: false }
    ];
}

function updateHUD() {
    if (scoreDisplay) scoreDisplay.textContent = score;
    if (highScoreDisplay) highScoreDisplay.textContent = highScore;
    if (livesDisplay) livesDisplay.textContent = "3";
    if (levelDisplay) levelDisplay.textContent = "1";
    if (timerDisplay) timerDisplay.textContent = "60";
}

function addPoints(points, x, y, reason) {
    score += points;

    if (score > highScore) {
        highScore = score;
        sessionStorage.setItem("jadeHighScore", highScore);
    }

    scorePopups.push({
        x,
        y,
        text: "+" + points,
        life: 55
    });

    message = reason;
    messageTimer = 50;

    updateHUD();
}

function roundedRect(x, y, w, h, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
}

// ---------------- BACKGROUND ----------------

function drawCloud(x, y) {
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.arc(x + 25, y - 10, 28, 0, Math.PI * 2);
    ctx.arc(x + 52, y, 21, 0, Math.PI * 2);
    ctx.fill();
}

function drawPalace() {
    roundedRect(335, 165, 230, 125, 8, "#f3d7a1");

    ctx.fillStyle = "#087f62";
    ctx.beginPath();
    ctx.moveTo(310, 170);
    ctx.lineTo(450, 105);
    ctx.lineTo(590, 170);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#075e4b";
    ctx.fillRect(325, 165, 250, 12);

    for (let x = 365; x <= 535; x += 55) {
        roundedRect(x, 185, 15, 105, 3, "#fff0c9");
    }

    roundedRect(425, 215, 50, 75, 5, "#75452c");
    roundedRect(350, 195, 25, 30, 4, "#8ed9df");
    roundedRect(525, 195, 25, 30, 4, "#8ed9df");
}

function drawTree(x, y) {
    ctx.fillStyle = "#80502e";
    ctx.fillRect(x - 8, y, 16, 65);

    ctx.fillStyle = "#26794b";
    ctx.beginPath();
    ctx.arc(x, y - 15, 32, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#43a765";
    ctx.beginPath();
    ctx.arc(x - 15, y - 30, 20, 0, Math.PI * 2);
    ctx.arc(x + 15, y - 28, 21, 0, Math.PI * 2);
    ctx.fill();
}

function drawPlatforms() {
    platforms.forEach(p => {
        roundedRect(
            p.x + 4, p.y + 8,
            p.w, p.h, 7,
            "rgba(0,0,0,0.18)"
        );

        roundedRect(p.x, p.y, p.w, p.h, 7, "#b9b9a8");

        roundedRect(
            p.x + 5, p.y + 3,
            p.w - 10, 5, 3,
            "#e5e5d3"
        );

        ctx.fillStyle = "#5c9b5d";
        ctx.fillRect(p.x + 15, p.y + 16, 22, 4);
    });
}

function drawBackground() {
    const sky = ctx.createLinearGradient(0, 0, 0, 500);
    sky.addColorStop(0, "#9be7ed");
    sky.addColorStop(1, "#e3f8d5");

    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 900, 500);

    ctx.fillStyle = "#ffe58a";
    ctx.beginPath();
    ctx.arc(760, 85, 42, 0, Math.PI * 2);
    ctx.fill();

    drawCloud(140, 85);
    drawCloud(430, 65);
    drawCloud(610, 125);

    ctx.fillStyle = "#8ac5a1";
    ctx.beginPath();
    ctx.moveTo(0, 280);
    ctx.lineTo(170, 110);
    ctx.lineTo(340, 280);
    ctx.lineTo(480, 135);
    ctx.lineTo(650, 280);
    ctx.lineTo(790, 120);
    ctx.lineTo(900, 260);
    ctx.lineTo(900, 500);
    ctx.lineTo(0, 500);
    ctx.fill();

    drawPalace();

    drawTree(55, 300);
    drawTree(845, 300);
    drawTree(760, 285);
    drawTree(155, 285);

    ctx.fillStyle = "#4c9b5d";
    ctx.fillRect(0, 300, 900, 200);

    ctx.fillStyle = "#75b96a";
    ctx.fillRect(0, 300, 900, 18);

    ctx.fillStyle = "#b7a68b";
    ctx.fillRect(0, 430, 900, 30);

    drawPlatforms();
}

// ---------------- PLAYER ----------------

function drawPlayer() {
    ctx.save();
    ctx.translate(player.x, player.y);

    const swing = player.walking
        ? Math.sin(animationFrame * 0.18) * 5
        : Math.sin(animationFrame * 0.04) * 1.5;

    ctx.fillStyle = "rgba(0,0,0,0.2)";
    ctx.beginPath();
    ctx.ellipse(0, 24, 22, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#384c38";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(-7, 8);
    ctx.lineTo(-9 + swing, 22);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(7, 8);
    ctx.lineTo(9 - swing, 22);
    ctx.stroke();

    ctx.fillStyle = "#49352a";
    ctx.fillRect(-17 + swing, 19, 15, 7);
    ctx.fillRect(3 - swing, 19, 15, 7);

    roundedRect(-15, -19, 30, 31, 8, "#2f9b62");
    roundedRect(-22, -15, 10, 23, 4, "#9a6138");

    ctx.strokeStyle = "#e5ae7c";
    ctx.lineWidth = 6;

    ctx.beginPath();
    ctx.moveTo(-13, -12);
    ctx.lineTo(-20 - swing, 3);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(13, -12);
    ctx.lineTo(20 + swing, 3);
    ctx.stroke();

    ctx.fillStyle = "#e8b889";
    ctx.beginPath();
    ctx.arc(0, -29, 13, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#49301f";
    ctx.beginPath();
    ctx.arc(0, -35, 13, Math.PI, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#d8a843";
    ctx.fillRect(-16, -43, 32, 5);
    ctx.fillRect(-9, -52, 18, 10);

    ctx.fillStyle = "#30251e";
    ctx.beginPath();
    ctx.arc(-5, -29, 1.5, 0, Math.PI * 2);
    ctx.arc(5, -29, 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

function updatePlayer() {
    let dx = 0;
    let dy = 0;

    if (keys["arrowleft"] || keys["a"]) dx--;
    if (keys["arrowright"] || keys["d"]) dx++;
    if (keys["arrowup"] || keys["w"]) dy--;
    if (keys["arrowdown"] || keys["s"]) dy++;

    player.walking = dx !== 0 || dy !== 0;

    if (dx && dy) {
        dx *= 0.707;
        dy *= 0.707;
    }

    player.x += dx * player.speed;
    player.y += dy * player.speed;

    player.x = Math.max(25, Math.min(875, player.x));
    player.y = Math.max(345, Math.min(440, player.y));
}

// ---------------- JADE GEMS ----------------

function drawGem(gem) {
    if (gem.collected) return;

    const pulse = 1 + Math.sin(animationFrame * 0.08 + gem.x) * 0.12;

    ctx.save();
    ctx.translate(gem.x, gem.y);
    ctx.scale(pulse, pulse);

    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 25);
    glow.addColorStop(0, "rgba(80,255,190,0.55)");
    glow.addColorStop(1, "rgba(80,255,190,0)");

    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 25, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#00b982";
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.lineTo(12, -4);
    ctx.lineTo(8, 11);
    ctx.lineTo(-8, 11);
    ctx.lineTo(-12, -4);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#aaffdf";
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(5, -3);
    ctx.lineTo(0, 5);
    ctx.lineTo(-4, -3);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
}

function collectGems() {
    gems.forEach(gem => {
        if (gem.collected) return;

        const dx = player.x - gem.x;
        const dy = player.y - gem.y;

        if (Math.sqrt(dx * dx + dy * dy) < 27) {
            gem.collected = true;

            addPoints(100, gem.x, gem.y - 20, "JADE COLLECTED!");
            createParticles(gem.x, gem.y);
        }
    });
}

// ---------------- THERMAL STRIP ----------------

function updateTemperature() {
    if (keys[" "]) {
        temperature += heatingSpeed;
    } else {
        temperature -= coolingSpeed;
    }

    temperature = Math.max(
        minTemperature,
        Math.min(maxTemperature, temperature)
    );
}

function drawThermalMeter() {
    const x = 650;
    const y = 15;
    const width = 230;

    // Panel background
    roundedRect(
        x, y, width, 115, 12,
        "rgba(0,45,35,0.88)"
    );

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 15px Arial";
    ctx.textAlign = "left";
    ctx.fillText("🌡️ THERMAL STRIP", x + 13, y + 23);

    // Temperature number
    ctx.font = "bold 23px Arial";
    ctx.fillStyle = "#fff4a3";
    ctx.fillText(
        Math.round(temperature) + "°C",
        x + 13,
        y + 52
    );

    // Heat bar
    const barX = x + 13;
    const barY = y + 65;
    const barWidth = 200;
    const barHeight = 13;

    roundedRect(
        barX, barY, barWidth, barHeight, 6,
        "#40564d"
    );

    // Target zone: 70°C to 80°C
    ctx.fillStyle = "#a7e8a0";

    ctx.fillRect(
        barX + barWidth * 0.7,
        barY,
        barWidth * 0.1,
        barHeight
    );

    // Current temperature fill
    const fillWidth = barWidth * (temperature / 100);

    let heatColor = "#39c98b";

    if (temperature >= 50) heatColor = "#ffb347";
    if (temperature >= 80) heatColor = "#ff654f";

    roundedRect(
        barX, barY,
        fillWidth, barHeight, 6,
        heatColor
    );

    // Temperature target text
    ctx.font = "11px Arial";
    ctx.fillStyle = "#d9ffe7";
    ctx.fillText("TARGET: 70°C - 80°C", x + 13, y + 98);

    // Status
    ctx.textAlign = "right";
    ctx.font = "bold 11px Arial";

    if (temperature >= targetMin && temperature <= targetMax) {
        ctx.fillStyle = "#9dffad";
        ctx.fillText("TARGET ZONE!", x + 215, y + 98);
    } else if (temperature < targetMin) {
        ctx.fillStyle = "#ffffff";
        ctx.fillText("HEATING...", x + 215, y + 98);
    } else {
        ctx.fillStyle = "#ffb7a9";
        ctx.fillText("TOO HOT!", x + 215, y + 98);
    }

    ctx.textAlign = "left";
}

// Visual representation of two joined metals.
// This is a simplified animation, not a physical simulation.
function drawBimetallicStrip() {
    const centerX = 450;
    const centerY = 250;

    const bend = (temperature / 100) * 32;

    ctx.save();
    ctx.translate(centerX, centerY);

    // Strip shadow
    ctx.strokeStyle = "rgba(0,0,0,0.2)";
    ctx.lineWidth = 18;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(-85, 0);
    ctx.quadraticCurveTo(0, bend + 7, 85, 0);
    ctx.stroke();

    // First metal layer
    ctx.strokeStyle = "#d6dce1";
    ctx.lineWidth = 12;

    ctx.beginPath();
    ctx.moveTo(-85, 0);
    ctx.quadraticCurveTo(0, bend, 85, 0);
    ctx.stroke();

    // Second metal layer
    ctx.strokeStyle = "#c78a43";
    ctx.lineWidth = 6;

    ctx.beginPath();
    ctx.moveTo(-85, 8);
    ctx.quadraticCurveTo(0, bend + 8, 85, 8);
    ctx.stroke();

    // End points
    ctx.fillStyle = "#f0d08a";
    ctx.beginPath();
    ctx.arc(-85, 0, 7, 0, Math.PI * 2);
    ctx.arc(85, 0, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Labels
    ctx.textAlign = "center";
    ctx.font = "bold 13px Arial";
    ctx.fillStyle = "#ffffff";

    ctx.fillText("BIMETALLIC STRIP", centerX, centerY + 65);

    ctx.font = "11px Arial";
    ctx.fillText("Two joined metal layers", centerX, centerY + 83);

    ctx.textAlign = "left";
}

function drawHeatInstructions() {
    roundedRect(
        325, 455, 250, 32, 8,
        "rgba(0,50,35,0.85)"
    );

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 13px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        "HOLD SPACE TO HEAT • RELEASE TO COOL",
        450,
        476
    );

    ctx.textAlign = "left";
}

// ---------------- PARTICLES AND EFFECTS ----------------

function createParticles(x, y) {
    for (let i = 0; i < 12; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1 + Math.random() * 2;

        particles.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 30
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

    scorePopups.forEach(p => {
        p.y -= 0.7;
        p.life--;
    });

    scorePopups = scorePopups.filter(p => p.life > 0);

    if (messageTimer > 0) messageTimer--;
}

function drawEffects() {
    particles.forEach(p => {
        ctx.globalAlpha = p.life / 30;
        ctx.fillStyle = "#baffdf";

        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fill();
    });

    ctx.globalAlpha = 1;

    scorePopups.forEach(p => {
        ctx.globalAlpha = p.life / 55;
        ctx.fillStyle = "#fff7a6";
        ctx.font = "bold 20px Arial";
        ctx.textAlign = "center";
        ctx.fillText(p.text, p.x, p.y);
    });

    ctx.globalAlpha = 1;

    if (messageTimer > 0) {
        ctx.fillStyle = "#fff6a5";
        ctx.font = "bold 18px Arial";
        ctx.textAlign = "center";
        ctx.fillText(message, player.x, player.y - 48);
    }

    ctx.textAlign = "left";
}

// ---------------- GAME DISPLAY ----------------

function drawProgress() {
    const collected = gems.filter(gem => gem.collected).length;

    roundedRect(
        15, 15, 190, 42, 10,
        "rgba(0,50,35,0.8)"
    );

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 16px Arial";
    ctx.fillText("Jade Gems: " + collected + " / 5", 28, 42);
}

function drawGame() {
    drawBackground();

    gems.forEach(drawGem);

    drawBimetallicStrip();
    drawPlayer();

    drawEffects();
    drawProgress();
    drawThermalMeter();
    drawHeatInstructions();
}

// ---------------- GAME LOOP ----------------

function gameLoop() {
    if (!gameStarted) return;

    animationFrame++;

    updatePlayer();
    updateTemperature();
    collectGems();
    updateEffects();

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawGame();

    requestAnimationFrame(gameLoop);
}

// ---------------- START GAME ----------------

function startGame() {
    score = 0;
    temperature = 25;

    player.x = 450;
    player.y = 390;

    particles = [];
    scorePopups = [];

    message = "";
    messageTimer = 0;

    createGems();
    updateHUD();

    gameStarted = true;

    const overlay = document.getElementById("startScreen");

    if (overlay) {
        overlay.style.display = "none";
    }

    gameLoop();
}

if (startButton) {
    startButton.addEventListener("click", startGame);
}

// Keyboard controls
document.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();

    if (key.startsWith("arrow") || key === " ") {
        event.preventDefault();
    }

    keys[key] = true;
});

document.addEventListener("keyup", event => {
    keys[event.key.toLowerCase()] = false;
});

window.addEventListener("blur", () => {
    Object.keys(keys).forEach(key => {
        keys[key] = false;
    });
});

// Initial screen
createGems();
updateHUD();
drawGame();
