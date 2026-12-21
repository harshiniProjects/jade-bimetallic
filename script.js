
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const startScreen = document.getElementById("startScreen");
const startButton = document.getElementById("startButton");

let gameStarted = false;

let score = 0;
let lives = 3;
let level = 1;
let timeLeft = 60;

let animationFrame = 0;

const player = {
    x: 450,
    y: 365,
    walking: false
};

// Clouds
function drawCloud(x, y) {
    ctx.fillStyle = "#f1f8e9";
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.arc(x + 25, y - 10, 28, 0, Math.PI * 2);
    ctx.arc(x + 55, y, 22, 0, Math.PI * 2);
    ctx.fill();
}

// Mountains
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

// Palace
function drawPalace() {
    ctx.fillStyle = "#b6a16c";
    ctx.fillRect(320, 190, 260, 105);

    ctx.fillStyle = "#245c43";
    ctx.beginPath();
    ctx.moveTo(290, 195);
    ctx.lineTo(450, 115);
    ctx.lineTo(610, 195);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#d9c27c";
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.fillStyle = "#734c35";
    for (let x = 345; x <= 555; x += 52) {
        ctx.fillRect(x, 195, 13, 100);
    }

    ctx.fillStyle = "#e8d79b";
    for (let x = 365; x <= 520; x += 52) {
        ctx.fillRect(x, 220, 25, 35);
    }

    ctx.fillStyle = "#4c3027";
    ctx.fillRect(420, 245, 60, 50);
}

// Trees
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

// Flowers
function drawFlower(x, y) {
    const colors = ["#f3b6c5", "#f6d978", "#e7a5ed"];
    ctx.fillStyle = colors[Math.floor(x / 20) % colors.length];

    for (let i = 0; i < 5; i++) {
        const angle = i * Math.PI * 2 / 5;

        ctx.beginPath();
        ctx.arc(
            x + Math.cos(angle) * 7,
            y + Math.sin(angle) * 7,
            5, 0, Math.PI * 2
        );
        ctx.fill();
    }

    ctx.fillStyle = "#e7c84d";
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
}

// Bushes
function drawBush(x, y) {
    ctx.fillStyle = "#21633d";
    ctx.beginPath();
    ctx.arc(x, y, 30, 0, Math.PI * 2);
    ctx.arc(x + 25, y - 10, 25, 0, Math.PI * 2);
    ctx.arc(x + 50, y, 30, 0, Math.PI * 2);
    ctx.fill();
}

// Path
function drawPathway() {
    ctx.fillStyle = "#b8a77b";
    ctx.fillRect(0, 405, 900, 95);

    ctx.fillStyle = "#d2c29a";
    for (let x = 0; x < 900; x += 105) {
        ctx.fillRect(x + 5, 420, 90, 28);
        ctx.fillRect(x + 35, 458, 80, 25);
    }
}

// Background
function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, 500);
    gradient.addColorStop(0, "#a8d9db");
    gradient.addColorStop(1, "#e0edbd");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 900, 500);

    ctx.fillStyle = "#fff1a8";
    ctx.beginPath();
    ctx.arc(770, 75, 38, 0, Math.PI * 2);
    ctx.fill();

    drawCloud(100, 80);
    drawCloud(650, 125);
    drawMountains();
    drawPalace();

    drawTree(100, 280, 1.1);
    drawTree(800, 285, 1.1);
    drawTree(220, 300, 0.7);
    drawTree(690, 300, 0.7);

    ctx.fillStyle = "#4b965c";
    ctx.fillRect(0, 320, 900, 180);

    drawBush(40, 375);
    drawBush(740, 375);
    drawBush(850, 380);

    drawPathway();

    for (let x = 30; x < 900; x += 65) {
        drawFlower(x, 395);
    }
}

// Explorer shadow
function drawPlayerShadow() {
    ctx.fillStyle = "#25452d66";
    ctx.beginPath();
    ctx.ellipse(player.x, player.y + 46, 24, 7, 0, 0, Math.PI * 2);
    ctx.fill();
}

// Animated explorer character
function drawPlayer() {
    const swing = player.walking
        ? Math.sin(animationFrame * 0.18) * 9
        : Math.sin(animationFrame * 0.05) * 2;

    const bounce = player.walking
        ? Math.abs(Math.sin(animationFrame * 0.18)) * 3
        : Math.sin(animationFrame * 0.05) * 2;

    const x = player.x;
    const y = player.y - bounce;

    drawPlayerShadow();

    ctx.save();
    ctx.translate(x, y);

    // Backpack
    ctx.fillStyle = "#70472c";
    ctx.fillRect(-19, -23, 12, 32);

    ctx.fillStyle = "#9a673a";
    ctx.fillRect(-20, -19, 13, 7);

    // Legs
    ctx.strokeStyle = "#473529";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(-8, 24);
    ctx.lineTo(-9 + swing, 42);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(8, 24);
    ctx.lineTo(9 - swing, 42);
    ctx.stroke();

    // Shoes
    ctx.fillStyle = "#503526";
    ctx.beginPath();
    ctx.ellipse(-9 + swing, 44, 9, 5, 0, 0, Math.PI * 2);
    ctx.ellipse(9 - swing, 44, 9, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Arms
    ctx.strokeStyle = "#e8c18c";
    ctx.lineWidth = 7;

    ctx.beginPath();
    ctx.moveTo(-15, -12);
    ctx.lineTo(-23 + swing, 7);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(15, -12);
    ctx.lineTo(23 - swing, 7);
    ctx.stroke();

    // Body
    ctx.fillStyle = "#24734c";
    ctx.beginPath();
    ctx.roundRect(-16, -24, 32, 49, 8);
    ctx.fill();

    // Shirt belt
    ctx.fillStyle = "#d6b46c";
    ctx.fillRect(-15, 7, 30, 5);

    // Neck
    ctx.fillStyle = "#e8c18c";
    ctx.fillRect(-6, -30, 12, 10);

    // Face
    ctx.fillStyle = "#e8c18c";
    ctx.beginPath();
    ctx.arc(0, -39, 19, 0, Math.PI * 2);
    ctx.fill();

    // Hair
    ctx.fillStyle = "#4c3021";
    ctx.beginPath();
    ctx.arc(0, -45, 19, Math.PI, Math.PI * 2);
    ctx.fill();

    ctx.fillRect(-18, -45, 8, 9);

    // Eyes
    ctx.fillStyle = "#29231d";
    ctx.beginPath();
    ctx.arc(-7, -39, 2, 0, Math.PI * 2);
    ctx.arc(7, -39, 2, 0, Math.PI * 2);
    ctx.fill();

    // Smile
    ctx.strokeStyle = "#87533d";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, -34, 5, 0.15, Math.PI - 0.15);
    ctx.stroke();

    // Explorer hat
    ctx.fillStyle = "#d2ad5e";
    ctx.beginPath();
    ctx.ellipse(0, -56, 25, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#9b7439";
    ctx.fillRect(-14, -68, 28, 13);

    ctx.fillStyle = "#3b7548";
    ctx.fillRect(-14, -59, 28, 4);

    ctx.restore();
}

// Title
function drawGameTitle() {
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 25px Arial";
    ctx.textAlign = "center";
    ctx.shadowColor = "#174735";
    ctx.shadowBlur = 5;

    ctx.fillText("JADE IMPERIAL GARDEN", 450, 45);

    ctx.shadowBlur = 0;
}

// Render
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

function animate() {
    animationFrame++;
    drawScene();
    requestAnimationFrame(animate);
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
    animate();
}

startButton.addEventListener("click", startGame);

// Initial preview
drawScene();
updateHUD();
