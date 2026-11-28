// Kalkun Kabur — render: every canvas drawing routine. No game logic here,
// only drawing from a state object (see main.js).
import { KK } from './config.js';

const C = KK.COLORS;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawSky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, KK.H);
  g.addColorStop(0, C.skyTop);
  g.addColorStop(0.45, C.skyMid);
  g.addColorStop(0.75, C.skyLow);
  g.addColorStop(1, '#7a4a3a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, KK.W, KK.H);
  // low sun
  ctx.fillStyle = C.sun;
  ctx.beginPath();
  ctx.arc(1020, 300, 54, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,217,122,0.25)';
  ctx.beginPath();
  ctx.arc(1020, 300, 84, 0, Math.PI * 2);
  ctx.fill();
  // drifting clouds
  ctx.fillStyle = 'rgba(255,220,190,0.5)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 320 + t * 0.35) % (KK.W + 360)) - 180;
    const cy = 70 + i * 46;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 74, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 52, cy + 8, 54, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawHills(ctx, t) {
  // far hills (slow parallax)
  ctx.fillStyle = C.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, KK.GROUND_Y);
  for (let x = 0; x <= KK.W; x += 16) {
    const y = KK.GROUND_Y - 120 - Math.sin((x + t * 0.4) / 260) * 46 - Math.sin((x + t * 0.4) / 90) * 14;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(KK.W, KK.GROUND_Y);
  ctx.closePath();
  ctx.fill();
  // near hills (faster parallax)
  ctx.fillStyle = C.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, KK.GROUND_Y);
  for (let x = 0; x <= KK.W; x += 16) {
    const y = KK.GROUND_Y - 52 - Math.sin((x + t * 1.1) / 200) * 30;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(KK.W, KK.GROUND_Y);
  ctx.closePath();
  ctx.fill();
}

export function drawFarm(ctx, t) {
  // barn silhouette + trees, mid parallax
  const bx = 900 - ((t * 0.7) % 1600);
  ctx.fillStyle = '#5a2e2e';
  ctx.fillRect(bx, KK.GROUND_Y - 150, 150, 150);
  ctx.beginPath();
  ctx.moveTo(bx - 12, KK.GROUND_Y - 148);
  ctx.lineTo(bx + 75, KK.GROUND_Y - 210);
  ctx.lineTo(bx + 162, KK.GROUND_Y - 148);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a1e1e';
  ctx.fillRect(bx + 58, KK.GROUND_Y - 84, 34, 84);
  // trees
  ctx.fillStyle = '#2e4a2a';
  for (let i = 0; i < 4; i++) {
    const tx = ((i * 380 + 240 - t * 0.9) % (KK.W + 200)) - 100;
    ctx.beginPath();
    ctx.arc(tx, KK.GROUND_Y - 96, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4a3018';
    ctx.fillRect(tx - 6, KK.GROUND_Y - 60, 12, 60);
    ctx.fillStyle = '#2e4a2a';
  }
  // fence posts along the field
  ctx.fillStyle = C.fenceWood;
  for (let x = -((t * 2) % 90); x < KK.W; x += 90) {
    ctx.fillRect(x, KK.GROUND_Y - 34, 7, 34);
  }
  ctx.fillRect(0, KK.GROUND_Y - 30, KK.W, 5);
}

export function drawGround(ctx) {
  ctx.fillStyle = C.grass;
  ctx.fillRect(0, KK.GROUND_Y, KK.W, 14);
  ctx.fillStyle = C.dirt;
  ctx.fillRect(0, KK.GROUND_Y + 14, KK.W, KK.H - KK.GROUND_Y - 14);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let i = 0; i < 26; i++) {
    const x = (i * 97) % KK.W;
    ctx.fillRect(x, KK.GROUND_Y + 34 + (i % 4) * 12, 26, 5);
  }
}

function drawTurkeyShape(ctx, x, y, duck, runPhase, jumping) {
  ctx.save();
  ctx.translate(x, y);
  if (duck) ctx.scale(1.25, 0.62);
  // tail feathers
  ctx.fillStyle = C.feather;
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(-26, -18);
    ctx.rotate(i * 0.42);
    ctx.beginPath();
    ctx.ellipse(-16, 0, 22, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // body
  ctx.fillStyle = C.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(0, 0, 34, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C.turkeyDark;
  ctx.beginPath();
  ctx.ellipse(-6, 8, 26, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  // wing
  ctx.fillStyle = C.feather;
  ctx.beginPath();
  ctx.ellipse(-4, -4, 18, 11, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // head + neck
  ctx.fillStyle = C.turkeyHead;
  ctx.beginPath();
  ctx.arc(28, -30, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(20, -28, 12, 16);
  // beak + wattle
  ctx.fillStyle = C.beak;
  ctx.beginPath();
  ctx.moveTo(38, -32);
  ctx.lineTo(54, -27);
  ctx.lineTo(38, -23);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = C.wattle;
  ctx.beginPath();
  ctx.ellipse(34, -16, 5, 8, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // eye
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(31, -33, 3, 0, Math.PI * 2);
  ctx.fill();
  // legs
  ctx.strokeStyle = '#e8912d';
  ctx.lineWidth = 4;
  const step = jumping ? 0 : Math.sin(runPhase) * 10;
  ctx.beginPath();
  ctx.moveTo(-10, 22);
  ctx.lineTo(-10 + step, 34);
  ctx.moveTo(10, 22);
  ctx.lineTo(10 - step, 34);
  ctx.stroke();
  ctx.restore();
}

export function drawTurkey(ctx, s) {
  const bob = s.mode === 'run' && !s.turkey.jumping ? Math.sin(s.frame * 0.35) * 2 : 0;
  drawTurkeyShape(ctx, s.turkey.x, s.turkey.y + bob, s.turkey.duck, s.frame * 0.45, s.turkey.jumping);
}

export function drawFarmer(ctx, s) {
  const x = s.farmer.x;
  if (x < -120) return;
  const y = KK.GROUND_Y + 34;
  const pump = Math.sin(s.frame * 0.5) * 8;
  ctx.save();
  ctx.translate(x, y);
  // legs
  ctx.strokeStyle = '#2e3a4a';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(-8 + pump, 0);
  ctx.moveTo(0, -34);
  ctx.lineTo(8 - pump, 0);
  ctx.stroke();
  // body (overalls)
  ctx.fillStyle = C.farmerShirt;
  ctx.fillRect(-16, -78, 32, 46);
  ctx.fillStyle = '#2e3a4a';
  ctx.fillRect(-16, -52, 32, 20);
  // arms pumping
  ctx.strokeStyle = C.farmerSkin;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(14, -70);
  ctx.lineTo(30 - pump, -52);
  ctx.moveTo(-14, -70);
  ctx.lineTo(-30 + pump, -52);
  ctx.stroke();
  // head + hat
  ctx.fillStyle = C.farmerSkin;
  ctx.beginPath();
  ctx.arc(0, -92, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C.farmerHat;
  ctx.beginPath();
  ctx.ellipse(0, -102, 22, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-12, -118, 24, 18);
  // angry brows
  ctx.strokeStyle = '#1a1a1a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-8, -96);
  ctx.lineTo(-2, -93);
  ctx.moveTo(8, -96);
  ctx.lineTo(2, -93);
  ctx.stroke();
  ctx.restore();
  // shout bubble when close
  if (s.turkey.x - x < 260) {
    ctx.fillStyle = '#fff';
    rr(ctx, x + 10, y - 170, 150, 40, 10);
    ctx.fill();
    ctx.fillStyle = '#222';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('SINI KAU!', x + 22, y - 143);
  }
}

export function drawObstacle(ctx, o) {
  const y = KK.GROUND_Y;
  if (o.type === 'oven') {
    ctx.fillStyle = C.ovenBody;
    rr(ctx, o.x, y - o.h, o.w, o.h, 6);
    ctx.fill();
    ctx.fillStyle = C.ovenDoor;
    rr(ctx, o.x + 10, y - 62, o.w - 20, 48, 4);
    ctx.fill();
    ctx.fillStyle = '#ff8a3d';
    ctx.fillRect(o.x + 16, y - 52, o.w - 32, 8);
    ctx.fillStyle = '#333';
    ctx.fillRect(o.x + o.w / 2 - 4, y - o.h - 22, 8, 22);
    ctx.fillStyle = C.ovenBody;
    ctx.fillRect(o.x + o.w / 2 - 14, y - o.h - 26, 28, 6);
  } else if (o.type === 'knife') {
    // carving knife stuck blade-up in the ground
    ctx.fillStyle = C.knifeHandle;
    rr(ctx, o.x + 8, y - 16, o.w - 16, 16, 4);
    ctx.fill();
    ctx.fillStyle = C.knifeBlade;
    ctx.beginPath();
    ctx.moveTo(o.x + 10, y - 16);
    ctx.lineTo(o.x + o.w / 2, y - o.h);
    ctx.lineTo(o.x + o.w - 10, y - 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.moveTo(o.x + 14, y - 18);
    ctx.lineTo(o.x + o.w / 2 - 4, y - o.h + 8);
    ctx.lineTo(o.x + o.w / 2 + 2, y - o.h + 8);
    ctx.lineTo(o.x + 20, y - 18);
    ctx.closePath();
    ctx.fill();
  } else if (o.type === 'fence') {
    ctx.fillStyle = C.fenceWood;
    ctx.fillRect(o.x, y - o.h, 8, o.h);
    ctx.fillRect(o.x + o.w - 8, y - o.h, 8, o.h);
    ctx.fillRect(o.x, y - o.h + 8, o.w, 7);
    ctx.fillRect(o.x, y - 24, o.w, 7);
  } else if (o.type === 'hay') {
    ctx.fillStyle = C.hayGold;
    ctx.beginPath();
    ctx.arc(o.x + o.w / 2, y - o.h / 2, o.h / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a87a1e';
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.arc(o.x + o.w / 2, y - o.h / 2, o.h / 2 - 8 + i * 6, 0.4, Math.PI - 0.4);
      ctx.stroke();
    }
  } else if (o.type === 'sign') {
    // hanging Thanksgiving sign — duck under it
    ctx.strokeStyle = '#4a3018';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(o.x + 12, y - 150);
    ctx.lineTo(o.x + 12, y - o.h - 30);
    ctx.moveTo(o.x + o.w - 12, y - 150);
    ctx.lineTo(o.x + o.w - 12, y - o.h - 30);
    ctx.stroke();
    ctx.fillStyle = '#f2e3c4';
    rr(ctx, o.x, y - o.h - 30, o.w, o.h, 6);
    ctx.fill();
    ctx.fillStyle = '#8a2a1e';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DINNER!', o.x + o.w / 2, y - o.h - 8);
  }
}

export function drawCorn(ctx, c) {
  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.rotate(Math.sin(c.x * 0.05) * 0.2);
  ctx.fillStyle = C.cornYellow;
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a41e';
  for (let r = -1; r <= 1; r++) {
    for (let k = -1; k <= 1; k++) {
      ctx.beginPath();
      ctx.arc(k * 6, r * 9, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = '#3f7a2e';
  ctx.beginPath();
  ctx.moveTo(-8, 14);
  ctx.lineTo(0, 26);
  ctx.lineTo(8, 14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawHUD(ctx, s) {
  ctx.fillStyle = C.hudBg;
  rr(ctx, 16, 14, 560, 54, 12);
  ctx.fill();
  ctx.fillStyle = C.hudText;
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Skor ' + s.score, 32, 48);
  ctx.fillText('Jarak ' + Math.floor(s.distance) + ' m', 190, 48);
  // hearts
  for (let i = 0; i < KK.LIVES; i++) {
    const hx = 380 + i * 34;
    ctx.fillStyle = i < s.lives ? '#ff5a6e' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, 44);
    ctx.bezierCurveTo(hx - 12, 30, hx - 22, 42, hx, 54);
    ctx.bezierCurveTo(hx + 22, 42, hx + 12, 30, hx, 44);
    ctx.fill();
  }
  // goal progress
  const pw = 300;
  const px = KK.W - pw - 16;
  ctx.fillStyle = C.hudBg;
  rr(ctx, px, 14, pw, 54, 12);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  rr(ctx, px + 14, 34, pw - 28, 12, 6);
  ctx.fill();
  ctx.fillStyle = C.accent;
  const frac = Math.min(1, s.distance / KK.GOAL_M);
  rr(ctx, px + 14, 34, (pw - 28) * frac, 12, 6);
  ctx.fill();
  ctx.fillStyle = C.hudText;
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LOLOS di ' + KK.GOAL_M + ' m', px + pw / 2, 30);
  // danger warning
  const gap = s.turkey.x - s.farmer.x;
  if (s.mode === 'run' && gap < 200) {
    ctx.fillStyle = C.danger;
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PETANI MENDEKAT!', KK.W / 2, 110);
  }
}

export function drawTitle(ctx, s) {
  ctx.fillStyle = 'rgba(20,10,30,0.55)';
  ctx.fillRect(0, 0, KK.W, KK.H);
  ctx.fillStyle = C.accent;
  ctx.font = 'bold 92px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('KALKUN KABUR', KK.W / 2, 250);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('Lari dari santapan Thanksgiving!', KK.W / 2, 305);
  ctx.font = '20px sans-serif';
  ctx.fillStyle = C.hudText;
  ctx.fillText('SPASI / klik = lompat  •  ↓ / S = merunduk  •  lewati rintangan, pungut jagung', KK.W / 2, 350);
  ctx.fillText('Jangan sampai petani menangkapmu — lolos di ' + KK.GOAL_M + ' m!', KK.W / 2, 382);
  drawTurkeyShape(ctx, KK.W / 2 - 260, 470, false, 0, false);
  drawTurkeyShape(ctx, KK.W / 2 + 260, 470, false, 0, false);
  ctx.fillStyle = C.accent;
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('Tekan SPASI atau klik untuk mulai', KK.W / 2, 560);
  if (s.best > 0) {
    ctx.fillStyle = C.hudText;
    ctx.font = '20px sans-serif';
    ctx.fillText('Skor terbaik: ' + s.best, KK.W / 2, 600);
  }
}

export function drawEnd(ctx, s) {
  ctx.fillStyle = 'rgba(20,10,30,0.62)';
  ctx.fillRect(0, 0, KK.W, KK.H);
  if (s.mode === 'escaped') {
    ctx.fillStyle = '#7dff8a';
    ctx.font = 'bold 84px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('LOLOS!', KK.W / 2, 280);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('Kalkun berhasil kabur dari meja makan. Merdeka!', KK.W / 2, 335);
  } else {
    ctx.fillStyle = C.danger;
    ctx.font = 'bold 84px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('KETANGKEP!', KK.W / 2, 280);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('Petani menangkapmu... jadi santapan Thanksgiving.', KK.W / 2, 335);
  }
  ctx.fillStyle = C.hudText;
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('Skor ' + s.score + '   •   Jarak ' + Math.floor(s.distance) + ' m   •   Jagung ' + s.cornCount, KK.W / 2, 400);
  ctx.fillStyle = C.accent;
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('Tekan R atau klik untuk main lagi', KK.W / 2, 470);
}

export function drawScene(ctx, s) {
  ctx.save();
  if (s.shake > 0) {
    ctx.translate((Math.random() - 0.5) * s.shake, (Math.random() - 0.5) * s.shake);
  }
  drawSky(ctx, s.scroll);
  drawHills(ctx, s.scroll);
  drawFarm(ctx, s.scroll);
  drawGround(ctx);
  for (const c of s.cornsArr) if (!c.got) drawCorn(ctx, c);
  for (const o of s.obstacles) drawObstacle(ctx, o);
  drawFarmer(ctx, s);
  drawTurkey(ctx, s);
  ctx.restore();
  if (s.mode === 'run') drawHUD(ctx, s);
  if (s.mode === 'title') drawTitle(ctx, s);
  if (s.mode === 'caught' || s.mode === 'escaped') drawEnd(ctx, s);
}
