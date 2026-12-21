
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const startButton = document.getElementById("startButton");
const scoreDisplay = document.getElementById("score");
const livesDisplay = document.getElementById("lives");
const levelDisplay = document.getElementById("level");
const timerDisplay = document.getElementById("timer");

let score = 0;
let gameStarted = false;
let animationFrame = 0;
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

// Jade collectibles
let gems = [];

function createGems() {
    gems = [
        { x: 130, y: 405, collected: false },
        { x: 285, y: 375, collected: false },
        { x: 460, y: 415, collected: false },
        { x: 625, y: 375, collected: false },
        { x: 790, y: 410, collected: false }
    ];
}

let particles = [];
let message = "";
let messageTimer = 0;

function updateHUD() {
    if (scoreDisplay) scoreDisplay.textContent = score;
    if (livesDisplay) livesDisplay.textContent = "3";
    if (levelDisplay) levelDisplay.textContent = "1";
    if (timerDisplay) timerDisplay.textContent = "60";
}

function roundedRect(x, y, w, h, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
}

function drawBackground() {
    // Sky
    const sky = ctx.createLinearGradient(0, 0, 0, 500);
    sky.addColorStop(0, "#9be7ed");
    sky.addColorStop(1, "#e3f8d5");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 900, 500);

    // Sun
    ctx.fillStyle = "#ffe58a";
    ctx.beginPath();
    ctx.arc(760, 85, 42, 0, Math.PI * 2);
    ctx.fill();

    // Clouds
    drawCloud(140, 85);
    drawCloud(430, 65);
    drawCloud(610, 125);

    // Mountains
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
    ctx.closePath();
    ctx.fill();

    // Palace
    drawPalace();

    // Garden trees
    drawTree(55, 300);
    drawTree(845, 300);
    drawTree(760, 285);
    drawTree(155, 285);

    // Ground
    ctx.fillStyle = "#4c9b5d";
    ctx.fillRect(0, 300, 900, 200);

    ctx.fillStyle = "#75b96a";
    ctx.fillRect(0, 300, 900, 18);

    // Grass details
    for (let i = 0; i < 45; i++) {
        const x = (i * 83) % 900;
        const y = 325 + (i * 29) % 155;
        ctx.fillStyle = "#36834c";
        ctx.fillRect(x, y, 3, 8);
    }

    drawBridge();
    drawPlatforms();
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
    // Main building
    roundedRect(335, 165, 230, 125, 8, "#f3d7a1");

    // Roof
    ctx.fillStyle = "#087f62";
    ctx.beginPath();
    ctx.moveTo(310, 170);
    ctx.lineTo(450, 105);
    ctx.lineTo(590, 170);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#075e4b";
    ctx.fillRect(325, 165, 250, 12);

    // Columns
    for (let x = 365; x <= 535; x += 55) {
        roundedRect(x, 185, 15, 105, 3, "#fff0c9");
    }

    // Door
    roundedRect(425, 215, 50, 75, 5, "#75452c");
    ctx.fillStyle = "#f8d46a";
    ctx.beginPath();
    ctx.arc(465, 253, 3, 0, Math.PI * 2);
    ctx.fill();

    // Windows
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

function drawBridge() {
    ctx.fillStyle = "#b7a68b";
    ctx.fillRect(0, 430, 900, 30);

    ctx.fillStyle = "#8b7962";
    for (let x = 0; x < 900; x += 55) {
        ctx.fillRect(x, 430, 4, 30);
    }
}

function drawPlatforms() {
    platforms.forEach(p => {
        // Shadow
        roundedRect(p.x + 4, p.y + 8, p.w, p.h, 7, "rgba(0,0,0,0.18)");

        // Stone
        roundedRect(p.x, p.y, p.w, p.h, 7, "#b9b9a8");

        // Top highlight
        roundedRect(p.x + 5, p.y + 3, p.w - 10, 5, 3, "#e5e5d3");

        // Moss
        ctx.fillStyle = "#5c9b5d";
        ctx.fillRect(p.x + 15, p.y + 16, 22, 4);
        ctx.fillRect(p.x + p.w - 35, p.y + 16, 18, 4);
    });
}

