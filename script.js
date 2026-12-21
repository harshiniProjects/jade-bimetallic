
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
const soundButton = $("soundButton");

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

let score = 0;
let highScore = Number(sessionStorage.getItem("jadeHighScore")) || 0;
let lives = 3;
let timeLeft = 60;
let temperature = 20;
let currentLevel = 1;

let gameRunning = false;
let gameEnded = false;
let nextLevelReady = false;
let victoryAchieved = false;
let levelCompletionTriggered = false;

let timerInterval = null;
let animationFrame = 0;
let loopToken = 0;

let heating = false;
let windActive = false;
let windDirection = 1;
let windForce = 0;
let windStrength = "Calm";

let invulnerabilityFrames = 0;
let damageFlash = 0;
let walkingTime = 0;

let totalGemsCollected = 0;
let totalLatchesActivated = 0;
let totalDamageTaken = 0;
let totalTimeBonus = 0;
let totalLifeBonus = 0;

let audioContext = null;
let soundEnabled = true;
let musicTimer = null;
let musicNote = 0;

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

// ---------------- AUDIO SYSTEM ----------------

function initializeAudio() {
    if (!audioContext) {
        const AudioContextClass =
            window.AudioContext || window.webkitAudioContext;

        if (AudioContextClass) {
            audioContext = new AudioContextClass();
        }
    }

    if (audioContext && audioContext.state === "suspended") {
        audioContext.resume();
    }
}

function playTone(frequency, duration = 0.15, type = "sine", volume = 0.08) {
    if (!soundEnabled || !audioContext) return;

    try {
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.type = type;
        oscillator.frequency.value = frequency;

        gain.gain.setValueAtTime(volume, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(
            0.001,
            audioContext.currentTime + duration
        );

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        oscillator.start();
        oscillator.stop(audioContext.currentTime + duration);
    } catch (error) {
        console.warn("Audio could not play:", error);
    }
}

function playGemSound() {
    playTone(700, 0.12, "sine", 0.07);
    setTimeout(() => playTone(950, 0.14, "sine", 0.06), 80);
}

function playLatchSound() {
    playTone(420, 0.2, "triangle", 0.08);
    setTimeout(() => playTone(620, 0.2, "triangle", 0.07), 120);
}

function playDamageSound() {
    playTone(150, 0.25, "sawtooth", 0.07);
}

function playGateSound() {
    playTone(300, 0.3, "triangle", 0.08);
    setTimeout(() => playTone(500, 0.3, "triangle", 0.08), 150);
    setTimeout(() => playTone(750, 0.4, "sine", 0.08), 300);
}

function playLevelCompleteSound() {
    [523, 659, 784, 1046].forEach((frequency, index) => {
        setTimeout(() => playTone(frequency, 0.35, "sine", 0.07), index * 180);
    });
}

function startBackgroundMusic() {
    stopBackgroundMusic();

    if (!soundEnabled) return;

    const notes = [261, 329, 392, 329, 293, 349, 440, 349];

    musicTimer = setInterval(() => {
        if (!gameRunning || !soundEnabled) return;

        playTone(notes[musicNote % notes.length], 0.22, "sine", 0.018);
        musicNote++;
    }, 420);
}

function stopBackgroundMusic() {
    if (musicTimer) {
        clearInterval(musicTimer);
        musicTimer = null;
    }
}

function toggleSound() {
    soundEnabled = !soundEnabled;

    if (soundButton) {
        soundButton.textContent = soundEnabled ? "Sound: ON" : "Sound: OFF";
    }

    if (soundEnabled) {
        initializeAudio();
        startBackgroundMusic();
    } else {
        stopBackgroundMusic();
    }
}

if (soundButton) {
    soundButton.addEventListener("click", toggleSound);
}

// ---------------- DASHBOARD ----------------

function updateDashboard() {
    if (scoreElement) scoreElement.textContent = score;
    if (highScoreElement) highScoreElement.textContent = highScore;
    if (livesElement) livesElement.textContent = lives;
    if (timerElement) timerElement.textContent = timeLeft;
    if (levelElement) levelElement.textContent = currentLevel;

    if (heatValue) {
        heatValue.textContent = Math.round(temperature) + "°C";
    }

    if (heatFill) {
        heatFill.style.width = temperature + "%";
    }

    if (stripStatus) {
        stripStatus.textContent =
            temperature >= 70 && temperature <= 80
                ? "Ready to activate"
                : temperature > 80
                    ? "Too hot! Cool it down"
                    : "Heating required";
    }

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
            latches.length === 2 && latches.every(l => l.activated)
                ? "Gate Unlocked"
                : "Gate Locked";
    }
}

