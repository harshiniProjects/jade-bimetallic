
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const startButton = document.getElementById("startButton");

const scoreDisplay = document.getElementById("score");
const highScoreDisplay = document.getElementById("highScore");
const heatValueDisplay = document.getElementById("heatValue");
const heatFill = document.getElementById("heatFill");
const stripStatus = document.getElementById("stripStatus");
const bimetalStrip = document.getElementById("bimetalStrip");

let score = 0;
let highScore = Number(sessionStorage.getItem("jadeHighScore")) || 0;
let gameStarted = false;
let animationFrame = 0;

let temperature = 20;
let heating = false;

const keys = {};

const player = {
    x: 450,
    y: 390,
    speed: 3.5,
    walking: false
};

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
    scoreDisplay.textContent = score;
    highScoreDisplay.textContent = highScore;
    document.getElementById("lives").textContent = "3";
    document.getElementById("level").textContent = "1";
    document.getElementById("timer").textContent = "60";
}

function addPoints(points, x, y, reason) {
    score += points;

    if (score > highScore) {
        highScore = score;
        sessionStorage.setItem("jadeHighScore", highScore);
    }

    scorePopups.push({
        x, y,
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
        roundedRect(p.x + 4, p.y + 8, p.w, p.h, 7, "rgba(0,0,0,0.18)");
        roundedRect(p.x, p.y, p.w, p.h, 7, "#b9b9a8");
        roundedRect(p.x + 5, p.y + 3, p.w - 10, 5, 3, "#e5e5d3");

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

// Bimetallic thermal system
function updateTemperature() {
    if (heating) {
        temperature += 0.65;
    } else {
        temperature -= 0.25;
    }

    temperature = Math.max(0, Math.min(100, temperature));

    heatValueDisplay.textContent = Math.round(temperature);
    heatFill.style.width = temperature + "%";

    let color;
    let status;

    if (temperature < 40) {
        color = "#24a66a";
        status = "Normal – Low Heat";
    } else if (temperature < 75) {
        color = "#e8b83e";
        status = "Warming Up";
    } else {
        color = "#e35b43";
        status = "High Temperature";
    }

    heatFill.style.background = color;
    stripStatus.textContent = status;
    stripStatus.style.color = color;

    // Visual representation of the strip bending as it heats.
    const bend = temperature * 0.12;
    bimetalStrip.style.transform =
        `rotate(${bend}deg) translateY(${temperature * 0.06}px)`;
}

function drawEffects() {
    particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.life--;

        ctx.globalAlpha = p.life / 30;
        ctx.fillStyle = "#baffdf";

        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fill();
    });

    particles = particles.filter(p => p.life > 0);
    ctx.globalAlpha = 1;

    scorePopups.forEach(p => {
        p.y -= 0.7;
        p.life--;

        ctx.globalAlpha = p.life / 55;
        ctx.fillStyle = "#fff7a6";
        ctx.font = "bold 20px Arial";
        ctx.textAlign = "center";
        ctx.fillText(p.text, p.x, p.y);
    });

    scorePopups = scorePopups.filter(p => p.life > 0);
    ctx.globalAlpha = 1;

    if (messageTimer > 0) {
        ctx.fillStyle = "#fff6a5";
        ctx.font = "bold 18px Arial";
        ctx.textAlign = "center";
        ctx.fillText(message, player.x, player.y - 48);
        messageTimer--;
    }
}

function drawProgress() {
    const collected = gems.filter(gem => gem.collected).length;

    roundedRect(15, 15, 190, 42, 10, "rgba(0,50,35,0.8)");

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 16px Arial";
    ctx.textAlign = "left";
    ctx.fillText("Jade Gems: " + collected + " / 5", 28, 42);
}

function drawGame() {
    drawBackground();
    gems.forEach(drawGem);
    drawPlayer();
    drawEffects();
    drawProgress();
}

function gameLoop() {
    if (!gameStarted) return;

    animationFrame++;

    updatePlayer();
    collectGems();
    updateTemperature();

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawGame();

    requestAnimationFrame(gameLoop);
}

function startGame() {
    score = 0;
    temperature = 20;
    heating = false;

    player.x = 450;
    player.y = 390;

    particles = [];
    scorePopups = [];
    message = "";
    messageTimer = 0;

    createGems();
    updateHUD();
    updateTemperature();

    gameStarted = true;

    document.getElementById("startScreen").style.display = "none";

    gameLoop();
}

startButton.addEventListener("click", startGame);

document.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();

    if (key.startsWith("arrow") || key === " ") {
        event.preventDefault();
    }

    keys[key] = true;

    if (key === " ") {
        heating = true;
    }
});

document.addEventListener("keyup", event => {
    const key = event.key.toLowerCase();

    keys[key] = false;

    if (key === " ") {
        heating = false;
    }
});

window.addEventListener("blur", () => {
    Object.keys(keys).forEach(key => keys[key] = false);
    heating = false;
});

createGems();
updateHUD();
updateTemperature();
drawGame();
