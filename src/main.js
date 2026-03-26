const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const WORLD = {
  width: canvas.width,
  height: canvas.height,
  gravity: 1800,
  flapVelocity: -520,
  groundHeight: 88,
};

const state = {
  started: false,
  gameOver: false,
  score: 0,
  time: 0,
  bird: createBird(),
};

function createBird() {
  return {
    x: 126,
    y: WORLD.height * 0.42,
    radius: 18,
    velocityY: 0,
    rotation: 0,
  };
}

function resetGame() {
  state.started = false;
  state.gameOver = false;
  state.score = 0;
  state.time = 0;
  state.bird = createBird();
}

function flap() {
  if (state.gameOver) {
    resetGame();
  }

  state.started = true;
  state.bird.velocityY = WORLD.flapVelocity;
}

function update(delta) {
  state.time += delta;

  const { bird } = state;

  if (!state.started || state.gameOver) {
    bird.y = WORLD.height * 0.42 + Math.sin(state.time * 4) * 10;
    bird.rotation = -0.08;
    return;
  }

  bird.velocityY += WORLD.gravity * delta;
  bird.y += bird.velocityY * delta;
  bird.rotation = Math.max(-0.6, Math.min(1.2, bird.velocityY / 700));

  const ceiling = bird.radius;
  const floor = WORLD.height - WORLD.groundHeight - bird.radius;

  if (bird.y <= ceiling) {
    bird.y = ceiling;
    bird.velocityY = 0;
  }

  if (bird.y >= floor) {
    bird.y = floor;
    state.gameOver = true;
    state.started = false;
  }
}

function drawBackground() {
  ctx.fillStyle = "#7fd2ff";
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);

  ctx.fillStyle = "rgba(255,255,255,0.65)";
  drawCloud(100, 130, 58);
  drawCloud(300, 220, 40);
  drawCloud(360, 110, 32);

  ctx.fillStyle = "#ddf4bf";
  ctx.fillRect(0, WORLD.height - WORLD.groundHeight, WORLD.width, WORLD.groundHeight);

  ctx.fillStyle = "#8ac46a";
  ctx.fillRect(0, WORLD.height - 54, WORLD.width, 54);

  ctx.fillStyle = "#6aa651";
  for (let x = 0; x < WORLD.width; x += 28) {
    ctx.fillRect(x, WORLD.height - 54, 16, 10);
  }
}

function drawCloud(x, y, size) {
  ctx.beginPath();
  ctx.arc(x, y, size * 0.55, 0, Math.PI * 2);
  ctx.arc(x + size * 0.55, y - size * 0.1, size * 0.45, 0, Math.PI * 2);
  ctx.arc(x + size, y, size * 0.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawBird() {
  const { bird } = state;

  ctx.save();
  ctx.translate(bird.x, bird.y);
  ctx.rotate(bird.rotation);

  ctx.fillStyle = "#ffd54f";
  ctx.beginPath();
  ctx.arc(0, 0, bird.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#ff9f1c";
  ctx.beginPath();
  ctx.moveTo(10, -2);
  ctx.lineTo(28, 4);
  ctx.lineTo(10, 10);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#f4b400";
  ctx.beginPath();
  ctx.ellipse(-4, 5, 10, 6, -0.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#1f2d3d";
  ctx.beginPath();
  ctx.arc(5, -6, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawHud() {
  ctx.fillStyle = "rgba(20, 58, 82, 0.92)";
  ctx.font = "bold 42px Trebuchet MS";
  ctx.textAlign = "center";
  ctx.fillText(String(state.score), WORLD.width / 2, 74);

  ctx.font = "600 22px Trebuchet MS";

  if (!state.started && !state.gameOver) {
    ctx.fillText("Press Space to start", WORLD.width / 2, WORLD.height * 0.2);
  }

  if (state.gameOver) {
    ctx.fillText("Ground hit - press Space to retry", WORLD.width / 2, WORLD.height * 0.2);
  }
}

function render() {
  drawBackground();
  drawBird();
  drawHud();
}

let lastTime = performance.now();

function frame(now) {
  const delta = Math.min((now - lastTime) / 1000, 1 / 30);
  lastTime = now;

  update(delta);
  render();
  requestAnimationFrame(frame);
}

function handleAction(event) {
  if (event.type === "keydown" && !["Space", "ArrowUp"].includes(event.code)) {
    return;
  }

  event.preventDefault();
  flap();
}

window.addEventListener("keydown", handleAction);
canvas.addEventListener("pointerdown", handleAction);

render();
requestAnimationFrame(frame);
