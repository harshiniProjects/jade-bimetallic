
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const $ = id => document.getElementById(id);

const scoreElement = $("score");
const highScoreElement = $("highScore");
const livesElement = $("lives");
const timerElement = $("timer");
const levelElement = $("level");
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
let nextLevelReady = false;
let levelCompletionTriggered = false;

let timerInterval = null;
let animationFrame = 0;
let heating = false;

let windActive = false;
let windDirection = 1;
let windForce = 0;
let windStrength = "Calm";

let invulnerabilityFrames = 0;
let damageFlash = 0;
let walkingTime = 0;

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
let counterweights = [];
let particles = [];
let floatingTexts = [];

// PHASE 18: SOUND SYSTEM

let audioContext = null;
let soundEnabled = true;
let musicTimer = null;
let musicNote = 0;

function initializeAudio() {
    if (!audioContext) {
        const AudioContextClass =
            window.AudioContext || window.webkitAudioContext;

        if (!AudioContextClass) return;

        audioContext = new AudioContextClass();
    }

    if (audioContext.state === "suspended") {
        audioContext.resume();
    }
}

function playTone(frequency, duration, type = "sine", volume = 0.08) {
    if (!soundEnabled) return;

    initializeAudio();

    if (!audioContext) return;

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(
        frequency,
        audioContext.currentTime
    );

    gain.gain.setValueAtTime(volume, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
        0.001,
        audioContext.currentTime + duration
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
}

function playGemSound() {
    playTone(660, 0.12, "sine", 0.09);

    setTimeout(() => {
        playTone(880, 0.15, "sine", 0.07);
    }, 90);
}

function playLatchSound() {
    playTone(440, 0.16, "triangle", 0.08);

    setTimeout(() => {
        playTone(660, 0.2, "triangle", 0.08);
    }, 130);

    setTimeout(() => {
        playTone(880, 0.24, "sine", 0.07);
    }, 270);
}

function playDamageSound() {
    playTone(180, 0.25, "sawtooth", 0.06);

    setTimeout(() => {
        playTone(110, 0.25, "triangle", 0.05);
    }, 120);
}

function playGateSound() {
    [523, 659, 784, 1047].forEach((frequency, index) => {
        setTimeout(() => {
            playTone(frequency, 0.35, "sine", 0.07);
        }, index * 180);
    });
}

function playLevelCompleteSound() {
    [523, 659, 784].forEach((frequency, index) => {
        setTimeout(() => {
            playTone(frequency, 0.3, "triangle", 0.07);
        }, index * 200);
    });
}

function startBackgroundMusic() {
    if (!soundEnabled || musicTimer) return;

    initializeAudio();

    const melody = [392, 494, 587, 494, 440, 523, 659, 523];

    musicTimer = setInterval(() => {
        if (!gameRunning || !soundEnabled) return;

        playTone(
            melody[musicNote % melody.length],
            0.3,
            "sine",
            0.018
        );

        musicNote++;
    }, 550);
}

function stopBackgroundMusic() {
    if (musicTimer) {
        clearInterval(musicTimer);
        musicTimer = null;
    }
}

function toggleSound() {
    soundEnabled = !soundEnabled;

    const button = $("soundButton");

    if (button) {
        button.textContent = soundEnabled ? "Sound: ON" : "Sound: OFF";
    }

    if (soundEnabled) {
        initializeAudio();
        startBackgroundMusic();
        playTone(660, 0.15);
    } else {
        stopBackgroundMusic();
    }
}

const soundButton = $("soundButton");

if (soundButton) {
    soundButton.addEventListener("click", toggleSound);
}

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
        ],
        counterweights: [
            {
                x: 450, y: 365,
                minX: 330, maxX: 570,
                speed: 1.1, direction: 1,
                radius: 21, phase: 0
            }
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
        ],
        counterweights: [
            {
                x: 340, y: 365,
                minX: 260, maxX: 440,
                speed: 1.7, direction: 1,
                radius: 22, phase: 0
            },
            {
                x: 650, y: 365,
                minX: 510, maxX: 770,
                speed: 1.4, direction: -1,
                radius: 22, phase: 2
            }
        ]
    }
};

