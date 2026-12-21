
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const startScreen = document.getElementById("startScreen");
const startButton = document.getElementById("startButton");

let gameStarted = false;

let score = 0;
let lives = 3;
let level = 1;
let timeLeft = 60;

// Draw mountains
function drawMountains() {
    ctx.fillStyle = "#779b83";

    ctx.beginPath();
    ctx.moveTo(0, 280);
    ctx.lineTo(160, 100);
    ctx.lineTo(310, 280);
    ctx.fill();

    ctx.fillStyle = "#628a72";

    ctx.beginPath();
    ctx.moveTo(220, 280);
    ctx.lineTo(440, 80);
    ctx.lineTo(650, 280);
    ctx.fill();

    ctx.fillStyle = "#85a98c";

    ctx.beginPath();
    ctx.moveTo(580, 280);
    ctx.lineTo(760, 120);
    ctx.lineTo(950, 280);
    ctx.fill();
}

// Draw clouds
function drawCloud(x, y) {
    ctx.fillStyle = "#f1f8e9";

    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.arc(x + 25, y - 10, 28, 0, Math.PI * 2);
    ctx.arc(x + 55, y, 22, 0, Math.PI * 2);
    ctx.fill();
}

// Draw palace
function drawPalace() {
    // Main building
    ctx.fillStyle = "#b6a16c";
    ctx.fillRect(320, 190, 260, 105);

    // Palace roof
    ctx.fillStyle = "#245c43";

    ctx.beginPath();
    ctx.moveTo(290, 195);
    ctx.lineTo(450, 115);
    ctx.lineTo(610, 195);
    ctx.closePath();
    ctx.fill();

    // Roof decoration
    ctx.strokeStyle = "#d9c27c";
    ctx.lineWidth = 5;
    ctx.stroke();

    // Roof top
    ctx.fillStyle = "#d7bd75";
    ctx.fillRect(435, 108, 30, 12);

    // Palace columns
    ctx.fillStyle = "#734c35";

    for (let x = 345; x <= 555; x += 52) {
        ctx.fillRect(x, 195, 13, 100);
    }

    // Windows
    ctx.fillStyle = "#e8d79b";

    for (let x = 365; x <= 520; x += 52) {
        ctx.fillRect(x, 220, 25, 35);
    }

    // Palace entrance
    ctx.fillStyle = "#4c3027";
    ctx.fillRect(420, 245, 60, 50);
}

// Draw tree
function drawTree(x, y, size) {
    ctx.fillStyle = "#795438";
    ctx.fillRect(x - 9 * size, y, 18 * size, 80 * size);

    ctx.fillStyle = "#174f38";

    ctx.beginPath();
    ctx.arc(x, y, 42 * size, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#3c8b53";

    ctx.beginPath();
    ctx.arc(x - 20 * size, y - 15 * size, 27 * size, 0, Math.PI * 2);
    ctx.arc(x + 20 * size, y - 18 * size, 25 * size, 0, Math.PI * 2);
    ctx.fill();
}

// Draw flowers
function drawFlower(x, y) {
    const colors = ["#f3b6c5", "#f6d978", "#e7a5ed"];

    ctx.fillStyle = colors[Math.floor(x / 20) % colors.length];

    for (let i = 0; i < 5; i++) {
        const angle = i * Math.PI * 2 / 5;

        ctx.beginPath();
        ctx.arc(
            x + Math.cos(angle) * 7,
            y + Math.sin(angle) * 7,
            5,
            0,
            Math.PI * 2
        );
        ctx.fill();
    }

    ctx.fillStyle = "#e7c84d";
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
}

// Draw stone pathway
function drawPathway() {
    ctx.fillStyle = "#b8a77b";
    ctx.fillRect(0, 405, 900, 95);

    ctx.fillStyle = "#d2c29a";

    for (let x = 0; x < 900; x += 105) {
        ctx.fillRect(x + 5, 420, 90, 28);
        ctx.fillRect(x + 35, 458, 80, 25);
    }

    ctx.strokeStyle = "#95845e";
    ctx.lineWidth = 2;

    for (let x = 0; x < 900; x += 105) {
        ctx.strokeRect(x + 5, 420, 90, 28);
    }
}

// Draw garden bushes
function drawBush(x, y) {
    ctx.fillStyle = "#21633d";

    ctx.beginPath();
    ctx.arc(x, y, 30, 0, Math.PI * 2);
    ctx.arc(x + 25, y - 10, 25, 0, Math.PI * 2);
    ctx.arc(x + 50, y, 30, 0, Math.PI * 2);
    ctx.fill();
}

// Complete background
function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, 500);

    gradient.addColorStop(0, "#a8d9db");
    gradient.addColorStop(1, "#e0edbd");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 900, 500);

    // Sun
    ctx.fillStyle = "#fff1a8";
    ctx.beginPath();
    ctx.arc(770, 75, 38, 0, Math.PI * 2);
    ctx.fill();

    // Clouds
    drawCloud(100, 80);
    drawCloud(650, 125);

    // Mountain scenery
    drawMountains();

    // Palace
    drawPalace();

    // Trees
    drawTree(100, 280, 1.1);
    drawTree(800, 285, 1.1);
    drawTree(220, 300, 0.7);
    drawTree(690, 300, 0.7);

    // Garden ground
    ctx.fillStyle = "#4b965c";
    ctx.fillRect(0, 320, 900, 180);

    // Bushes
    drawBush(40, 375);
    drawBush(740, 375);
    drawBush(850, 380);

    // Stone path
    drawPathway();

    // Flowers
    for (let x = 30; x < 900; x += 65) {
        drawFlower(x, 395);
    }
}

// Temporary player
function drawPlayer() {
    // Head
    ctx.fillStyle = "#e8c18c";

    ctx.beginPath();
    ctx.arc(450, 360, 20, 0, Math.PI * 2);
    ctx.fill();

    // Body
    ctx.fillStyle = "#174735";
    ctx.fillRect(435, 380, 30, 40);

    // Eyes
    ctx.fillStyle = "#252525";
    ctx.fillRect(442, 355, 4, 4);
    ctx.fillRect(454, 355, 4, 4);

    // Player label
    ctx.fillStyle = "#ffffff";
    ctx.font = "12px Arial";
    ctx.textAlign = "center";
    ctx.fillText("Explorer", 450, 335);
}

function drawGameTitle() {
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 25px Arial";
    ctx.textAlign = "center";

    ctx.shadowColor = "#174735";
    ctx.shadowBlur = 5;

    ctx.fillText("JADE IMPERIAL GARDEN", 450, 45);

    ctx.shadowBlur = 0;
}

function drawScene() {
    drawBackground();
    drawGameTitle();
    drawPlayer();
}

function updateHUD() {
    document.getElementById("score").textContent = score;
    document.getElementById("lives").textContent = lives;
    document.getElementById("level").textContent = level;
    document.getElementById("timer").textContent = timeLeft;
}

function startGame() {
    if (gameStarted) return;

    gameStarted = true;

    startScreen.style.display = "none";

    score = 0;
    lives = 3;
    level = 1;
    timeLeft = 60;

    updateHUD();
    drawScene();
}

startButton.addEventListener("click", startGame);

// Initial scene
drawScene();
updateHUD();
