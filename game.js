const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Canvas setup
canvas.style.imageRendering = "pixelated";
canvas.style.position = "relative";
canvas.style.zIndex = "2";
canvas.style.color = "#293C7D";
ctx.imageSmoothingEnabled = false;

// Boss Size Constants
const BOSS1_WIDTH = 120;
const BOSS2_WIDTH = BOSS1_WIDTH * 4; // Tripled size (360px)

// --- WEB AUDIO API SOUND ENGINE ---
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;

function initAudio() {
    if (!audioCtx) {
        audioCtx = new AudioCtx();
    }
    if (audioCtx.state === "suspended") {
        audioCtx.resume();
    }
}

// Load sound files
const boss1Sound = new Audio('image/boss1.mp3');
boss1Sound.loop = false; // Disable direct looping

let boss1Timer = null; // Tracks the 2-second pause timer

// Automatically wait 2 seconds after the sound finishes, then replay
boss1Sound.addEventListener('ended', () => {
    boss1Timer = setTimeout(() => {
        boss1Sound.currentTime = 0;
        boss1Sound.play().catch(err => console.log("Audio waiting for user interaction:", err));
    }, 2000); // 2000ms = 2 seconds
});

const bossTransformSound = new Audio('image/bosstransform.mp3');
bossTransformSound.loop = true;
bossTransformSound.volume = 0.4;

function stopBoss1Timer() {
    if (boss1Timer) {
        clearTimeout(boss1Timer);
        boss1Timer = null;
    }
}

function playBoss1Music() {
    stopAllBossMusic();
    boss1Sound.currentTime = 0;
    boss1Sound.play().catch(err => console.log("Audio waiting for user interaction:", err));
}

function playBossTransformMusic() {
    stopBoss1Timer();
    boss1Sound.pause();
    boss1Sound.currentTime = 0;
    bossTransformSound.play().catch(err => console.log("Audio waiting for user interaction:", err));
}

function stopAllBossMusic() {
    stopBoss1Timer();
    boss1Sound.pause();
    boss1Sound.currentTime = 0;
    bossTransformSound.pause();
    bossTransformSound.currentTime = 0;
}

// 1. Start Game Sound
function playStartSound() {
    initAudio();
    const now = audioCtx.currentTime;
    const notes = [261.63, 329.63, 392.00, 523.25];
    notes.forEach((freq, i) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(freq, now + i * 0.07);
        gain.gain.setValueAtTime(0.12, now + i * 0.07);
        gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.07 + 0.12);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + i * 0.07);
        osc.stop(now + i * 0.07 + 0.12);
    });
}

// 2. Shoot Sound
function playShootSound() {
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(850, now);
    osc.frequency.exponentialRampToValueAtTime(150, now + 0.07);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.07);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
}

// 3. Shooter (Player) Hit Sound
function playPlayerHitSound() {
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.linearRampToValueAtTime(40, now + 0.2);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
}

// 4. Boss Hit Sound
function playBossHitSound() {
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(70, now + 0.05);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
}

// 5. Score Milestone Sound (+10 points)
function playScore10Sound() {
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    [587.33, 880.00].forEach((freq, i) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.08);
        gain.gain.setValueAtTime(0.18, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.08 + 0.16);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.16);
    });
}

// 6. Boss Shoot Fire Sound
function playBossShootSound() {
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(50, now + 0.1);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
}

// 7. Boss Transform Sound Effect
function playBossTransformSound() {
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.exponentialRampToValueAtTime(750, now + 0.85);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.9);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.9);
}

// 8. Game Over Sound
function playGameOverSound() {
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const notes = [400, 330, 270, 180];
    notes.forEach((freq, i) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(freq, now + i * 0.14);
        gain.gain.setValueAtTime(0.18, now + i * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.14 + 0.18);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + i * 0.14);
        osc.stop(now + i * 0.14 + 0.18);
    });
}

