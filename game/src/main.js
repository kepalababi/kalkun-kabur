// Kalkun Kabur — main: state, input, loop, sounds, screenshot poses.
// A turkey runs right across a farm at dusk. Jump the oven, knife, fence and hay;
// duck under the hanging DINNER sign. The farmer chases from behind: every stumble
// lets him close in, every corn and milestone pushes him back. Reach 1500 m to escape.
import { KK } from './config.js';
import { drawScene } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = KK.W;
canvas.height = KK.H;

// --- sound: tiny WebAudio bleeps, no audio files ---
let actx = null;
function beep(freq, dur, type, vol) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.type = type || 'square';
    o.frequency.value = freq;
    g.gain.value = vol || 0.05;
    o.connect(g);
    g.connect(actx.destination);
    o.start();
    g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur);
    o.stop(actx.currentTime + dur);
  } catch (e) { /* audio unavailable: play on silently */ }
}
function sfx(name) {
  if (name === 'jump') beep(520, 0.12, 'square', 0.04);
  else if (name === 'corn') { beep(880, 0.08, 'sine', 0.05); setTimeout(() => beep(1320, 0.1, 'sine', 0.05), 70); }
  else if (name === 'hit') { beep(140, 0.25, 'sawtooth', 0.07); setTimeout(() => beep(90, 0.3, 'sawtooth', 0.06), 90); }
  else if (name === 'win') { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 0.22, 'triangle', 0.06), i * 130)); }
  else if (name === 'lose') { [400, 300, 200, 140].forEach((f, i) => setTimeout(() => beep(f, 0.22, 'sawtooth', 0.05), i * 140)); }
}

function freshState() {
  return {
    mode: 'title',
    frame: 0,
    scroll: 0,
    score: 0,
    distance: 0,
    lives: KK.LIVES,
    cornCount: 0,
    speed: KK.BASE_SPEED,
    shake: 0,
    best: 0,
    turkey: { x: KK.TURKEY_X, y: KK.GROUND_Y, vy: 0, jumping: false, duck: false },
    farmer: { x: KK.FARMER_START_X },
    obstacles: [],
    cornsArr: [],
    spawnIn: 70,
    cornIn: 50,
    milestoneNext: KK.MILESTONE_M,
    invuln: 0,
  };
}

// The render module reads s.cornsArr (corn objects) and s.cornCount (collected).
let s = freshState();

function reset() {
  const best = s.best;
  s = freshState();
  s.best = best;
  s.mode = 'run';
}

function jump() {
  if (s.mode === 'title') { reset(); return; }
  if (s.mode === 'caught' || s.mode === 'escaped') { reset(); return; }
  if (!s.turkey.jumping) {
    s.turkey.vy = KK.JUMP_V;
    s.turkey.jumping = true;
    s.turkey.duck = false;
    sfx('jump');
  }
}

function duck(on) {
  if (s.mode !== 'run') return;
  s.turkey.duck = on && !s.turkey.jumping;
}

function spawnObstacle() {
  const types = ['oven', 'knife', 'fence', 'hay', 'sign', 'oven', 'fence', 'knife'];
  const type = types[Math.floor(Math.random() * types.length)];
  const def = KK.OBSTACLES[type];
  const y = type === 'sign' ? KK.GROUND_Y : KK.GROUND_Y;
  s.obstacles.push({ type, x: KK.W + 40, y, w: def.w, h: def.h, passed: false });
}

function spawnCorn() {
  // a small arc of 3 corns, sometimes at jump height
  const high = Math.random() < 0.5;
  const baseY = high ? KK.GROUND_Y - 150 : KK.GROUND_Y - 40;
  for (let i = 0; i < 3; i++) {
    s.cornsArr.push({ x: KK.W + 40 + i * 44, y: baseY - Math.abs(i - 1) * -18, got: false });
  }
}

function turkeyBox() {
  const t = s.turkey;
  // ducking flattens the hitbox so the hanging sign passes overhead
  const h = t.duck ? 30 : 52;
  return { x: t.x - 26, y: t.y - h, w: 52, h };
}