function updateDashboard() {
    scoreElement.textContent = score;
    highScoreElement.textContent = highScore;
    livesElement.textContent = lives;
    timerElement.textContent = timeLeft;

    if (levelElement) levelElement.textContent = currentLevel;

    heatValue.textContent = Math.round(temperature) + "°C";
    heatFill.style.width = temperature + "%";

    stripStatus.textContent =
        temperature >= 70 && temperature <= 80
            ? "Perfect Temperature"
            : temperature > 80
                ? "Too Hot"
                : "Heating Required";

    if (latchOneStatus) {
        latchOneStatus.textContent =
            latches[0]?.activated ? "Activated" : "Inactive";
    }

    if (latchTwoStatus) {
        latchTwoStatus.textContent =
            latches[1]?.activated ? "Activated" : "Inactive";
    }

    if (gateStatus) {
        gateStatus.textContent =
            latches.length && latches.every(l => l.activated)
                ? "Unlocked"
                : "Locked";
    }
}

function addScore(points, x, y, message) {
    score += points;

    if (score > highScore) {
        highScore = score;
        sessionStorage.setItem("jadeHighScore", highScore);
    }

    floatingTexts.push({
        x, y,
        text: message || "+" + points,
        life: 70
    });

    updateDashboard();
}

function createParticles(x, y, color, amount = 14) {
    for (let i = 0; i < amount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1 + Math.random() * 3;

        particles.push({
            x, y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 1,
            size: 2 + Math.random() * 4,
            color,
            life: 35 + Math.random() * 25,
            maxLife: 60
        });
    }
}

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
    counterweights = data.counterweights.map(weight => ({ ...weight }));

    particles = [];
    floatingTexts = [];

    player.x = 450;
    player.y = 420;
    player.direction = "right";

    temperature = 20;
    invulnerabilityFrames = 0;
    damageFlash = 0;
    windForce = 0;
    windActive = false;
    walkingTime = 0;

    levelCompletionTriggered = false;

    updateDashboard();

    gameMessage.textContent =
        data.name + " - Collect jade and activate both latches!";
}

function startTimer() {
    clearInterval(timerInterval);

    timerInterval = setInterval(() => {
        if (!gameRunning) return;

        timeLeft--;

        if (timeLeft === 10 || timeLeft === 5) {
            gameMessage.textContent =
                "Warning! Only " + timeLeft + " seconds remaining!";
        }

        updateDashboard();

        if (timeLeft <= 0) {
            endGame("Time is over! Try again.");
        }
    }, 1000);
}

function startGame() {
    initializeAudio();

    if (nextLevelReady) {
        nextLevelReady = false;
        lives = 3;
        timeLeft = 60;
        loadLevel(2);
    } else if (gameEnded) {
        score = 0;
        lives = 3;
        timeLeft = 60;
        temperature = 20;
        currentLevel = 1;
        gameEnded = false;
        loadLevel(1);
    } else if (!gameRunning) {
        lives = 3;
        timeLeft = 60;
        loadLevel(1);
    }

    gameEnded = false;
    gameRunning = true;
    heating = false;

    if (startScreen) startScreen.style.display = "none";

    updateDashboard();
    startTimer();
    startBackgroundMusic();

    requestAnimationFrame(gameLoop);
}

function endGame(message) {
    if (gameEnded) return;

    gameRunning = false;
    gameEnded = true;

    clearInterval(timerInterval);
    stopBackgroundMusic();

    gameMessage.textContent = message;

    if (startButton) startButton.textContent = "Play Again";
    if (startScreen) startScreen.style.display = "flex";

    updateDashboard();
}