// DOM OVERLAY FOR ANIMATED GIFS
const bossOverlay = document.createElement("img");
bossOverlay.style.position = "absolute";
bossOverlay.style.pointerEvents = "none";
bossOverlay.style.imageRendering = "pixelated";
bossOverlay.style.zIndex = "3"; // Must be HIGHER than canvas (zIndex 2) during gameplay

bossOverlay.onload = () => {
    if (bossOverlay.naturalWidth && bossOverlay.naturalHeight) {
        chicken.h = chicken.w * (bossOverlay.naturalHeight / bossOverlay.naturalWidth);
    }
};

// Set image source after onload is assigned
bossOverlay.src = "image/boss1.gif";

// Ensure image is inserted into DOM even if script loads early
function attachBossOverlay() {
    if (canvas.parentNode && !bossOverlay.parentNode) {
        canvas.parentNode.style.position = "relative";
        canvas.parentNode.insertBefore(bossOverlay, canvas.nextSibling);
    }
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", attachBossOverlay);
} else {
    attachBossOverlay();
}

function updateBossOverlayPosition() {
    const rect = canvas.getBoundingClientRect();
    const parentRect = canvas.parentNode.getBoundingClientRect();
    
    bossOverlay.style.left = `${(rect.left - parentRect.left) + chicken.x}px`;
    bossOverlay.style.top = `${(rect.top - parentRect.top) + chicken.y}px`;
    bossOverlay.style.width = `${chicken.w}px`;
    bossOverlay.style.height = `${chicken.h}px`;
    bossOverlay.style.display = gameStarted ? "block" : "none";

    // Dim and tint the boss image red on Game Over, and drop zIndex under canvas
    if (gameOver) {
        bossOverlay.style.zIndex = "1"; 
        bossOverlay.style.filter = "brightness(0.4) sepia(1) hue-rotate(-50deg) saturate(4)";
        bossOverlay.style.opacity = "0.7";
    } else if (chicken.shrinkFrames > 0) {
        bossOverlay.style.zIndex = "3";
        bossOverlay.style.filter = "none";
        bossOverlay.style.opacity = (Math.floor(chicken.shrinkFrames / 2) % 2 === 0) ? "0.2" : "1.0";
    } else {
        bossOverlay.style.zIndex = "3";
        bossOverlay.style.filter = "none";
        bossOverlay.style.opacity = "1.0";
    }
}

function setBossImage(src, targetWidth) {
    chicken.w = targetWidth;

    if (bossOverlay.complete && bossOverlay.naturalWidth) {
        chicken.h = chicken.w * (bossOverlay.naturalHeight / bossOverlay.naturalWidth);
    }
    
    if (chicken.x + chicken.w > canvas.width) {
        chicken.x = canvas.width - chicken.w;
    }
    if (chicken.x < 0) chicken.x = 0;

    if (bossOverlay.src !== src && !bossOverlay.src.endsWith(src)) {
        bossOverlay.src = src;
    }
}

// Custom Arcade Font
const pixelFont = new FontFace('ArcadeFont', 'url(https://fonts.gstatic.com/s/pressstart2p/v15/e3t4euO8T-267oIAQAu6jDQyK3nVivNm4I81.woff2)');
pixelFont.load().then(function(font) {
    document.fonts.add(font);
});

// Game state
let gameStarted = false;
let score = 0;
let lastScoreMilestone = 0;
let gameOver = false;
let scorePopFrames = 0; 
let scoreRedFrames = 0; 

// Start Button Geometry
const startBtn = {
    x: canvas.width / 2 - 90,
    y: canvas.height / 2,
    w: 180,
    h: 50
};

// Phase 2 & Transformation State
let isCentering = false;
let isTransforming = false;
let isBoss2 = false;
let hasEvolved = false;
let transformTimer = 0;
let transformCenterX = 0;
let transformCenterY = 0;
let screenFlashFrames = 0;
let spiralAngle = 0; 
let boss2HitCount = 0;

