const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const livesEl = document.getElementById('lives');
const fireRateEl = document.getElementById('firerate');
const sqlIndicator = document.getElementById('sql-indicator');
const gameOverOverlay = document.getElementById('game-over');
const finalScoreEl = document.getElementById('final-score');

let ship = {
    x: 400,
    y: 400,
    width: 40,
    height: 40,
    color: '#38bdf8',
    speed: 5,
    lives: 3,
    score: 0,
    lastFire: 0
};

let bullets = [];
let enemies = [];
let enemySpeed = 2;
let initialFireRate = 500;
let currentFireRate = 500;
let enemiesDestroyed = 0;
let isGameOver = false;

let lastActionTime = 0;
const SQL_THROTTLE = 500;

const keys = {};
window.addEventListener('keydown', e => keys[e.code] = true);
window.addEventListener('keyup', e => keys[e.code] = false);

async function syncState() {
    if (isGameOver) return;
    console.log('📡 Syncing world state from server...');
    try {
        const res = await fetch('/api/state');
        const data = await res.json();
        if (data.world) {
            enemySpeed = data.world.ENEMY_SPEED;
            ship.speed = data.world.SHIP_SPEED;
            initialFireRate = data.world.FIRE_RATE;
            updateDifficulty();
            console.log('✅ World state updated:', data.world);
        }
    } catch (err) {
        console.error('❌ Sync failed', err);
    }
}

function updateDifficulty() {
    // Scaling fire rate: improve fire rate by 10ms per kill, floor at 100ms
    currentFireRate = Math.max(100, initialFireRate - (enemiesDestroyed * 10));
    fireRateEl.innerText = Math.round(currentFireRate);
}

async function triggerAction(action) {
    const now = Date.now();
    if (now - lastActionTime < SQL_THROTTLE && action !== 'game_over') return;
    lastActionTime = now;

    sqlIndicator.style.opacity = 1;
    setTimeout(() => sqlIndicator.style.opacity = 0, 800);

    try {
        await fetch('/api/action', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                action,
                x: ship.x,
                y: ship.y,
                score: ship.score,
                lives: ship.lives
            })
        });
    } catch (err) {
        console.error('Action trigger failed', err);
    }
}

function spawnEnemy() {
    if (isGameOver) return;
    enemies.push({
        x: Math.random() * (canvas.width - 30),
        y: -30,
        width: 30,
        height: 30,
        color: '#f43f5e'
    });
}

function endGame() {
    isGameOver = true;
    finalScoreEl.innerText = ship.score;
    gameOverOverlay.style.display = 'flex';
    triggerAction('game_over');
}

function update() {
    if (isGameOver) return;

    // Movement
    let moved = false;
    if (keys['ArrowLeft'] && ship.x > 0) {
        ship.x -= ship.speed;
        moved = true;
    }
    if (keys['ArrowRight'] && ship.x < canvas.width - ship.width) {
        ship.x += ship.speed;
        moved = true;
    }
    
    if (moved) triggerAction('move');
    
    // Firing
    const now = Date.now();
    if (keys['Space'] && now - ship.lastFire > currentFireRate) {
        bullets.push({ x: ship.x + ship.width / 2 - 2, y: ship.y, width: 4, height: 10 });
        ship.lastFire = now;
        triggerAction('move');
    }

    // Bullets
    bullets = bullets.filter(b => b.y > 0);
    bullets.forEach(b => b.y -= 7);

    // Enemies
    if (Math.random() < 0.02) spawnEnemy();
    enemies.forEach((e, i) => {
        e.y += enemySpeed;
        
        // Check collision with ship
        if (ship.x < e.x + e.width && ship.x + ship.width > e.x &&
            ship.y < e.y + e.height && ship.y + ship.height > e.y) {
            enemies.splice(i, 1);
            ship.lives--;
            livesEl.innerText = ship.lives;
            if (ship.lives <= 0) {
                endGame();
            } else {
                triggerAction('die');
            }
        }

        // Check collision with bullets
        bullets.forEach((b, bi) => {
            if (b.x < e.x + e.width && b.x + b.width > e.x &&
                b.y < e.y + e.height && b.y + b.height > e.y) {
                enemies.splice(i, 1);
                bullets.splice(bi, 1);
                ship.score += 100;
                enemiesDestroyed++;
                scoreEl.innerText = ship.score;
                updateDifficulty();
                triggerAction('hit');
            }
        });

        if (e.y > canvas.height) enemies.splice(i, 1);
    });
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Starfield
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    for(let i=0; i<30; i++) {
        const x = (Math.sin(Date.now() * 0.001 + i) * 400) + 400;
        const y = (Math.cos(Date.now() * 0.001 + i * 2) * 250) + 250;
        ctx.fillRect(x, y, 2, 2);
    }

    if (isGameOver) return;

    // Ship (Fighter Jet Shape)
    ctx.save();
    ctx.translate(ship.x + ship.width/2, ship.y + ship.height/2);
    
    // Engine Glow
    ctx.shadowBlur = 10 + Math.random() * 5;
    ctx.shadowColor = ship.color;
    
    // Ship Body
    ctx.fillStyle = ship.color;
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(20, 20);
    ctx.lineTo(0, 10);
    ctx.lineTo(-20, 20);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-2, -5, 4, 8);
    ctx.restore();
    
    // Bullets (Laser Bolts)
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#fbbf24';
    ctx.fillStyle = '#fbbf24';
    bullets.forEach(b => {
        ctx.fillRect(b.x, b.y, b.width, b.height);
    });

    // Enemies (Alien Ships)
    enemies.forEach(e => {
        ctx.save();
        ctx.translate(e.x + e.width/2, e.y + e.height/2);
        ctx.shadowBlur = 15;
        ctx.shadowColor = e.color;
        ctx.fillStyle = e.color;
        ctx.beginPath();
        ctx.moveTo(0, -15);
        ctx.lineTo(15, -5);
        ctx.lineTo(15, 5);
        ctx.lineTo(0, 15);
        ctx.lineTo(-15, 5);
        ctx.lineTo(-15, -5);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    });
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

syncState();
setInterval(syncState, 5000);
gameLoop();
