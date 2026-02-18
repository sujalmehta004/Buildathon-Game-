const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const gravityEl = document.getElementById('gravity');
const sqlIndicator = document.getElementById('sql-indicator');

let player = {
    x: 100,
    y: 300,
    width: 40,
    height: 40,
    color: '#38bdf8',
    vy: 0,
    jump_height: -15,
    isJumping: false,
    score: 0
};

let gravity = 0.8;
let lastActionTime = 0;
const ACTION_THROTTLE = 500; // Snowflake is slow, don't spam

// Keyboard Input
const keys = {};
window.addEventListener('keydown', e => keys[e.code] = true);
window.addEventListener('keyup', e => keys[e.code] = false);

async function syncState() {
    try {
        const res = await fetch('/api/state');
        const data = await res.json();
        if (data.world) {
            gravity = data.world.GRAVITY_POWER;
            player.jump_height = data.world.JUMP_HEIGHT;
            gravityEl.innerText = gravity.toFixed(2);
        }
    } catch (err) {
        console.error('Sync failed', err);
    }
}

async function triggerAction(action) {
    const now = Date.now();
    if (now - lastActionTime < ACTION_THROTTLE) return;
    lastActionTime = now;

    sqlIndicator.style.opacity = 1;
    setTimeout(() => sqlIndicator.style.opacity = 0, 800);

    try {
        await fetch('/api/action', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                action,
                x: player.x,
                y: player.y,
                score: player.score,
                is_jumping: player.isJumping
            })
        });
    } catch (err) {
        console.error('Action trigger failed', err);
    }
}

function update() {
    // Movement
    if (keys['ArrowLeft']) {
        player.x -= 5;
        triggerAction('move');
    }
    if (keys['ArrowRight']) {
        player.x += 5;
        triggerAction('move');
    }
    if (keys['ArrowUp'] && !player.isJumping) {
        player.vy = player.jump_height;
        player.isJumping = true;
        player.score += 10;
        scoreEl.innerText = player.score;
        triggerAction('jump');
    }

    // Physics
    player.vy += gravity;
    player.y += player.vy;

    // Ground collision
    if (player.y > canvas.height - player.height - 20) {
        player.y = canvas.height - player.height - 20;
        player.vy = 0;
        player.isJumping = false;
    }

    // Bounds
    if (player.x < 0) player.x = 0;
    if (player.x > canvas.width - player.width) player.x = canvas.width - player.width;
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Floor
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, canvas.height - 20, canvas.width, 20);

    // Draw Player
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.width, player.height);

    // Neon glow
    ctx.shadowBlur = 15;
    ctx.shadowColor = player.color;
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// Initial Sync and Start
syncState();
setInterval(syncState, 5000); // Sync world constants every 5s
gameLoop();