// Player Setup
const player = {
    x: 175,
    y: 530,
    w: 50,
    h: 50,
    speed: 5,
    color: "#D2B65E",
    shakeFrames: 0, 
    flickerFrames: 0,
    shootCooldown: 0, 
    shootDelay: 8 
};

const playerSprite = [
    [0, 0, 1, 0, 0],
    [0, 1, 1, 1, 0],
    [1, 1, 1, 1, 1],
    [1, 1, 0, 1, 1],
    [1, 0, 0, 0, 1]
];

// Single Boss Object
const chicken = {
    x: (canvas.width - BOSS1_WIDTH) / 2,
    y: 50,
    w: BOSS1_WIDTH, 
    h: BOSS1_WIDTH, 
    speed: 9, 
    directionY: 1, 
    targetX: 150, 
    targetY: 50,  
    color: "red", 
    shrinkFrames: 0, 
    shootCooldown: 0,
    maxHp: 10,
    hp: 10
};

// Bullet arrays
let bullets = []; 
let bossBullets = []; 

// --- EVENT LISTENERS ---

canvas.addEventListener("mousemove", (e) => {
    if (!gameStarted || gameOver) return;
    const rect = canvas.getBoundingClientRect();
    player.x = (e.clientX - rect.left) - (player.w / 2);
    player.y = (e.clientY - rect.top) - (player.h / 2);
});

canvas.addEventListener("click", (e) => {
    if (!gameStarted) {
        const rect = canvas.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const clickY = e.clientY - rect.top;

        if (clickX >= startBtn.x && clickX <= startBtn.x + startBtn.w &&
            clickY >= startBtn.y && clickY <= startBtn.y + startBtn.h) {
            gameStarted = true;
            playStartSound();
            playBoss1Music();
        }
        return;
    }

    if (gameOver) {
        resetGame();
        playStartSound();
    }
});

function resetGame() {
    score = 0;
    lastScoreMilestone = 0;
    gameOver = false;
    isCentering = false;
    isBoss2 = false;
    hasEvolved = false;
    isTransforming = false;
    transformTimer = 0;
    spiralAngle = 0;
    boss2HitCount = 0;
    
    bossOverlay.style.zIndex = "3";
    bossOverlay.style.filter = "none";
    bossOverlay.style.opacity = "1.0";
    
    chicken.maxHp = 10;
    chicken.hp = 10;
    chicken.speed = 9;
    chicken.x = (canvas.width - BOSS1_WIDTH) / 2;
    chicken.y = 50;
    
    setBossImage("image/boss1.gif", BOSS1_WIDTH);
    playBoss1Music();
    
    bullets = [];
    bossBullets = [];
}

function triggerGameOver() {
    if (!gameOver) {
        gameOver = true;
        stopAllBossMusic();
        playGameOverSound();
    }
}

function shoot() {
    if (gameOver || !gameStarted) return;
    
    player.shakeFrames = 6; 

    bullets.push({
        x: player.x + player.w / 2,
        y: player.y,
        r: 6,
        speed: 10, 
        color: "yellow"
    });

    playShootSound();
}

// --- HELPER FUNCTIONS ---

function fillPixelatedRoundRect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x + 2, y, w - 4, h);
    ctx.fillRect(x, y + 2, w, h - 4);
    ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
}

// --- DRAWING FUNCTIONS ---

function drawStartScreen() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "white";
    ctx.font = "20px ArcadeFont, monospace";
    ctx.textAlign = "center";
    ctx.fillText("HARDEST GAME EVER", canvas.width / 2, canvas.height / 3);

    ctx.fillStyle = "black";
    ctx.fillRect(startBtn.x, startBtn.y, startBtn.w, startBtn.h);

    ctx.strokeStyle = "#28ECFF";
    ctx.lineWidth = 4;
    ctx.strokeRect(startBtn.x, startBtn.y, startBtn.w, startBtn.h);

    ctx.fillStyle = "#28ECFF";
    ctx.font = "14px ArcadeFont, monospace";
    ctx.fillText("START GAME", canvas.width / 2, startBtn.y + 30);

    ctx.textAlign = "left";
}