function addScore(points, x, y, message) {
    score += points;

    if (score > highScore) {
        highScore = score;
        sessionStorage.setItem("jadeHighScore", highScore);
    }

    if (message) {
        floatingTexts.push({
            x,
            y,
            text: message,
            life: 65
        });
    }

    updateDashboard();
}

function showMessage(message) {
    if (gameMessage) {
        gameMessage.textContent = message;
    }
}

// ---------------- PARTICLES ----------------

function createParticles(x, y, color, amount = 12) {
    for (let i = 0; i < amount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1 + Math.random() * 3;

        particles.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 35 + Math.random() * 20,
            color,
            size: 2 + Math.random() * 4
        });
    }
}

// ---------------- LEVEL SETUP ----------------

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

    counterweights = data.counterweights.map(weight => ({
        ...weight
    }));

    particles = [];
    floatingTexts = [];

    player.x = 450;
    player.y = 420;

    temperature = 20;
    lives = 3;
    timeLeft = 60;

    heating = false;
    levelCompletionTriggered = false;
    invulnerabilityFrames = 0;

    if (startScreen) startScreen.style.display = "none";

    showMessage(data.name + " - Collect gems and activate both latches!");

    updateDashboard();
}

function startTimer() {
    if (timerInterval) clearInterval(timerInterval);

    timerInterval = setInterval(() => {
        if (!gameRunning) return;

        timeLeft--;

        if (timeLeft <= 10 && timeLeft > 5) {
            showMessage("Warning! Only " + timeLeft + " seconds left!");
        } else if (timeLeft <= 5 && timeLeft > 0) {
            showMessage("Hurry! " + timeLeft + " seconds remaining!");
        }

        if (timeLeft <= 0) {
            timeLeft = 0;
            updateDashboard();
            endGame("Time is up!");
        }

        updateDashboard();
    }, 1000);
}

// ---------------- GAME START / RESTART ----------------

function resetStatistics() {
    totalGemsCollected = 0;
    totalLatchesActivated = 0;
    totalDamageTaken = 0;
    totalTimeBonus = 0;
    totalLifeBonus = 0;
}

function startGame() {
    initializeAudio();

    if (gameEnded && !nextLevelReady) {
        score = 0;
        currentLevel = 1;
        victoryAchieved = false;
        resetStatistics();
        gameEnded = false;
    }

    if (nextLevelReady) {
        nextLevelReady = false;
        loadLevel(2);
    } else if (!gameRunning) {
        loadLevel(1);
    }

    gameRunning = true;
    gameEnded = false;
    heating = false;

    Object.keys(keys).forEach(key => {
        keys[key] = false;
    });

    if (startScreen) startScreen.style.display = "none";

    startTimer();
    startBackgroundMusic();

    // Each game session gets its own animation-loop token.
    const token = ++loopToken;
    requestAnimationFrame(() => gameLoop(token));
}

if (startButton) {
    startButton.addEventListener("click", startGame);
}

// ---------------- GAME END ----------------

function stopGameSystems() {
    gameRunning = false;
    heating = false;

    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }

    stopBackgroundMusic();

    // Invalidates any previously scheduled animation loop.
    loopToken++;
}

function endGame(reason) {
    if (gameEnded || victoryAchieved) return;

    stopGameSystems();
    gameEnded = true;

    showMessage(
        reason +
        "\nFinal Score: " + score +
        "\nGems Collected: " + totalGemsCollected +
        "\nLatches Activated: " + totalLatchesActivated +
        "\nTry again to complete the adventure!"
    );

    if (startButton) startButton.textContent = "Play Again";
    if (startScreen) startScreen.style.display = "flex";

    updateDashboard();
}

