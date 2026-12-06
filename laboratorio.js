const canvas = document.getElementById('trackCanvas');
const ctx = canvas.getContext('2d');
const massInput = document.getElementById('massInput');
const heightInput = document.getElementById('heightInput');
const frictionInput = document.getElementById('frictionInput');
const massValue = document.getElementById('massValue');
const heightValue = document.getElementById('heightValue');
const playButton = document.getElementById('playButton');
const resetButton = document.getElementById('resetButton');
const statusText = document.getElementById('statusText');

const g = 10;
let x = 0.08;
let speed = 0;
let running = false;
let lastTime = 0;
let animationId = null;
let dissipatedPerKg = 0;
let travelled = 0;

function trackHeight(t) {
  // Pista em formato de vale: começa alta, desce e sobe um pouco.
  return 0.12 + 1.55 * Math.pow(1 - t, 2) * (0.65 + 0.35 * Math.cos(Math.PI * t));
}
function slope(t) {
  const d = 0.001;
  return (trackHeight(Math.min(1, t + d)) - trackHeight(Math.max(0, t - d))) / (2 * d);
}
function trackMetrics(t) {
  const h = trackHeight(t);
  const initialH = Number(heightInput.value);
  const m = Number(massInput.value);
  const friction = frictionInput.checked;
  const initialEnergyPerKg = g * initialH;
  const gravitationalPerKg = g * h;
  const kineticPerKg = Math.max(0, initialEnergyPerKg - gravitationalPerKg - dissipatedPerKg);
  const totalMechanicalPerKg = gravitationalPerKg + kineticPerKg;
  return {
    m,
    ep: gravitationalPerKg * m,
    ec: kineticPerKg * m,
    em: totalMechanicalPerKg * m,
    dissipated: dissipatedPerKg * m,
    friction
  };
}
function draw() {
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  // fundo e grade discreta
  ctx.fillStyle = '#f6f9ff';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#e6edf8';
  ctx.lineWidth = 1;
  for (let gx = 30; gx < w; gx += 40) {
    ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
  }
  // chão
  ctx.strokeStyle = '#c8d5e7';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(25, h - 34); ctx.lineTo(w - 25, h - 34); ctx.stroke();

  const left = 42, right = w - 42, top = 38, bottom = h - 45;
  const px = t => left + t * (right - left);
  const py = t => bottom - (trackHeight(t) / 1.9) * (bottom - top);
  // trilho
  ctx.beginPath();
  for (let i = 0; i <= 180; i++) {
    const t = i / 180;
    if (i === 0) ctx.moveTo(px(t), py(t)); else ctx.lineTo(px(t), py(t));
  }
  ctx.strokeStyle = '#345d91'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.stroke();
  ctx.strokeStyle = '#9eb6d6'; ctx.lineWidth = 2; ctx.stroke();

  // linhas de referência de altura
  ctx.setLineDash([5, 5]); ctx.strokeStyle = '#9eb3cf'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(px(0), py(0)); ctx.lineTo(px(0), bottom); ctx.stroke();
  ctx.setLineDash([]);

  // bolinha
  const bx = px(x), by = py(x) - 12;
  ctx.beginPath(); ctx.arc(bx, by, 12, 0, Math.PI * 2);
  ctx.fillStyle = '#f29d38'; ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.arc(bx - 4, by - 4, 3, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();

  ctx.fillStyle = '#526780'; ctx.font = '12px Arial';
  ctx.fillText('INÍCIO', px(0) - 12, py(0) - 23);
  ctx.fillText('PISTA', px(.48) - 15, bottom + 24);
  ctx.fillText('FIM', px(1) - 7, py(1) - 22);
}
function updateReadouts() {
  const data = trackMetrics(x);
  const max = Math.max(1, Number(massInput.value) * g * Number(heightInput.value));
  const total = data.ep + data.ec + data.dissipated;
  const epPct = data.ep / max * 100;
  const ecPct = data.ec / max * 100;
  const dissPct = data.dissipated / max * 100;
  document.getElementById('epBar').style.width = `${Math.min(100, epPct)}%`;
  document.getElementById('ecBar').style.width = `${Math.min(100, ecPct)}%`;
  document.getElementById('dissBar').style.width = `${Math.min(100, dissPct)}%`;
  document.getElementById('epNumber').textContent = `${data.ep.toFixed(1)} J`;
  document.getElementById('ecNumber').textContent = `${data.ec.toFixed(1)} J`;
  document.getElementById('dissNumber').textContent = `${data.dissipated.toFixed(1)} J`;
  document.getElementById('emNumber').textContent = `${data.em.toFixed(1)} J`;
  document.getElementById('totalNumber').textContent = `${total.toFixed(1)} J`;
  massValue.textContent = `${massInput.value} kg`;
  heightValue.textContent = `${heightInput.value} m`;
  statusText.textContent = frictionInput.checked
    ? 'Atrito ligado: parte da energia mecânica é dissipada no modelo.'
    : 'Atrito desligado: a energia mecânica se conserva no modelo.';
}
function reset() {
  running = false;
  x = 0.08; speed = 0; dissipatedPerKg = 0; travelled = 0;
  playButton.textContent = '▶ Iniciar movimento';
  if (animationId) cancelAnimationFrame(animationId);
  draw(); updateReadouts();
}
function tick(timestamp) {
  if (!running) return;
  if (!lastTime) lastTime = timestamp;
  const dt = Math.min((timestamp - lastTime) / 1000, 0.035);
  lastTime = timestamp;
  const hNow = trackHeight(x);
  const dhdx = slope(x);
  const dsDx = Math.sqrt(1 + dhdx * dhdx);
  const gravityAlong = -g * dhdx / dsDx;
  const frictionAcceleration = frictionInput.checked ? 0.65 : 0;
  const acceleration = gravityAlong - frictionAcceleration;
  speed = Math.max(0, speed + acceleration * dt);
  const dx = (speed * dt) / (dsDx * 2.15);
  const oldX = x;
  x = Math.min(1, x + dx);
  const distance = Math.max(0, (x - oldX) * dsDx * 2.15);
  travelled += distance;
  if (frictionInput.checked) dissipatedPerKg += frictionAcceleration * distance;
  // A simulação termina ao alcançar o fim ou parar por falta de energia.
  const available = g * (Number(heightInput.value) - trackHeight(x)) - dissipatedPerKg;
  if (x >= 1 || available <= 0.002 && speed < 0.08) {
    running = false;
    playButton.textContent = '▶ Iniciar movimento';
    statusText.textContent = x >= 1 ? 'A bolinha chegou ao final da pista.' : 'A bolinha parou: a energia disponível não foi suficiente para continuar.';
  }
  draw(); updateReadouts();
  if (running) animationId = requestAnimationFrame(tick);
}
playButton.addEventListener('click', () => {
  if (running) {
    running = false; playButton.textContent = '▶ Continuar';
    if (animationId) cancelAnimationFrame(animationId);
  } else {
    if (x >= 1) reset();
    running = true; lastTime = 0; playButton.textContent = 'Ⅱ Pausar';
    animationId = requestAnimationFrame(tick);
  }
});
resetButton.addEventListener('click', reset);
[massInput, heightInput, frictionInput].forEach(el => el.addEventListener('input', reset));
window.addEventListener('resize', draw);
draw(); updateReadouts();