function drawPlayer() {
    let drawX = player.x;
    let drawY = player.y;

    if (player.shakeFrames > 0) {
        drawX += (Math.random() - 0.5) * 6;
        drawY += (Math.random() * 5) + 2;
    }

    if (player.flickerFrames > 0) {
        if (Math.floor(player.flickerFrames / 2) % 2 === 0) {
            ctx.globalAlpha = 0.4; 
        }
    }

    ctx.fillStyle = player.color;
    
    let pixelSize = player.w / 5; 
    for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 5; col++) {
            if (playerSprite[row][col] === 1) {
                ctx.fillRect(drawX + (col * pixelSize), drawY + (row * pixelSize), pixelSize, pixelSize);
            }
        }
    }
    
    ctx.globalAlpha = 1.0; 
}

// HEALTH BARS
function drawHealthBar() {
    if (isTransforming || isCentering || (bossOverlay.src && bossOverlay.src.includes("bosstransform"))) {
        return;
    }

    if (!isBoss2) {
        let barW = chicken.w;
        let barH = 10;
        let barX = chicken.x;
        let barY = chicken.y - 20;

        fillPixelatedRoundRect(barX - 2, barY - 2, barW + 4, barH + 4, "white");
        fillPixelatedRoundRect(barX, barY, barW, barH, "black");

        ctx.save();
        ctx.beginPath();
        ctx.rect(barX + 2, barY, barW - 4, barH);
        ctx.rect(barX, barY + 2, barW, barH - 4);
        ctx.rect(barX + 1, barY + 1, barW - 2, barH - 2);
        ctx.clip();

        ctx.fillStyle = (chicken.hp === 1) ? "#ff0000" : "#00ff00";

        let segmentW = barW / chicken.maxHp;
        for (let i = 0; i < chicken.hp; i++) {
            ctx.fillRect(barX + (i * segmentW), barY, segmentW - 1, barH);
        }
        ctx.restore();
    } else {
        let barW = chicken.w * 0.75; 
        let barH = 8;
        let barSpacing = 12; 
        let barX = chicken.x + (chicken.w - barW) / 2;
        
        let totalBars = 3;
        let hpPerBar = 5; 

        let totalStackHeight = (totalBars - 1) * barSpacing + barH; 
        let startY = (chicken.y + chicken.h / 2) - (totalStackHeight / 2);

        for (let b = 0; b < totalBars; b++) {
            let barY = startY + (b * barSpacing);

            let barMinHp = (totalBars - 1 - b) * hpPerBar;
            let currentBarHp = Math.max(0, Math.min(hpPerBar, chicken.hp - barMinHp));

            fillPixelatedRoundRect(barX - 2, barY - 2, barW + 4, barH + 4, "white");
            fillPixelatedRoundRect(barX, barY, barW, barH, "black");

            if (currentBarHp > 0) {
                ctx.save();
                ctx.beginPath();
                ctx.rect(barX + 2, barY, barW - 4, barH);
                ctx.rect(barX, barY + 2, barW, barH - 4);
                ctx.rect(barX + 1, barY + 1, barW - 2, barH - 2);
                ctx.clip();

                ctx.fillStyle = "#00ff00";
                let segmentW = barW / hpPerBar;
                for (let i = 0; i < currentBarHp; i++) {
                    ctx.fillRect(barX + (i * segmentW), barY, segmentW - 1, barH);
                }
                ctx.restore();
            }
        }
    }
}