// ---------------- LEVEL COMPLETION ----------------

function completeLevel() {
    if (levelCompletionTriggered) return;

    levelCompletionTriggered = true;

    const completedLevel = currentLevel;

    stopGameSystems();

    playGateSound();
    playLevelCompleteSound();

    createParticles(850, 390, "#8affc1", 35);

    if (completedLevel === 1) {
        nextLevelReady = true;

        showMessage(
            "LEVEL 1 COMPLETED!\n" +
            "Imperial Training Terrace cleared!\n" +
            "Current Score: " + score +
            "\nGet ready for the Royal Jade Challenge!"
        );

        if (startButton) startButton.textContent = "Start Level 2";
        if (startScreen) startScreen.style.display = "flex";
    } else {
        victoryAchieved = true;
        gameEnded = true;

        // Award final bonuses only once.
        totalTimeBonus = timeLeft * 10;
        totalLifeBonus = lives * 100;

        addScore(totalTimeBonus, 450, 220, "Time Bonus +" + totalTimeBonus);
        addScore(totalLifeBonus, 450, 250, "Life Bonus +" + totalLifeBonus);

        showFinalResults();
    }

    updateDashboard();
}

function showFinalResults() {
    const rank =
        score >= 3500 ? "JADE MASTER" :
        score >= 2500 ? "ROYAL EXPLORER" :
        score >= 1500 ? "GARDEN GUARDIAN" :
        "BRAVE EXPLORER";

    showMessage(
        "CONGRATULATIONS!\n" +
        "YOU COMPLETED THE JADE ADVENTURE!\n\n" +
        "Final Score: " + score + "\n" +
        "Gems Collected: " + totalGemsCollected + "\n" +
        "Latches Activated: " + totalLatchesActivated + "\n" +
        "Damage Taken: " + totalDamageTaken + "\n" +
        "Time Bonus: +" + totalTimeBonus + "\n" +
        "Life Bonus: +" + totalLifeBonus + "\n\n" +
        "YOUR RANK: " + rank
    );

    if (startButton) startButton.textContent = "Play Again";
    if (startScreen) startScreen.style.display = "flex";

    updateDashboard();
}

// ---------------- WIND SYSTEM ----------------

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

// ---------------- PLAYER MOVEMENT ----------------

function updatePlayer() {
    let dx = 0;
    let dy = 0;

    if (keys.ArrowLeft || keys.a) dx--;
    if (keys.ArrowRight || keys.d) dx++;
    if (keys.ArrowUp || keys.w) dy--;
    if (keys.ArrowDown || keys.s) dy++;

    if (dx !== 0 || dy !== 0) {
        const length = Math.sqrt(dx * dx + dy * dy);

        dx /= length;
        dy /= length;

        player.x += dx * player.speed;
        player.y += dy * player.speed;

        walkingTime += 0.2;

        if (dx < 0) player.direction = "left";
        if (dx > 0) player.direction = "right";
    }

    if (windActive) {
        player.x += windForce * 0.35;
    }

    player.x = Math.max(25, Math.min(WIDTH - 25, player.x));
    player.y = Math.max(330, Math.min(465, player.y));

    if (invulnerabilityFrames > 0) invulnerabilityFrames--;
    if (damageFlash > 0) damageFlash--;
}

// ---------------- TEMPERATURE SYSTEM ----------------

function updateTemperature() {
    if (heating) {
        temperature += 0.65;
    } else {
        temperature -= 0.25;
    }

    temperature = Math.max(0, Math.min(100, temperature));
}

// ---------------- GEM SYSTEM ----------------

function getGemPosition(gem) {
    return {
        x: gem.x + Math.sin(animationFrame * 0.04 + gem.phase) * 5,
        y: gem.y + Math.sin(animationFrame * 0.06 + gem.phase) * 7
    };
}

