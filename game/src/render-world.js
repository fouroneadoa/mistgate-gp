// Glasshouse world: morning sun upper-left, arched glass, mist, three depth layers.
import { projectRoad, screenForAhead } from './track.js';
import { drawKart, wobbleLine } from './karts.js';

function rng(seed) { let a = seed >>> 0; return () => (a = (a * 1664525 + 1013904223) >>> 0) / 4294967296; }
function blob(ctx, x, y, r, fill) {
  ctx.beginPath();
  for (let i = 0; i <= 8; i++) {
    const a = i / 8 * Math.PI * 2, rr = r * (0.9 + 0.13 * Math.sin(a * 3 + x));
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr * 0.72;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
export function drawSkyAndGlass(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, '#ffe9b8'); g.addColorStop(0.34, '#cfe8c9');
  g.addColorStop(0.52, '#8fbf8a'); g.addColorStop(1, '#4e7d4a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720);
  // sun + diagonal rays from upper-left
  const sun = ctx.createRadialGradient(150, 70, 8, 150, 70, 300);
  sun.addColorStop(0, 'rgba(255,252,210,0.98)'); sun.addColorStop(0.25, 'rgba(255,226,140,0.55)');
  sun.addColorStop(1, 'rgba(255,226,140,0)');
  ctx.fillStyle = sun; ctx.fillRect(0, 0, 900, 560);
  ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = '#fff7cf';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(90 + i * 70, 0); ctx.lineTo(180 + i * 70, 0);
    ctx.lineTo(760 + i * 90, 720); ctx.lineTo(560 + i * 90, 720); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // distant foliage silhouettes through the glass (far layer, misted)
  const r = rng(42);
  for (let i = 0; i < 26; i++) {
    blob(ctx, r() * 1280, 210 + r() * 110, 42 + r() * 70,
      `rgba(${70 + r() * 40},${125 + r() * 40},80,${0.35 + r() * 0.3})`);
  }
  // arched glass ribs converging to the vanishing point
  ctx.strokeStyle = 'rgba(74,96,84,0.75)'; ctx.lineWidth = 5;
  for (const off of [-620, -430, -250, -90, 90, 250, 430, 620]) {
    ctx.beginPath(); ctx.moveTo(640 + off * 1.55, 720);
    ctx.quadraticCurveTo(640 + off * 1.25, 60, 640 + off * 0.22, 268); ctx.stroke();
  }
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(74,96,84,0.5)';
  for (const [y, spread] of [[120, 560], [190, 470], [250, 390]]) {
    ctx.beginPath(); ctx.moveTo(640 - spread, y + 90);
    ctx.quadraticCurveTo(640, y - 70, 640 + spread, y + 90); ctx.stroke();
  }
  // thin mist bands over the far layer (atmospheric perspective)
  for (const [y, a] of [[262, 0.5], [292, 0.38], [330, 0.22]]) {
    const mg = ctx.createLinearGradient(0, y - 26, 0, y + 26);
    mg.addColorStop(0, 'rgba(255,250,230,0)'); mg.addColorStop(0.5, `rgba(255,250,230,${a})`);
    mg.addColorStop(1, 'rgba(255,250,230,0)');
    ctx.fillStyle = mg; ctx.fillRect(0, y - 26, 1280, 52);
  }
}
function leaf(ctx, x, y, len, ang, fill) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.beginPath(); ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -len * 0.22, len, 0);
  ctx.quadraticCurveTo(len * 0.5, len * 0.2, 0, 0);
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = 'rgba(24,52,34,0.55)'; ctx.lineWidth = 2;
  wobbleLine(ctx, 4, 0, len - 6, 0, 3); ctx.restore();
}
function orchid(ctx, x, y, s, colour) {
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2 - 0.5;
    ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * 13 * s, y + Math.sin(a) * 11 * s,
      13 * s, 8 * s, a, 0, Math.PI * 2); ctx.fillStyle = colour; ctx.fill();
  }
  ctx.beginPath(); ctx.arc(x, y, 5 * s, 0, Math.PI * 2); ctx.fillStyle = '#fff3b0'; ctx.fill();
}
export function drawSidePlants(ctx, state, mode) {
  const r = rng(mode === 'fern' ? 7 : mode === 'finish' ? 11 : 5);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 15; i++) {
      const t = i / 15, y = 300 + Math.pow(t, 1.6) * 400;
      const x = 640 + side * (120 + Math.pow(t, 1.5) * 620) + (r() - 0.5) * 60;
      const s = 0.35 + t * 1.5;
      blob(ctx, x, y, 34 * s, i % 2 ? '#3f7a45' : '#57915a');
      leaf(ctx, x, y, 74 * s, side > 0 ? 2.7 : 0.45, '#2f6b3e');
      leaf(ctx, x, y - 8 * s, 58 * s, side > 0 ? 3.4 : -0.25, '#6aae6f');
      if (i % 3 === 0) orchid(ctx, x + side * 18 * s, y - 22 * s, s,
        ['#e75480', '#f2a7c3', '#c77dbb', '#f6c453'][i % 4]);
    }
  }
  if (mode === 'fern') { // fronds arch overhead: the tunnel of shot 2
    for (let i = 0; i < 11; i++) {
      leaf(ctx, -20 + i * 26, 64 + (i % 3) * 20, 198, 0.36 + i * 0.045, i % 2 ? 'rgba(34,92,52,0.9)' : 'rgba(52,120,66,0.88)');
      leaf(ctx, 1300 - i * 26, 64 + (i % 3) * 20, 198, Math.PI - 0.36 - i * 0.045, i % 2 ? 'rgba(34,92,52,0.9)' : 'rgba(52,120,66,0.88)');
    }
  }
  if (mode === 'orchid') { // flowering arch framing shot 1
    ctx.strokeStyle = '#5d7a45'; ctx.lineWidth = 13;
    ctx.beginPath(); ctx.moveTo(150, 560); ctx.quadraticCurveTo(640, 60, 1130, 560); ctx.stroke();
    const r2 = rng(99);
    for (let i = 0; i < 22; i++) {
      const t = i / 21, x = 150 + t * 980, y = 560 - Math.sin(t * Math.PI) * 430 + (r2() - 0.5) * 34;
      orchid(ctx, x, y, 1.1 + r2() * 0.9, ['#e75480', '#f6c453', '#f2a7c3'][i % 3]);
      leaf(ctx, x, y + 16, 66, t < 0.5 ? 0.7 : 2.4, '#3f7a45');
    }
  }
}