// BULLETS
function drawBullets() {
    ctx.fillStyle = "#28ECFF";
    bullets.forEach(b => {
        ctx.fillRect(b.x - b.r/2, b.y - b.r/2, b.r, b.r*2);
    });

    bossBullets.forEach(b => {
        ctx.fillStyle = "#ff5555";
        ctx.fillRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
        
        ctx.fillStyle = "yellow";
        ctx.fillRect(b.x - b.r/2, b.y - b.r/2, b.r, b.r);
    });
}

function drawScore() {
    let baseSize = 20; 
    let fontSize = baseSize;

    if (scorePopFrames > 0) {
        let popAmount = Math.sin((scorePopFrames / 15) * Math.PI) * 10; 
        fontSize = baseSize + popAmount;
    }

    ctx.font = `${fontSize}px ArcadeFont, monospace`; 
    ctx.textAlign = "center";
    
    const text = `SCORE:${score}`;
    const x = canvas.width / 2;
    const y = 60;

    // --- STROKE (OUTLINE) ---
    ctx.strokeStyle = "black";
    ctx.lineWidth = 4;
    ctx.strokeText(text, x, y);

    // --- FILL (INNER TEXT) ---
    ctx.fillStyle = scoreRedFrames > 0 ? "#ff2222" : "white";
    ctx.fillText(text, x, y);

    ctx.textAlign = "left";
}