function completeLevel() {
    if (levelCompletionTriggered) return;

    levelCompletionTriggered = true;
    gameRunning = false;

    clearInterval(timerInterval);
    stopBackgroundMusic();
    playGateSound();

    createParticles(450, 300, "#ffe77a", 55);

    if (currentLevel === 1) {
        nextLevelReady = true;

        gameMessage.textContent =
            "Level 1 completed! Get ready for the Royal Jade Challenge.";

        if (startButton) startButton.textContent = "Start Level 2";
    } else {
        gameMessage.textContent =
            "Congratulations! You completed both levels!";

        gameEnded = true;

        if (startButton) startButton.textContent = "Play Again";
    }

    if (startScreen) startScreen.style.display = "flex";

    updateDashboard();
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

    if (keys["ArrowLeft"] || keys["a"]) {
        dx -= player.speed;
        player.direction = "left";
    }

    if (keys["ArrowRight"] || keys["d"]) {
        dx += player.speed;
        player.direction = "right";
    }

    if (keys["ArrowUp"] || keys["w"]) dy -= player.speed;
    if (keys["ArrowDown"] || keys["s"]) dy += player.speed;

    player.x += dx + windForce;
    player.y += dy;

    player.x = Math.max(25, Math.min(875, player.x));
    player.y = Math.max(330, Math.min(465, player.y));

    if (dx !== 0 || dy !== 0) walkingTime += 0.22;

    if (invulnerabilityFrames > 0) invulnerabilityFrames--;
    if (damageFlash > 0) damageFlash--;
}

function updateTemperature() {
    temperature += heating ? 0.65 : -0.25;
    temperature = Math.max(0, Math.min(100, temperature));
    updateDashboard();
}

function getGemPosition(gem) {
    return {
        x: gem.x + Math.sin(animationFrame * 0.03 + gem.phase) * 4
            + windForce * 3,
        y: gem.y + Math.sin(animationFrame * 0.06 + gem.phase) * 7
    };
}

function checkGemCollection() {
    gems.forEach(gem => {
        if (gem.collected) return;

        const pos = getGemPosition(gem);
        const distance = Math.hypot(
            player.x - pos.x,
            player.y - pos.y
        );

        if (distance < 35) {
            gem.collected = true;

            createParticles(pos.x, pos.y, "#38ffd0", 22);
            playGemSound();

            const points = currentLevel === 1 ? 100 : 150;
            addScore(points, pos.x, pos.y, "+" + points + " JADE");
        }
    });
}

function interactWithLatch() {
    if (!gameRunning) return;

    for (let i = 0; i < latches.length; i++) {
        const latch = latches[i];

        if (latch.activated) continue;

        const distance = Math.hypot(
            player.x - latch.x,
            player.y - latch.y
        );

        if (distance < 65) {
            if (temperature >= 70 && temperature <= 80) {
                latch.activated = true;

                createParticles(latch.x, latch.y, "#ffe27a", 25);
                playLatchSound();

                const points = currentLevel === 1 ? 250 : 350;
                addScore(points, latch.x, latch.y, "+" + points + " LATCH");

                if (latches.every(item => item.activated)) {
                    addScore(500, 450, 220, "+500 GATE UNLOCKED");
                    completeLevel();
                } else {
                    gameMessage.textContent =
                        "Latch activated! Find the second latch.";
                }
            } else if (temperature < 70) {
                gameMessage.textContent =
                    "Temperature too low! Hold SPACE to heat.";
            } else {
                gameMessage.textContent =
                    "Temperature too high! Release SPACE to cool.";
            }

            return;
        }
    }
}

function takeDamage(hazard) {
    if (invulnerabilityFrames > 0 || !gameRunning) return;

    lives--;
    invulnerabilityFrames = 100;
    damageFlash = 25;

    const pushDirection = player.x < hazard.x ? -1 : 1;

    player.x += pushDirection * 45;
    player.y -= 12;

    player.x = Math.max(25, Math.min(875, player.x));

    createParticles(player.x, player.y, "#ff786c", 18);
    playDamageSound();

    floatingTexts.push({
        x: player.x,
        y: player.y - 30,
        text: "LIFE LOST!",
        life: 70
    });

    updateDashboard();

    if (lives <= 0) {
        endGame("No lives remaining! Try again.");
    } else {
        gameMessage.textContent =
            "Careful! You collided with an obstacle.";
    }
}