function hit(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function step() {
  s.frame++;
  if (s.mode !== 'run') return;
  if (s.shake > 0) s.shake -= 1;
  if (s.invuln > 0) s.invuln -= 1;

  // speed ramps up as the run goes on
  s.speed = Math.min(KK.MAX_SPEED, KK.BASE_SPEED + s.frame * KK.SPEED_RAMP);
  s.scroll += s.speed;
  s.distance = s.scroll / KK.PX_PER_M;
  s.score = Math.floor(s.distance) + s.cornCount * KK.CORN_SCORE + Math.floor(s.distance / KK.MILESTONE_M) * KK.MILESTONE_BONUS;

  // milestone: farmer drops back
  if (s.distance >= s.milestoneNext) {
    s.milestoneNext += KK.MILESTONE_M;
    s.farmer.x -= KK.MILESTONE_FALLBACK;
  }

  // turkey physics
  const t = s.turkey;
  if (t.jumping) {
    t.vy += KK.GRAVITY;
    t.y += t.vy;
    if (t.y >= KK.GROUND_Y) {
      t.y = KK.GROUND_Y;
      t.vy = 0;
      t.jumping = false;
    }
  }

  // spawn
  if (--s.spawnIn <= 0) {
    spawnObstacle();
    s.spawnIn = 90 + Math.floor(Math.random() * 70);
  }
  if (--s.cornIn <= 0) {
    spawnCorn();
    s.cornIn = 160 + Math.floor(Math.random() * 120);
  }

  // move world left
  for (const o of s.obstacles) o.x -= s.speed;
  for (const c of s.cornsArr) c.x -= s.speed;
  s.obstacles = s.obstacles.filter((o) => o.x + o.w > -80);
  s.cornsArr = s.cornsArr.filter((c) => c.x > -40);

  // farmer creeps forward slowly, faster when you are slow
  s.farmer.x += 0.55 + (KK.MAX_SPEED - s.speed) * 0.12;

  // corn pickup
  const tb = turkeyBox();
  for (const c of s.cornsArr) {
    if (!c.got && hit(tb, { x: c.x - 14, y: c.y - 18, w: 28, h: 36 })) {
      c.got = true;
      s.cornCount++;
      s.farmer.x -= KK.CORN_FALLBACK;
      sfx('corn');
    }
  }

  // obstacle collision
  if (s.invuln === 0) {
    for (const o of s.obstacles) {
      let ob;
      if (o.type === 'sign') {
        // the sign hangs: its danger zone is head height; ducking clears it
        ob = { x: o.x, y: KK.GROUND_Y - o.h - 30, w: o.w, h: o.h };
      } else {
        ob = { x: o.x, y: KK.GROUND_Y - o.h, w: o.w, h: o.h };
      }
      if (hit(tb, ob)) {
        s.lives--;
        s.invuln = KK.INVULN_FRAMES;
        s.shake = 14;
        s.farmer.x += KK.STUMBLE_PUSH;
        sfx('hit');
        break;
      }
    }
  }

  // caught?
  if (s.lives <= 0 || s.turkey.x - s.farmer.x <= KK.FARMER_CATCH_DX) {
    s.mode = 'caught';
    s.best = Math.max(s.best, s.score);
    sfx('lose');
    return;
  }
  // escaped?
  if (s.distance >= KK.GOAL_M) {
    s.mode = 'escaped';
    s.best = Math.max(s.best, s.score);
    sfx('win');
  }
}

function loop() {
  step();
  drawScene(ctx, s);
  requestAnimationFrame(loop);
}

// --- input ---
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
    e.preventDefault();
    jump();
  } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
    e.preventDefault();
    duck(true);
  } else if (e.code === 'KeyR') {
    if (s.mode === 'caught' || s.mode === 'escaped') reset();
  } else if (e.code === 'Enter') {
    if (s.mode === 'title') reset();
  }
});
window.addEventListener('keyup', (e) => {
  if (e.code === 'ArrowDown' || e.code === 'KeyS') duck(false);
});
canvas.addEventListener('pointerdown', () => {
  if (s.mode === 'title' || s.mode === 'caught' || s.mode === 'escaped') jump();
  else jump();
});

// --- screenshot poses: ?shot=title|run|escape (also window.SHOT) ---
export function bootShot() {
  const shot = window.SHOT || new URLSearchParams(location.search).get('shot');
  if (!shot) return;
  if (shot === 'title') {
    s.mode = 'title';
    s.best = 1240;
  } else if (shot === 'run') {
    s.mode = 'run';
    s.frame = 900;
    s.scroll = 6200;
    s.distance = 620;
    s.score = 870;
    s.lives = 2;
    s.cornCount = 14;
    s.speed = 8.4;
    s.turkey.y = KK.GROUND_Y - 70;
    s.turkey.jumping = true;
    s.turkey.vy = -6;
    s.farmer.x = 30;
    s.obstacles = [
      { type: 'oven', x: 560, y: KK.GROUND_Y, w: 74, h: 96, passed: false },
      { type: 'knife', x: 820, y: KK.GROUND_Y, w: 64, h: 54, passed: false },
      { type: 'sign', x: 1020, y: KK.GROUND_Y, w: 92, h: 44, passed: false },
    ];
    s.cornsArr = [
      { x: 420, y: KK.GROUND_Y - 150, got: false },
      { x: 464, y: KK.GROUND_Y - 168, got: false },
      { x: 508, y: KK.GROUND_Y - 150, got: false },
      { x: 700, y: KK.GROUND_Y - 40, got: false },
    ];
  } else if (shot === 'escape') {
    s.mode = 'escaped';
    s.score = 2140;
    s.distance = KK.GOAL_M;
    s.cornCount = 38;
    s.best = 2140;
    s.farmer.x = -140; // fully off-screen: no farmer, no shout bubble in this shot
  }
}

bootShot();
loop();