function drawScreenEffects() {
    if (isTransforming) {
        let pulseAlpha = 0.35 + Math.sin(transformTimer * 0.2) * 0.15;
        ctx.fillStyle = `rgba(255, 255, 255, ${pulseAlpha})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    if (screenFlashFrames > 0) {
        ctx.fillStyle = (Math.floor(screenFlashFrames / 2) % 2 === 0) ? "white" : "#ff0000";
        ctx.globalAlpha = 0.6;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.globalAlpha = 1.0;
        screenFlashFrames--;
    }
}

// --- TRANSFORMATION SEQUENCE ---

function startBossTransformation() {
    playBossTransformMusic();
    isTransforming = true;
    transformTimer = 60; 
    
    transformCenterX = chicken.x + chicken.w / 2;
    transformCenterY = chicken.y + chicken.h / 2;
    
    setBossImage("image/bosstransform.gif", BOSS2_WIDTH);
    playBossTransformSound();
}

function triggerBoss2Evolution() {
    isBoss2 = true;
    screenFlashFrames = 30;   
    boss2HitCount = 0; 
    
    chicken.maxHp = 15;
    chicken.hp = 15;
    chicken.speed = 2; 
    chicken.directionY = 1;
    
    setBossImage("image/boss2.gif", BOSS2_WIDTH);
    chicken.x = transformCenterX - BOSS2_WIDTH / 2;
    chicken.y = transformCenterY - chicken.h / 2;
}

function updatePlayer() {
    if (player.x < 0) player.x = 0;
    if (player.x + player.w > canvas.width) player.x = canvas.width - player.w;
    if (player.y < 0) player.y = 0;
    if (player.y + player.h > canvas.height) player.y = canvas.height - player.h;

    if (player.shakeFrames > 0) player.shakeFrames--;
    if (player.flickerFrames > 0) player.flickerFrames--;

    if (player.shootCooldown > 0) {
        player.shootCooldown--;
    } else {
        shoot();
        player.shootCooldown = player.shootDelay;
    }
}

function updateChicken() {
    if (!hasEvolved) {
        chicken.hp = Math.max(1, 10 - Math.floor(score / 9.0));
    }

    if (isCentering) {
        let targetX = (canvas.width - chicken.w) / 2;
        let targetY = (canvas.height / 2.5) - (chicken.h / 2);
        
        let dx = targetX - chicken.x;
        let dy = targetY - chicken.y;
        let dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 6) {
            chicken.x = targetX;
            chicken.y = targetY;
        } else {
            chicken.x += (dx / dist) * 6;
            chicken.y += (dy / dist) * 6;
        }

        if (score >= 90 && !hasEvolved) {
            hasEvolved = true;
            isCentering = false;
            startBossTransformation();
        }
        return;
    }

    if (isTransforming) {
        transformTimer--;
        
        let scaleProgress = (60 - transformTimer) / 60; 
        let baseWidth = BOSS1_WIDTH + (BOSS2_WIDTH - BOSS1_WIDTH) * scaleProgress;
        let pulse = Math.sin(scaleProgress * Math.PI) * 25; 
        let currentWidth = baseWidth + pulse;
        
        setBossImage("image/bosstransform.gif", currentWidth);
        
        chicken.x = transformCenterX - currentWidth / 2;
        chicken.y = transformCenterY - chicken.h / 2;

        if (transformTimer <= 0) {
            isTransforming = false;
            triggerBoss2Evolution();
        }
        return; 
    }

    if (isBoss2) {
        chicken.y += chicken.speed * chicken.directionY;

        let minY = (canvas.height / 3) - (chicken.h / 2) - 30;
        let maxY = (canvas.height / 3) - (chicken.h / 2) + 50;

        if (chicken.y >= maxY) {
            chicken.directionY = -1;
        } else if (chicken.y <= minY) {
            chicken.directionY = 1;
        }
    } else {
        let dx = chicken.targetX - chicken.x;
        let dy = chicken.targetY - chicken.y;
        let distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < chicken.speed) {
            chicken.targetX = Math.random() * (canvas.width - chicken.w);
            let maxAllowedY = (canvas.height * (2/3)) - chicken.h;
            chicken.targetY = Math.random() * maxAllowedY;
        } else {
            chicken.x += (dx / distance) * chicken.speed;
            chicken.y += (dy / distance) * chicken.speed;
        }
    }

    if (chicken.shrinkFrames > 0) chicken.shrinkFrames--;
    if (chicken.shootCooldown > 0) chicken.shootCooldown--;
    
    if (chicken.shootCooldown <= 0) {
        if (isBoss2) {
            const spawnX = chicken.x + chicken.w / 2;
            const spawnY = chicken.y + chicken.h / 2;
            const bulletSpeed = 7; 
            const arms = 8;     

            for (let i = 0; i < arms; i++) {
                let angle = spiralAngle + (i * Math.PI * 2) / arms;
                bossBullets.push({
                    x: spawnX,
                    y: spawnY,
                    r: 8, 
                    speedX: Math.cos(angle) * bulletSpeed,
                    speedY: Math.sin(angle) * bulletSpeed
                });
            }
            
            spiralAngle += 0.2; 
            chicken.shootCooldown = 4;
            playBossShootSound();
        } else {
            let spawnX = chicken.x + chicken.w / 2;
            let spawnY = chicken.y + chicken.h;
            let bulletSpeedY = 8;

            bossBullets.push({ x: spawnX, y: spawnY, r: 6, speedY: bulletSpeedY, speedX: 0 });
            bossBullets.push({ x: spawnX, y: spawnY, r: 6, speedY: bulletSpeedY, speedX: -3 });
            bossBullets.push({ x: spawnX, y: spawnY, r: 6, speedY: bulletSpeedY, speedX: 3 });
            chicken.shootCooldown = 40; 
            playBossShootSound();
        }
    }
}

function updateBullets() {
    for (let i = 0; i < bullets.length; i++) {
        bullets[i].y -= bullets[i].speed;
        if (bullets[i].y < 0) {
            bullets.splice(i, 1);
            i--;
        }
    }

    for (let i = 0; i < bossBullets.length; i++) {
        bossBullets[i].y += bossBullets[i].speedY;
        bossBullets[i].x += bossBullets[i].speedX;

        if (bossBullets[i].y > canvas.height || bossBullets[i].x < 0 || bossBullets[i].x > canvas.width) {
            bossBullets.splice(i, 1);
            i--;
        }
    }
}

function checkCollisions() {
    for (let i = 0; i < bullets.length; i++) {
        let b = bullets[i];
        let testX = b.x;
        let testY = b.y;

        if (b.x < chicken.x) testX = chicken.x; 
        else if (b.x > chicken.x + chicken.w) testX = chicken.x + chicken.w; 

        if (b.y < chicken.y) testY = chicken.y; 
        else if (b.y > chicken.y + chicken.h) testY = chicken.y + chicken.h; 

        let distX = b.x - testX;
        let distY = b.y - testY;
        let distance = Math.sqrt((distX * distX) + (distY * distY));

        if (distance <= b.r) {
            score++;
            playBossHitSound();

            let currentMilestone = Math.floor(score / 10);
            if (currentMilestone > lastScoreMilestone) {
                playScore10Sound();
                lastScoreMilestone = currentMilestone;
            }

            chicken.shrinkFrames = 8; 
            scorePopFrames = 15; 

            if (score >= 85 && score < 90 && !hasEvolved && !isCentering) {
                isCentering = true;
            }

            if (score >= 90 && !hasEvolved) {
                hasEvolved = true;
                isCentering = false;
                startBossTransformation();
            }

            if (isBoss2) {
                boss2HitCount++;
                if (boss2HitCount >= 10) {
                    chicken.hp -= 1;
                    boss2HitCount = 0;
                    if (chicken.hp <= 0) {
                        triggerGameOver();
                    }
                }
            }

            bullets.splice(i, 1);
            i--;
        }
    }

    for (let i = 0; i < bossBullets.length; i++) {
        let b = bossBullets[i];

        let hitX = b.x + b.r >= player.x && b.x - b.r <= player.x + player.w;
        let hitY = b.y + b.r >= player.y && b.y - b.r <= player.y + player.h;

        if (hitX && hitY) {
            if (player.flickerFrames === 0) {
                player.flickerFrames = 12;
                playPlayerHitSound();

                if (isBoss2) {
                    score = Math.max(0, score - 10);
                    screenFlashFrames = 10;
                } else {
                    score = Math.max(0, score - 1);
                }
                
                scoreRedFrames = 20;

                if (score <= 0) {
                    triggerGameOver();
                }
            }

            bossBullets.splice(i, 1);
            i--;
        }
    }
}

// --- MAIN GAME LOOP ---

// --- MAIN GAME LOOP (LOCKED TO 24 FPS) ---

let lastTime = 0;
const targetFPS = 24;
const frameInterval = 1000 / targetFPS; // ~41.67ms per frame

function update(timestamp) {
    ctx.imageSmoothingEnabled = false;

    if (!lastTime) lastTime = timestamp;
    const elapsed = timestamp - lastTime;

    if (elapsed >= frameInterval) {
        lastTime = timestamp - (elapsed % frameInterval);

        if (!gameStarted) {
            bossOverlay.style.display = "none";
            drawStartScreen();
            requestAnimationFrame(update);
            return;
        }

        // 1. Clear Frame
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // 2. Mechanics Updates
        if (!gameOver) {
            updatePlayer();
            updateBullets();
            updateChicken();
            checkCollisions();
        }
        updateBossOverlayPosition();

        if (scorePopFrames > 0) scorePopFrames--;
        if (scoreRedFrames > 0) scoreRedFrames--;

        // 3. Render Stack
        drawPlayer();
        drawBullets();
        drawHealthBar();
        drawScore();
        drawScreenEffects(); 

        // 4. Game Over Screen
        if (gameOver) {
            ctx.fillStyle = "#E7060C";
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            ctx.fillStyle = "white";
            ctx.font = "28px ArcadeFont, monospace";
            ctx.textAlign = "center";
            ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2 - 10);

            ctx.font = "12px ArcadeFont, monospace";
            ctx.fillText("CLICK TO RESTART", canvas.width / 2, canvas.height / 2 + 30);
            ctx.textAlign = "left";
        }
    }

    requestAnimationFrame(update);
}

// Start game loop
requestAnimationFrame(update);