function checkGemCollection() {
    gems.forEach(gem => {
        if (gem.collected) return;

        const position = getGemPosition(gem);

        const dx = player.x - position.x;
        const dy = player.y - position.y;

        if (Math.sqrt(dx * dx + dy * dy) < 32) {
            gem.collected = true;

            totalGemsCollected++;

            const reward = currentLevel === 1 ? 100 : 150;

            addScore(reward, position.x, position.y, "+" + reward);
            createParticles(position.x, position.y, "#45ffc2", 16);
            playGemSound();
        }
    });
}

// ---------------- CIRCUIT LATCH SYSTEM ----------------

function interactWithLatch() {
    const nearbyLatch = latches.find(latch => {
        const dx = player.x - latch.x;
        const dy = player.y - latch.y;

        return Math.sqrt(dx * dx + dy * dy) < 65 &&
            !latch.activated;
    });

    if (!nearbyLatch) {
        showMessage("Move closer to an inactive circuit latch.");
        return;
    }

    if (temperature < 70 || temperature > 80) {
        showMessage("Temperature must be between 70°C and 80°C!");
        return;
    }

    nearbyLatch.activated = true;
    totalLatchesActivated++;

    const reward = currentLevel === 1 ? 250 : 350;

    addScore(reward, nearbyLatch.x, nearbyLatch.y, "+" + reward);
    createParticles(nearbyLatch.x, nearbyLatch.y, "#fff27a", 24);
    playLatchSound();

    showMessage("Circuit latch activated successfully!");

    if (latches.every(latch => latch.activated)) {
        addScore(500, 850, 390, "Gate Bonus +500");
        showMessage("Both latches activated! The Jade Gate is opening!");

        setTimeout(() => {
            if (gameRunning && !levelCompletionTriggered) {
                completeLevel();
            }
        }, 900);
    }

    updateDashboard();
}

// ---------------- DAMAGE SYSTEM ----------------

function takeDamage(message) {
    if (invulnerabilityFrames > 0 || !gameRunning) return;

    lives--;
    totalDamageTaken++;

    invulnerabilityFrames = 90;
    damageFlash = 30;

    player.x += player.x < WIDTH / 2 ? -25 : 25;
    player.x = Math.max(30, Math.min(WIDTH - 30, player.x));

    createParticles(player.x, player.y, "#ff6868", 14);
    playDamageSound();

    showMessage(message || "Careful! You lost one life.");

    updateDashboard();

    if (lives <= 0) {
        lives = 0;
        updateDashboard();
        endGame("No lives remaining!");
    }
}

function checkHazardCollision() {
    hazards.forEach(hazard => {
        const dx = player.x - hazard.x;
        const dy = player.y - hazard.y;

        if (Math.sqrt(dx * dx + dy * dy) < hazard.radius + 15) {
            takeDamage("You touched a thorn bush!");
        }
    });
}

// ---------------- COUNTERWEIGHTS ----------------

function updateCounterweights() {
    counterweights.forEach(weight => {
        weight.x += weight.speed * weight.direction;

        if (weight.x >= weight.maxX || weight.x <= weight.minX) {
            weight.direction *= -1;
        }
    });
}

function checkCounterweightCollision() {
    counterweights.forEach(weight => {
        const dx = player.x - weight.x;
        const dy = player.y - weight.y;

        if (Math.sqrt(dx * dx + dy * dy) < weight.radius + 17) {
            takeDamage("Watch out! A moving counterweight hit you!");
        }
    });
}

// ---------------- EFFECTS ----------------

function updateEffects() {
    particles = particles.filter(particle => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vy += 0.04;
        particle.life--;

        return particle.life > 0;
    });

    floatingTexts = floatingTexts.filter(item => {
        item.y -= 0.7;
        item.life--;

        return item.life > 0;
    });
}

// ---------------- BACKGROUND ----------------