export function drawRoad(ctx, state) {
  const strips = projectRoad(0, state.distance, state.playerX, state.curveSeed);
  // soil banks either side of the terracotta track
  const bank = ctx.createLinearGradient(0, 292, 0, 720);
  bank.addColorStop(0, '#7fa366'); bank.addColorStop(1, '#4e7d4a');
  ctx.fillStyle = bank; ctx.fillRect(0, 292, 1280, 428);
  // hedge row breaking the horizon line + flower beds sweeping to the camera
  const hr = rng(31);
  for (let x = -20; x < 1300; x += 46) {
    blob(ctx, x + hr() * 22, 300 + hr() * 14, 30 + hr() * 22, hr() > 0.5 ? '#5d8a52' : '#6d9a5e');
    if (hr() > 0.55) orchid(ctx, x + 14, 292 + hr() * 12, 0.55, ['#e75480', '#f6c453', '#f2a7c3'][Math.floor(hr() * 3)]);
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 46; i++) {
      const t = hr(), y = 330 + Math.pow(t, 1.5) * 360;
      const roadEdge = 640 + side * (70 + Math.pow(t, 1.5) * 560);
      const x = roadEdge + side * (36 + hr() * 300 * (0.3 + t));
      if (x < 8 || x > 1272) continue;
      blob(ctx, x, y, 12 + t * 34, hr() > 0.5 ? '#2f6b3e' : '#86b06a');
      if (hr() > 0.3) orchid(ctx, x + (hr() - 0.5) * 26, y - 8 - t * 14, 0.4 + t * 0.9,
        ['#e75480', '#f6c453', '#f2a7c3', '#c77dbb'][Math.floor(hr() * 4)]);
    }
    // terracotta pots with shrubs marching down each bank
    for (let i = 0; i < 5; i++) {
      const t = 0.25 + i * 0.18, y = 330 + Math.pow(t, 1.5) * 360;
      const x = 640 + side * (150 + Math.pow(t, 1.5) * 640);
      const s = 0.5 + t * 1.1;
      blob(ctx, x, y - 26 * s, 30 * s, '#2f6b3e');
      ctx.beginPath(); ctx.moveTo(x - 20 * s, y - 12 * s); ctx.lineTo(x + 20 * s, y - 12 * s);
      ctx.lineTo(x + 14 * s, y + 20 * s); ctx.lineTo(x - 14 * s, y + 20 * s); ctx.closePath();
      ctx.fillStyle = '#b45a38'; ctx.fill();
      ctx.fillStyle = '#8f4429'; ctx.fillRect(x - 22 * s, y - 18 * s, 44 * s, 8 * s);
    }
  }
  for (let i = strips.length - 2; i >= 0; i--) {
    const a = strips[i], b = strips[i + 1];
    const band = Math.floor(a.dist / 90) % 2;
    ctx.beginPath();
    ctx.moveTo(a.centre - a.half, a.y); ctx.lineTo(a.centre + a.half, a.y);
    ctx.lineTo(b.centre + b.half, b.y); ctx.lineTo(b.centre - b.half, b.y); ctx.closePath();
    ctx.fillStyle = band ? '#c96f4a' : '#bd6440'; ctx.fill();
    // cream kerbs + centre dashes
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(a.centre + side * a.half, a.y); ctx.lineTo(a.centre + side * (a.half + 8 + a.t * 22), a.y);
      ctx.lineTo(b.centre + side * (b.half + 8 + b.t * 22), b.y); ctx.lineTo(b.centre + side * b.half, b.y);
      ctx.closePath(); ctx.fillStyle = band ? '#f7ead2' : '#a63d40'; ctx.fill();
    }
    if (band) {
      ctx.beginPath();
      ctx.moveTo(a.centre - 3 - a.t * 7, a.y); ctx.lineTo(a.centre + 3 + a.t * 7, a.y);
      ctx.lineTo(b.centre + 3 + b.t * 7, b.y); ctx.lineTo(b.centre - 3 - b.t * 7, b.y);
      ctx.closePath(); ctx.fillStyle = 'rgba(255,246,221,0.85)'; ctx.fill();
    }
  }
  // scattered petals on the terracotta (hand-drawn texture)
  const r = rng(1234);
  for (let i = 0; i < 90; i++) {
    const s = strips[Math.floor(r() * strips.length)];
    ctx.beginPath(); ctx.ellipse(s.centre + (r() - 0.5) * s.half * 1.7, s.y,
      2 + r() * 5 * s.t, 1.5 + r() * 3 * s.t, r() * 3, 0, Math.PI * 2);
    ctx.fillStyle = ['rgba(255,183,197,0.7)', 'rgba(255,243,176,0.7)', 'rgba(255,255,255,0.55)'][i % 3];
    ctx.fill();
  }
}
export function drawMistGate(ctx, state, ahead, width, label) {
  const p = screenForAhead(ahead, 0, state.playerX, state.curveSeed, state.distance);
  const gw = p.half * (width / 8) * 1.25, top = p.y - 235 * p.scale, base = p.y + 8;
  // mist curtain: one soft veil with drifting vertical streaks, wider = wider
  const veil = ctx.createLinearGradient(p.x - gw, 0, p.x + gw, 0);
  veil.addColorStop(0, 'rgba(238,255,248,0)'); veil.addColorStop(0.18, 'rgba(238,255,248,0.42)');
  veil.addColorStop(0.5, 'rgba(244,255,250,0.55)'); veil.addColorStop(0.82, 'rgba(238,255,248,0.42)');
  veil.addColorStop(1, 'rgba(238,255,248,0)');
  ctx.fillStyle = veil;
  ctx.beginPath(); ctx.roundRect(p.x - gw, top, gw * 2, base - top, 40 * p.scale); ctx.fill();
  ctx.save(); ctx.globalAlpha = 0.16; ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(1.5, 3.5 * p.scale); ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const x = p.x - gw * 0.85 + i * gw * 0.21;
    wobbleLine(ctx, x, top + 14 * p.scale, x + 10 * p.scale, base - 12 * p.scale, 7 * p.scale);
  }
  ctx.restore();
  // bamboo posts + hanging sign naming the gate width
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#7a9a52'; ctx.fillRect(p.x + side * gw - 7 * p.scale, top - 26 * p.scale, 14 * p.scale, base - top + 26 * p.scale);
    ctx.fillStyle = '#5d7a45';
    for (let i = 0; i < 5; i++) ctx.fillRect(p.x + side * gw - 8 * p.scale, top + i * (base - top) / 5, 16 * p.scale, 4 * p.scale);
    orchid(ctx, p.x + side * gw, top - 30 * p.scale, p.scale * 1.2, '#e75480');
  }
  ctx.strokeStyle = '#5d7a45'; ctx.lineWidth = Math.max(3, 9 * p.scale);
  ctx.beginPath(); ctx.moveTo(p.x - gw, top - 18 * p.scale);
  ctx.quadraticCurveTo(p.x, top - 64 * p.scale, p.x + gw, top - 18 * p.scale); ctx.stroke();
  if (label) {
    ctx.save(); ctx.font = `900 ${Math.max(15, 30 * p.scale)}px Georgia, serif`;
    const w = ctx.measureText(label).width + 30;
    ctx.beginPath(); ctx.roundRect(p.x - w / 2, top - 104 * p.scale, w, 42 * p.scale + 8, 12);
    ctx.fillStyle = '#fff8e1'; ctx.fill(); ctx.strokeStyle = '#a63d40'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#7c2d3e'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, p.x, top - 82 * p.scale); ctx.restore();
  }
  return p;
}
export function drawFinishArch(ctx, state, ahead) {
  const p = screenForAhead(ahead, 0, state.playerX, state.curveSeed, state.distance);
  const gw = p.half * 1.18, top = p.y - 265 * p.scale;
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#43302a'; ctx.fillRect(p.x + side * gw - 8 * p.scale, top, 16 * p.scale, p.y - top);
  }
  const bw = gw * 2, bh = 54 * p.scale, cols = 14;
  for (let i = 0; i < cols; i++) for (let j = 0; j < 2; j++) {
    ctx.fillStyle = (i + j) % 2 ? '#2b2622' : '#fff8e1';
    ctx.fillRect(p.x - gw + i * bw / cols, top + j * bh / 2, bw / cols, bh / 2);
  }
  ctx.save(); ctx.font = `900 ${Math.max(16, 34 * p.scale)}px Georgia, serif`;
  ctx.textAlign = 'center'; ctx.fillStyle = '#fff8e1';
  ctx.strokeStyle = '#7c2d3e'; ctx.lineWidth = 5;
  ctx.strokeText('FINISH', p.x - gw * 0.58, top - 16 * p.scale); ctx.fillText('FINISH', p.x - gw * 0.58, top - 16 * p.scale);
  ctx.restore();
}
export function drawItemBox(ctx, x, y, s, time) {
  // Big, glowing, unmistakable: a golden orchid crate hovering over the
  // track, readable at racing distance (not a speck beside the rivals).
  const bob = Math.sin(time * 3 + x) * 7 * s, w = 96 * s;
  ctx.save(); ctx.translate(x, y + bob); ctx.rotate(Math.sin(time * 2 + x) * 0.1);
  ctx.beginPath(); ctx.ellipse(12 * s, w * 0.82, w * 0.58, w * 0.17, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(38,54,32,0.42)'; ctx.fill();
  const glow = ctx.createRadialGradient(0, 0, w * 0.2, 0, 0, w * 0.95);
  glow.addColorStop(0, 'rgba(255,233,168,0.55)'); glow.addColorStop(1, 'rgba(255,233,168,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(0, 0, w * 0.95, 0, Math.PI * 2); ctx.fill();
  const g = ctx.createLinearGradient(-w / 2, -w / 2, w / 2, w / 2);
  g.addColorStop(0, '#fff0b8'); g.addColorStop(0.55, '#f6c453'); g.addColorStop(1, '#e9a13b');
  ctx.beginPath(); ctx.roundRect(-w / 2, -w / 2, w, w, 14 * s);
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = '#8a5a13'; ctx.lineWidth = Math.max(2, 4.5 * s); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-w * 0.38, -w * 0.38, w * 0.76, w * 0.76, 10 * s);
  ctx.strokeStyle = 'rgba(255,248,225,0.9)'; ctx.lineWidth = Math.max(1.6, 3.5 * s); ctx.stroke();
  // corner studs + a large orchid emblem filling the crate face
  for (const cx of [-1, 1]) for (const cy of [-1, 1]) {
    ctx.beginPath(); ctx.arc(cx * w * 0.38, cy * w * 0.38, Math.max(2, 5 * s), 0, Math.PI * 2);
    ctx.fillStyle = '#a63d40'; ctx.fill();
  }
  orchid(ctx, 0, 0, s * 1.55, '#e75480');
  ctx.restore();
}
export function drawForegroundFerns(ctx, time) {
  // near layer: soft dark fronds in the lower corners, never over the HUD centre
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const x = side < 0 ? -20 + i * 16 : 1300 - i * 16;
      leaf(ctx, x, 726, 210 - i * 18, side < 0 ? -0.85 + i * 0.16 : Math.PI + 0.85 - i * 0.16,
        i % 2 ? 'rgba(28,74,44,0.88)' : 'rgba(38,94,54,0.85)');
    }
  }
}
export function drawGrainAndVignette(ctx) {
  const r = rng(20261223);
  ctx.save(); ctx.globalAlpha = 0.05; ctx.fillStyle = '#43302a';
  for (let i = 0; i < 1400; i++) ctx.fillRect(r() * 1280, r() * 720, 1.6, 1.6);
  ctx.restore();
  const v = ctx.createRadialGradient(640, 350, 380, 640, 360, 820);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(43,32,24,0.22)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, 1280, 720);
}
export function drawWorld(ctx, state) {
  drawSkyAndGlass(ctx, state);
  drawRoad(ctx, state);
  drawSidePlants(ctx, state, state.mode);
  if (state.finishAhead != null) drawFinishArch(ctx, state, state.finishAhead);
  if (state.gateAhead != null) drawMistGate(ctx, state, state.gateAhead, state.gateWidth, state.gateLabel);
  for (const box of state.boxes ?? []) {
    const p = screenForAhead(box.ahead, box.lateral, state.playerX, state.curveSeed, state.distance);
    if (box.ahead > 12 && box.ahead < 850) drawItemBox(ctx, p.x, p.y - 56 * p.scale, p.scale, state.time);
  }
  // rivals far-to-near so nearer karts overlap correctly
  const sorted = [...(state.rivals ?? [])].sort((a, b) => b.ahead - a.ahead);
  for (const rv of sorted) {
    const p = screenForAhead(rv.ahead, rv.lateral, state.playerX, state.curveSeed, state.distance);
    drawKart(ctx, p.x, p.y - 44 * p.scale, p.scale * 0.92, rv.driver,
      { name: rv.driver.name, number: rv.number, time: state.time, lean: rv.lean ?? 0, boost: rv.boost });
  }
}