function checkHazardCollision() {
    hazards.forEach(hazard => {
        const distance = Math.hypot(
            player.x - hazard.x,
            player.y - hazard.y
        );

        if (distance < hazard.radius + 18) {
            takeDamage(hazard);
        }
    });
}

function updateCounterweights() {
    counterweights.forEach(weight => {
        weight.x += weight.speed * weight.direction;

        if (weight.x >= weight.maxX) {
            weight.x = weight.maxX;
            weight.direction = -1;
        }

        if (weight.x <= weight.minX) {
            weight.x = weight.minX;
            weight.direction = 1;
        }
    });
}

function checkCounterweightCollision() {
    counterweights.forEach(weight => {
        const bob = Math.sin(
            animationFrame * 0.045 + weight.phase
        ) * 5;

        const weightY = weight.y + bob;

        const distance = Math.hypot(
            player.x - weight.x,
            player.y - weightY
        );

        if (distance < weight.radius + 19) {
            takeDamage({
                x: weight.x,
                y: weightY,
                radius: weight.radius
            });
        }
    });
}

function updateEffects() {
    particles.forEach(particle => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vy += 0.035;
        particle.vx *= 0.98;
        particle.life--;
    });

    particles = particles.filter(p => p.life > 0);

    floatingTexts.forEach(item => {
        item.y -= 0.7;
        item.life--;
    });

    floatingTexts = floatingTexts.filter(item => item.life > 0);
}

function drawBackground() {
    if (currentLevel === 1) {
        drawTrainingBackground();
    } else {
        drawRoyalBackground();
    }
}

function drawTrainingBackground() {
    const sky = ctx.createLinearGradient(0, 0, 0, 500);
    sky.addColorStop(0, "#83d9ed");
    sky.addColorStop(1, "#e8f7c9");

    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 900, 500);

    ctx.fillStyle = "#8bbd8b";
    ctx.beginPath();
    ctx.moveTo(0, 270);
    ctx.quadraticCurveTo(200, 190, 400, 275);
    ctx.quadraticCurveTo(650, 185, 900, 270);
    ctx.lineTo(900, 500);
    ctx.lineTo(0, 500);
    ctx.fill();

    ctx.fillStyle = "#6c9c68";
    ctx.beginPath();
    ctx.moveTo(0, 330);
    ctx.quadraticCurveTo(300, 260, 500, 330);
    ctx.quadraticCurveTo(700, 270, 900, 325);
    ctx.lineTo(900, 500);
    ctx.lineTo(0, 500);
    ctx.fill();

    ctx.fillStyle = "#d8c49a";
    ctx.fillRect(325, 135, 250, 150);

    ctx.fillStyle = "#a84d42";
    ctx.beginPath();
    ctx.moveTo(295, 145);
    ctx.lineTo(450, 65);
    ctx.lineTo(605, 145);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#f4dfa8";
    ctx.fillRect(365, 185, 48, 100);
    ctx.fillRect(485, 185, 48, 100);

    ctx.fillStyle = "#714f38";
    ctx.fillRect(430, 205, 40, 80);

    drawTrees("#397b4a", "#72503a");
}