function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);

    if (currentLevel === 1) {
        gradient.addColorStop(0, "#8bd8e8");
        gradient.addColorStop(0.55, "#d6f0c1");
        gradient.addColorStop(1, "#648d50");
    } else {
        gradient.addColorStop(0, "#171a43");
        gradient.addColorStop(0.55, "#4a3671");
        gradient.addColorStop(1, "#263d54");
    }

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    if (currentLevel === 2) {
        // Moon
        ctx.fillStyle = "#fff0b8";
        ctx.beginPath();
        ctx.arc(760, 85, 38, 0, Math.PI * 2);
        ctx.fill();

        // Stars
        for (let i = 0; i < 35; i++) {
            const x = (i * 137) % WIDTH;
            const y = (i * 59) % 220;

            ctx.fillStyle = "rgba(255,255,220,0.8)";
            ctx.fillRect(x, y, 2, 2);
        }
    } else {
        // Sun
        ctx.fillStyle = "#ffe98a";
        ctx.beginPath();
        ctx.arc(760, 85, 35, 0, Math.PI * 2);
        ctx.fill();
    }

    // Palace
    ctx.fillStyle = currentLevel === 1 ? "#f0d4a1" : "#7772a8";
    ctx.fillRect(300, 130, 300, 150);

    ctx.fillStyle = currentLevel === 1 ? "#b57d55" : "#39335f";

    ctx.beginPath();
    ctx.moveTo(280, 130);
    ctx.lineTo(450, 45);
    ctx.lineTo(620, 130);
    ctx.closePath();
    ctx.fill();

    // Palace windows
    for (let i = 0; i < 5; i++) {
        ctx.fillStyle = currentLevel === 1 ? "#ffe7a3" : "#ffe6a0";
        ctx.fillRect(325 + i * 55, 170, 25, 45);
    }

    // Garden trees
    for (let i = 0; i < 8; i++) {
        const x = i * 125 + 15;

        ctx.fillStyle = "#65452e";
        ctx.fillRect(x + 15, 290, 12, 85);

        ctx.fillStyle = currentLevel === 1 ? "#26734c" : "#315c64";
        ctx.beginPath();
        ctx.arc(x + 20, 285, 35, 0, Math.PI * 2);
        ctx.fill();
    }

    // Garden ground
    ctx.fillStyle = currentLevel === 1 ? "#477b43" : "#243f48";
    ctx.fillRect(0, 375, WIDTH, 125);

    // Stone pathway
    ctx.fillStyle = "#b5a98b";
    ctx.fillRect(0, 450, WIDTH, 50);

    for (let x = 0; x < WIDTH; x += 90) {
        ctx.strokeStyle = "rgba(60,50,40,0.3)";
        ctx.strokeRect(x, 450, 90, 50);
    }

    // Decorative pools
    ctx.fillStyle = currentLevel === 1 ? "#5bc5d5" : "#5865b9";
    ctx.fillRect(0, 480, WIDTH, 20);
}

// ---------------- GATE ----------------

