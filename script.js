
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const startScreen = document.getElementById("startScreen");
const startButton = document.getElementById("startButton");

let gameStarted = false;

let score = 0;
let lives = 3;
let level = 1;
let timeLeft = 60;

function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);

    gradient.addColorStop(0, "#9bc9a0");
    gradient.addColorStop(1, "#3c8060");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Ground
    ctx.fillStyle = "#285b3c";
    ctx.fillRect(0, 410, canvas.width, 90);

    // Decorative garden path
    ctx.fillStyle = "#b9a879";
    ctx.fillRect(0, 430, canvas.width, 45);

    // Simple garden decorations
    ctx.fillStyle = "#174c32";

    ctx.beginPath();
    ctx.arc(120, 330, 55, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(780, 330, 55, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#8bbd62";
    ctx.fillRect(100, 350, 40, 60);
    ctx.fillRect(760, 350, 40, 60);
}

function drawGameTitle() {
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 30px Arial";
    ctx.textAlign = "center";
    ctx.fillText("JADE IMPERIAL GARDEN", 450, 90);

    ctx.font = "18px Arial";
    ctx.fillText("Your adventure begins here!", 450, 125);
}

function drawPlayer() {
    // Temporary player character
    ctx.fillStyle = "#e5c477";
    ctx.beginPath();
    ctx.arc(450, 360, 20, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#174735";
    ctx.fillRect(435, 380, 30, 40);

    ctx.fillStyle = "#ffffff";
    ctx.font = "12px Arial";
    ctx.textAlign = "center";
    ctx.fillText("Explorer", 450, 345);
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

// Initial preview
drawScene();
updateHUD();