function drawRoyalBackground() {
    const sky = ctx.createLinearGradient(0, 0, 0, 500);
    sky.addColorStop(0, "#171a45");
    sky.addColorStop(0.6, "#494778");
    sky.addColorStop(1, "#a17b9d");

    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 900, 500);

    ctx.fillStyle = "#fff1b5";
    ctx.beginPath();
    ctx.arc(760, 80, 35, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 35; i++) {
        const x = (i * 137) % 900;
        const y = (i * 61) % 230;

        ctx.fillStyle = "rgba(255,255,220,0.8)";
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.fillStyle = "#35345e";
    ctx.beginPath();
    ctx.moveTo(0, 280);
    ctx.quadraticCurveTo(250, 180, 450, 285);
    ctx.quadraticCurveTo(650, 190, 900, 280);
    ctx.lineTo(900, 500);
    ctx.lineTo(0, 500);
    ctx.fill();

    ctx.fillStyle = "#6a557d";
    ctx.fillRect(335, 140, 230, 145);

    ctx.fillStyle = "#b48bb5";
    ctx.beginPath();
    ctx.moveTo(300, 150);
    ctx.lineTo(450, 65);
    ctx.lineTo(600, 150);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#45375e";
    ctx.fillRect(430, 195, 40, 90);

    ctx.fillStyle = "#46b6a4";
    ctx.fillRect(80, 440, 150, 15);
    ctx.fillRect(670, 440, 150, 15);

    drawTrees("#327f79", "#4e3b52");
}