function drawPlayer() {
    ctx.save();
    ctx.translate(player.x, player.y);

    const swing = player.walking
        ? Math.sin(animationFrame * 0.18) * 5
        : Math.sin(animationFrame * 0.04) * 1.5;

    // Shadow
    ctx.fillStyle = "rgba(0,0,0,0.2)";
    ctx.beginPath();
    ctx.ellipse(0, 24, 22, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs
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

    // Shoes
    ctx.fillStyle = "#49352a";
    ctx.fillRect(-17 + swing, 19, 15, 7);
    ctx.fillRect(3 - swing, 19, 15, 7);

    // Body
    roundedRect(-15, -19, 30, 31, 8, "#2f9b62");

    // Backpack
    roundedRect(-22, -15, 10, 23, 4, "#9a6138");

    // Arms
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

    // Head
    ctx.fillStyle = "#e8b889";
    ctx.beginPath();
    ctx.arc(0, -29, 13, 0, Math.PI * 2);
    ctx.fill();

    // Hair
    ctx.fillStyle = "#49301f";
    ctx.beginPath();
    ctx.arc(0, -35, 13, Math.PI, Math.PI * 2);
    ctx.fill();

    // Hat
    ctx.fillStyle = "#d8a843";
    ctx.fillRect(-16, -43, 32, 5);
    ctx.fillRect(-9, -52, 18, 10);

    // Eyes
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

    // Glow
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 25);
    glow.addColorStop(0, "rgba(80,255,190,0.55)");
    glow.addColorStop(1, "rgba(80,255,190,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 25, 0, Math.PI * 2);
    ctx.fill();

    // Gem body
    ctx.fillStyle = "#00b982";
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.lineTo(12, -4);
    ctx.lineTo(8, 11);
    ctx.lineTo(-8, 11);
    ctx.lineTo(-12, -4);
    ctx.closePath();
    ctx.fill();

    // Gem shine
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

function updateParticles() {
    particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.life--;
    });

    particles = particles.filter(p => p.life > 0);
}

function drawParticles() {
    particles.forEach(p => {
        ctx.globalAlpha = p.life / 30;
        ctx.fillStyle = "#baffdf";
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fill();
    });

    ctx.globalAlpha = 1;
}

function updatePlayer() {
    let dx = 0;
    let dy = 0;

    if (keys["ArrowLeft"] || keys["a"]) dx -= 1;
    if (keys["ArrowRight"] || keys["d"]) dx += 1;
    if (keys["ArrowUp"] || keys["w"]) dy -= 1;
    if (keys["ArrowDown"] || keys["s"]) dy += 1;

    player.walking = dx !== 0 || dy !== 0;

    if (dx !== 0 && dy !== 0) {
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
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 27) {
            gem.collected = true;
            score += 100;
            updateHUD();

            message = "+100 JADE!";
            messageTimer = 55;

            createParticles(gem.x, gem.y);
        }
    });
}

function drawMessage() {
    if (messageTimer > 0) {
        ctx.save();
        ctx.font = "bold 22px Arial";
        ctx.textAlign = "center";
        ctx.fillStyle = "#fff6a5";
        ctx.shadowColor = "#087f62";
        ctx.shadowBlur = 10;
        ctx.fillText(message, player.x, player.y - 42);
        ctx.restore();

        messageTimer--;
    }
}

function drawGame() {
    drawBackground();

    gems.forEach(drawGem);

    drawPlayer();
    drawParticles();
    drawMessage();

    // Gem collection progress
    const collected = gems.filter(gem => gem.collected).length;

    ctx.fillStyle = "rgba(0, 50, 35, 0.75)";
    roundedRect(15, 15, 190, 42, 10, "rgba(0, 50, 35, 0.75)");

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 16px Arial";
    ctx.textAlign = "left";
    ctx.fillText("Jade Gems: " + collected + " / " + gems.length, 28, 42);
}

function gameLoop() {
    if (!gameStarted) return;

    animationFrame++;

    updatePlayer();
    collectGems();
    updateParticles();

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawGame();

    requestAnimationFrame(gameLoop);
}

function startGame() {
    score = 0;
    player.x = 450;
    player.y = 390;
    animationFrame = 0;
    particles = [];
    message = "";
    messageTimer = 0;

    createGems();
    updateHUD();

    gameStarted = true;

    const overlay = document.getElementById("startScreen");
    if (overlay) overlay.style.display = "none";

    gameLoop();
}

if (startButton) {
    startButton.addEventListener("click", startGame);
}

document.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();

    if (
        ["arrowleft", "arrowright", "arrowup", "arrowdown", " "].includes(key)
    ) {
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