function drawGate() {
    const unlocked = latches.length === 2 &&
        latches.every(latch => latch.activated);

    ctx.save();

    ctx.fillStyle = unlocked ? "#a5ffb5" : "#57402e";
    ctx.fillRect(825, 325, 50, 125);

    ctx.strokeStyle = unlocked ? "#d5ff9b" : "#d4a75d";
    ctx.lineWidth = 5;
    ctx.strokeRect(825, 325, 50, 125);

    ctx.fillStyle = unlocked ? "#fff5a0" : "#a67b3e";
    ctx.beginPath();
    ctx.arc(850, 380, 7 + Math.sin(animationFrame * 0.08) * 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.font = "13px Arial";
    ctx.textAlign = "center";
    ctx.fillText(unlocked ? "OPEN" : "LOCKED", 850, 315);

    ctx.restore();
}

// ---------------- GEMS ----------------

function drawGems() {
    gems.forEach(gem => {
        if (gem.collected) return;

        const position = getGemPosition(gem);

        ctx.save();
        ctx.translate(position.x, position.y);
        ctx.rotate(Math.sin(animationFrame * 0.03 + gem.phase) * 0.15);

        ctx.shadowColor = "#50ffd0";
        ctx.shadowBlur = 15;

        ctx.fillStyle = "#38e5b2";
        ctx.beginPath();
        ctx.moveTo(0, -13);
        ctx.lineTo(12, -3);
        ctx.lineTo(8, 11);
        ctx.lineTo(-8, 11);
        ctx.lineTo(-12, -3);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = "#d4fff0";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.restore();
    });
}

// ---------------- LATCHES ----------------

function drawLatches() {
    latches.forEach((latch, index) => {
        ctx.save();

        ctx.fillStyle = latch.activated ? "#8dff9f" : "#8b7351";
        ctx.fillRect(latch.x - 15, latch.y - 18, 30, 35);

        ctx.strokeStyle = latch.activated ? "#eaffb0" : "#e6c58c";
        ctx.lineWidth = 3;
        ctx.strokeRect(latch.x - 15, latch.y - 18, 30, 35);

        ctx.fillStyle = latch.activated ? "#fff5a0" : "#d2a94e";
        ctx.beginPath();
        ctx.arc(latch.x, latch.y - 2, 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#ffffff";
        ctx.font = "12px Arial";
        ctx.textAlign = "center";
        ctx.fillText("L" + (index + 1), latch.x, latch.y + 30);

        ctx.restore();
    });
}

// ---------------- HAZARDS ----------------

function drawHazards() {
    hazards.forEach(hazard => {
        ctx.fillStyle = "#34552e";

        ctx.beginPath();
        ctx.arc(hazard.x, hazard.y, hazard.radius, Math.PI, 0);
        ctx.fill();

        ctx.strokeStyle = "#8cce6d";
        ctx.lineWidth = 3;

        for (let i = -2; i <= 2; i++) {
            ctx.beginPath();
            ctx.moveTo(hazard.x + i * 8, hazard.y);
            ctx.lineTo(hazard.x + i * 8, hazard.y - 16);
            ctx.stroke();
        }
    });
}

// ---------------- COUNTERWEIGHTS DRAWING ----------------

function drawCounterweights() {
    counterweights.forEach(weight => {
        ctx.strokeStyle = "#d4c5a1";
        ctx.lineWidth = 4;

        ctx.beginPath();
        ctx.moveTo(weight.x, 0);
        ctx.lineTo(weight.x, weight.y - 12);
        ctx.stroke();

        ctx.fillStyle = "#7b7d87";
        ctx.fillRect(weight.x - 19, weight.y - 12, 38, 30);

        ctx.strokeStyle = "#d7d5ce";
        ctx.lineWidth = 2;
        ctx.strokeRect(weight.x - 19, weight.y - 12, 38, 30);
    });
}

// ---------------- PLAYER DRAWING ----------------

function drawPlayer() {
    if (invulnerabilityFrames > 0 && Math.floor(animationFrame / 5) % 2 === 0) {
        return;
    }

    ctx.save();

    if (damageFlash > 0) {
        ctx.globalAlpha = 0.6;
    }

    // Legs
    const legMove = Math.sin(walkingTime) * 5;

    ctx.strokeStyle = "#44342b";
    ctx.lineWidth = 6;

    ctx.beginPath();
    ctx.moveTo(player.x - 7, player.y + 22);
    ctx.lineTo(player.x - 8 + legMove, player.y + 43);
    ctx.moveTo(player.x + 7, player.y + 22);
    ctx.lineTo(player.x + 8 - legMove, player.y + 43);
    ctx.stroke();

    // Body
    ctx.fillStyle = "#d58b42";
    ctx.fillRect(player.x - 12, player.y - 5, 24, 29);

    // Shirt detail
    ctx.fillStyle = "#f5d28b";
    ctx.fillRect(player.x - 7, player.y, 14, 19);

    // Head
    ctx.fillStyle = "#d99b6b";
    ctx.beginPath();
    ctx.arc(player.x, player.y - 15, 12, 0, Math.PI * 2);
    ctx.fill();

    // Hair
    ctx.fillStyle = "#3b2922";
    ctx.beginPath();
    ctx.arc(player.x, player.y - 20, 12, Math.PI, Math.PI * 2);
    ctx.fill();

    // Hat
    ctx.fillStyle = "#7a4b2d";
    ctx.fillRect(player.x - 15, player.y - 29, 30, 5);
    ctx.fillRect(player.x - 9, player.y - 36, 18, 9);

    // Backpack
    ctx.fillStyle = "#347d62";
    ctx.fillRect(player.x - 17, player.y - 3, 7, 18);

    ctx.restore();
}

// ---------------- WIND DRAWING ----------------

function drawWind() {
    if (!windActive) return;

    ctx.save();

    ctx.strokeStyle = "rgba(230,255,255,0.65)";
    ctx.lineWidth = 2;

    for (let i = 0; i < 7; i++) {
        const y = 70 + i * 35;
        const offset = (animationFrame * 3 + i * 70) % WIDTH;

        const x = windDirection === 1 ? offset : WIDTH - offset;

        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + windDirection * 35, y);
        ctx.stroke();
    }

    ctx.fillStyle = "#ffffff";
    ctx.font = "15px Arial";
    ctx.textAlign = "left";
    ctx.fillText("Wind: " + windStrength, 15, 25);

    ctx.restore();
}

// ---------------- PARTICLE DRAWING ----------------

function drawParticles() {
    particles.forEach(particle => {
        ctx.globalAlpha = Math.max(0, particle.life / 50);
        ctx.fillStyle = particle.color;

        ctx.beginPath();
        ctx.arc(
            particle.x,
            particle.y,
            particle.size,
            0,
            Math.PI * 2
        );
        ctx.fill();
    });

    ctx.globalAlpha = 1;

    floatingTexts.forEach(item => {
        ctx.fillStyle = "#fff7a0";
        ctx.font = "bold 18px Arial";
        ctx.textAlign = "center";
        ctx.fillText(item.text, item.x, item.y);
    });
}

// ---------------- INFORMATION ----------------

function drawInformation() {
    ctx.save();

    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.fillRect(12, 38, 230, 48);

    ctx.fillStyle = "#ffffff";
    ctx.font = "14px Arial";
    ctx.textAlign = "left";

    ctx.fillText("Level: " + currentLevel + " - " + levelData[currentLevel].name, 22, 57);
    ctx.fillText("Temperature: " + Math.round(temperature) + "°C", 22, 76);

    ctx.restore();
}

// ---------------- MAIN DRAW ----------------

function drawGame() {
    drawBackground();
    drawGate();
    drawWind();
    drawGems();
    drawLatches();
    drawHazards();
    drawCounterweights();
    drawPlayer();
    drawParticles();
    drawInformation();
}

// ---------------- MAIN GAME LOOP ----------------

function gameLoop(token) {
    if (token !== loopToken || !gameRunning) return;

    animationFrame++;

    updateWind();
    updatePlayer();
    updateTemperature();

    checkGemCollection();

    updateCounterweights();
    checkHazardCollision();
    checkCounterweightCollision();

    updateEffects();
    updateDashboard();

    drawGame();

    if (gameRunning && token === loopToken) {
        requestAnimationFrame(() => gameLoop(token));
    }
}

// ---------------- KEYBOARD CONTROLS ----------------

document.addEventListener("keydown", event => {
    const key = event.key;

    if (
        ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "]
            .includes(key)
    ) {
        event.preventDefault();
    }

    if (!gameRunning) return;

    keys[key] = true;
    keys[key.toLowerCase()] = true;

    if (key === " " || key === "Spacebar") {
        heating = true;
    }

    if (key.toLowerCase() === "e" && !event.repeat) {
        interactWithLatch();
    }
});

document.addEventListener("keyup", event => {
    keys[event.key] = false;
    keys[event.key.toLowerCase()] = false;

    if (event.key === " " || event.key === "Spacebar") {
        heating = false;
    }
});

window.addEventListener("blur", () => {
    heating = false;

    Object.keys(keys).forEach(key => {
        keys[key] = false;
    });
});

// ---------------- INITIAL SCREEN ----------------

function initializeGame() {
    highScore = Number(sessionStorage.getItem("jadeHighScore")) || 0;

    if (startButton) {
        startButton.textContent = "Start Adventure";
    }

    if (soundButton) {
        soundButton.textContent = "Sound: ON";
    }

    loadLevel(1);

    gameRunning = false;
    gameEnded = false;

    if (startScreen) {
        startScreen.style.display = "flex";
    }

    showMessage(
        "Welcome to Jade Bimetallic Adventure!\n" +
        "Collect Jade gems, activate both circuit latches, and unlock the gate."
    );

    updateDashboard();
    drawGame();
}

initializeGame();