function drawTrees(leafColor, trunkColor) {
    [55, 170, 730, 845].forEach(x => {
        ctx.fillStyle = trunkColor;
        ctx.fillRect(x - 6, 285, 12, 100);

        ctx.fillStyle = leafColor;

        ctx.beginPath();
        ctx.arc(x, 270, 34, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(x - 18, 290, 23, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(x + 18, 290, 23, 0, Math.PI * 2);
        ctx.fill();
    });
}

function drawPlatforms() {
    ctx.fillStyle = "#9b8060";
    ctx.fillRect(0, 470, 900, 30);

    ctx.fillStyle = "#d4b68a";

    for (let x = 0; x < 900; x += 75) {
        ctx.fillRect(x, 470, 65, 5);
    }

    ctx.fillStyle = "#806c52";
    ctx.fillRect(0, 430, 900, 8);

    ctx.fillStyle = "#c9a77c";

    for (let x = 0; x < 900; x += 90) {
        ctx.fillRect(x, 430, 80, 5);
    }
}

function drawGate() {
    ctx.save();

    const unlocked =
        latches.length && latches.every(l => l.activated);

    ctx.fillStyle = "#725239";
    ctx.fillRect(410, 290, 80, 125);

    ctx.fillStyle = unlocked ? "#39d8a3" : "#9b7342";
    ctx.fillRect(420, 300, 60, 115);

    if (unlocked) {
        ctx.shadowColor = "#54ffcb";
        ctx.shadowBlur = 12 + Math.sin(animationFrame * 0.12) * 5;
    }

    ctx.fillStyle = "#f5dc86";
    ctx.fillRect(445, 340, 10, 10);

    ctx.strokeStyle = "#f4d78c";
    ctx.lineWidth = 5;
    ctx.strokeRect(410, 290, 80, 125);

    ctx.restore();
}

function drawGems() {
    gems.forEach(gem => {
        if (gem.collected) return;

        const pos = getGemPosition(gem);
        const glow = 8 + Math.sin(animationFrame * 0.12 + gem.phase) * 5;

        ctx.save();
        ctx.translate(pos.x, pos.y);
        ctx.rotate(Math.sin(animationFrame * 0.04 + gem.phase) * 0.2);

        ctx.shadowColor = "#00ffd0";
        ctx.shadowBlur = glow;

        ctx.fillStyle = "#00f0c0";
        ctx.beginPath();
        ctx.moveTo(0, -14);
        ctx.lineTo(12, -3);
        ctx.lineTo(7, 12);
        ctx.lineTo(-7, 12);
        ctx.lineTo(-12, -3);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = "#d2fff5";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.restore();
    });
}

function drawLatches() {
    latches.forEach((latch, index) => {
        ctx.save();

        if (latch.activated) {
            ctx.shadowColor = "#37ffc2";
            ctx.shadowBlur = 15 + Math.sin(animationFrame * 0.1) * 5;
        }

        ctx.fillStyle = latch.activated ? "#26e6a0" : "#8c6845";
        ctx.fillRect(latch.x - 16, latch.y - 20, 32, 38);

        ctx.strokeStyle = "#f5d88c";
        ctx.lineWidth = 3;
        ctx.strokeRect(latch.x - 16, latch.y - 20, 32, 38);

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 12px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            latch.activated ? "ON" : "E",
            latch.x,
            latch.y + 4
        );

        ctx.shadowBlur = 0;
        ctx.fillStyle = "#ffffff";
        ctx.font = "11px Arial";
        ctx.fillText("LATCH " + (index + 1), latch.x, latch.y - 28);

        ctx.restore();
    });
}

function drawHazards() {
    hazards.forEach(hazard => {
        ctx.fillStyle = "#315e35";

        ctx.beginPath();
        ctx.arc(hazard.x, hazard.y, hazard.radius, Math.PI, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#9acb65";

        for (let i = -2; i <= 2; i++) {
            ctx.beginPath();
            ctx.moveTo(hazard.x + i * 9, hazard.y - 8);
            ctx.lineTo(hazard.x + i * 9 - 5, hazard.y - 25);
            ctx.lineTo(hazard.x + i * 9 + 5, hazard.y - 8);
            ctx.fill();
        }
    });
}

function drawCounterweights() {
    counterweights.forEach(weight => {
        const bob = Math.sin(
            animationFrame * 0.045 + weight.phase
        ) * 5;

        const y = weight.y + bob;

        ctx.save();

        ctx.strokeStyle = "#6d6a72";
        ctx.lineWidth = 5;

        ctx.beginPath();
        ctx.moveTo(weight.x, 295);
        ctx.lineTo(weight.x, y - weight.radius);
        ctx.stroke();

        ctx.strokeStyle = "#c1b9a6";
        ctx.lineWidth = 2;

        for (let cy = 300; cy < y - weight.radius; cy += 12) {
            ctx.beginPath();
            ctx.ellipse(weight.x, cy, 4, 6, 0, 0, Math.PI * 2);
            ctx.stroke();
        }

        const gradient = ctx.createLinearGradient(
            weight.x - 25, y - 20,
            weight.x + 25, y + 20
        );

        gradient.addColorStop(0, "#d2c9b7");
        gradient.addColorStop(0.5, "#817d83");
        gradient.addColorStop(1, "#484653");

        ctx.fillStyle = gradient;

        ctx.beginPath();
        ctx.roundRect(
            weight.x - weight.radius,
            y - weight.radius,
            weight.radius * 2,
            weight.radius * 2,
            7
        );
        ctx.fill();

        ctx.strokeStyle = "#f0dba5";
        ctx.lineWidth = 3;

        ctx.strokeRect(
            weight.x - weight.radius + 3,
            y - weight.radius + 3,
            weight.radius * 2 - 6,
            weight.radius * 2 - 6
        );

        ctx.fillStyle = "#3be0b0";
        ctx.beginPath();
        ctx.arc(weight.x, y, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    });
}

function drawPlayer() {
    if (
        invulnerabilityFrames > 0 &&
        Math.floor(animationFrame / 5) % 2 === 0
    ) return;

    ctx.save();
    ctx.translate(player.x, player.y);

    const moving =
        keys["ArrowLeft"] || keys["ArrowRight"] ||
        keys["ArrowUp"] || keys["ArrowDown"] ||
        keys["a"] || keys["d"] || keys["w"] || keys["s"];

    const legSwing = moving ? Math.sin(walkingTime) * 5 : 0;
    const bodyBounce = moving ? Math.abs(Math.sin(walkingTime)) * 2 : 0;

    ctx.translate(0, -bodyBounce);

    ctx.fillStyle = "#247f70";
    ctx.fillRect(-13, -20, 26, 28);

    ctx.fillStyle = "#e4c36c";
    ctx.fillRect(-13, 2, 26, 7);

    ctx.fillStyle = "#e8b88d";
    ctx.beginPath();
    ctx.arc(0, -29, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#49342d";
    ctx.beginPath();
    ctx.arc(0, -34, 12, Math.PI, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#272727";
    const eyeDirection = player.direction === "right" ? 4 : -4;

    ctx.beginPath();
    ctx.arc(eyeDirection, -29, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#443b50";
    ctx.fillRect(-10, 8 + legSwing, 8, 13);
    ctx.fillRect(2, 8 - legSwing, 8, 13);

    ctx.fillStyle = "#f1d18a";
    ctx.fillRect(-12, 19 + legSwing, 11, 5);
    ctx.fillRect(2, 19 - legSwing, 11, 5);

    ctx.restore();
}

function drawWind() {
    if (!windActive) return;

    ctx.strokeStyle = "rgba(255,255,255,0.6)";
    ctx.lineWidth = 2;

    for (let i = 0; i < 8; i++) {
        const x = (animationFrame * 4 + i * 120) % 900;
        const y = 100 + i * 35;

        ctx.beginPath();

        if (windDirection === 1) {
            ctx.moveTo(x, y);
            ctx.lineTo(x + 35, y);
        } else {
            ctx.moveTo(x, y);
            ctx.lineTo(x - 35, y);
        }

        ctx.stroke();
    }
}

function drawParticles() {
    particles.forEach(particle => {
        ctx.save();

        ctx.globalAlpha = Math.max(
            0,
            particle.life / particle.maxLife
        );

        ctx.fillStyle = particle.color;
        ctx.shadowColor = particle.color;
        ctx.shadowBlur = 10;

        ctx.beginPath();
        ctx.arc(
            particle.x,
            particle.y,
            particle.size,
            0,
            Math.PI * 2
        );
        ctx.fill();

        ctx.restore();
    });
}

function drawEffects() {
    drawParticles();

    floatingTexts.forEach(item => {
        ctx.fillStyle = "#fff3a6";
        ctx.font = "bold 16px Arial";
        ctx.textAlign = "center";
        ctx.fillText(item.text, item.x, item.y);
    });
}

function drawInformation() {
    ctx.fillStyle = "rgba(20,30,35,0.65)";
    ctx.fillRect(15, 12, 250, 62);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 16px Arial";
    ctx.textAlign = "left";

    ctx.fillText(
        currentLevel === 1
            ? "IMPERIAL TRAINING TERRACE"
            : "ROYAL JADE CHALLENGE",
        27,
        37
    );

    ctx.font = "13px Arial";
    ctx.fillText("Wind: " + windStrength, 27, 58);

    ctx.fillStyle = "rgba(20,30,35,0.65)";
    ctx.fillRect(650, 12, 235, 40);

    ctx.fillStyle = "#ffffff";
    ctx.font = "13px Arial";
    ctx.fillText("SPACE: Heat  |  E: Activate", 663, 37);
}

function drawGame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawBackground();
    drawPlatforms();
    drawGate();
    drawHazards();
    drawCounterweights();
    drawGems();
    drawLatches();
    drawWind();
    drawPlayer();
    drawEffects();
    drawInformation();

    if (damageFlash > 0) {
        ctx.fillStyle = "rgba(255,50,50,0.12)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
}

function gameLoop() {
    if (!gameRunning) return;

    animationFrame++;

    updateWind();
    updatePlayer();
    updateCounterweights();

    checkHazardCollision();
    checkCounterweightCollision();

    updateTemperature();
    checkGemCollection();
    updateEffects();

    drawGame();

    if (gameRunning) {
        requestAnimationFrame(gameLoop);
    }
}

document.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();

    if (
        ["arrowup", "arrowdown", "arrowleft", "arrowright", " "]
            .includes(key)
    ) {
        event.preventDefault();
    }

    keys[event.key] = true;
    keys[key] = true;

    if (key === " ") heating = true;

    if (key === "e" && !event.repeat) {
        interactWithLatch();
    }
});

document.addEventListener("keyup", event => {
    const key = event.key.toLowerCase();

    keys[event.key] = false;
    keys[key] = false;

    if (key === " ") heating = false;
});

if (startButton) {
    startButton.addEventListener("click", startGame);
}

loadLevel(1);
updateDashboard();
drawGame();
