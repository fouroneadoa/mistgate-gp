// Kart + driver drawing: wooden painted karts, straw hats, long morning shadows.
export function wobbleLine(ctx, x1, y1, x2, y2, wob = 2) {
  ctx.beginPath(); ctx.moveTo(x1, y1);
  const mx = (x1 + x2) / 2 + Math.sin(x1 * 0.13 + y1) * wob;
  const my = (y1 + y2) / 2 + Math.cos(y1 * 0.11 + x1) * wob;
  ctx.quadraticCurveTo(mx, my, x2, y2); ctx.stroke();
}
function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
}
export function drawKart(ctx, x, y, s, driver, opts = {}) {
  const w = 190 * s, h = 128 * s;
  ctx.save(); ctx.translate(x, y);
  if (opts.lean) ctx.rotate(opts.lean);
  // mist + speed streaks trailing toward the camera behind the player kart:
  // long soft veils and bright slipstream lines, widest at the rear wheels.
  if (opts.player) {
    const sway = Math.sin((opts.time ?? 0) * 7) * w * 0.02;
    // Fan out sideways-and-down past the rear wheels: the space directly
    // below the kart is HUD, so the slipstream reads in the open road
    // either side of the player instead of vanishing behind the panels.
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const y0 = h * (0.02 + i * 0.17), y1 = h * (0.32 + i * 0.22);
        const x0 = side * w * 0.36, x1 = side * w * (1.05 + i * 0.26) + sway;
        const veil = ctx.createLinearGradient(x0, y0, x1, y1);
        veil.addColorStop(0, `rgba(244,255,250,${0.4 - i * 0.07})`);
        veil.addColorStop(1, 'rgba(244,255,250,0)');
        ctx.beginPath();
        ctx.moveTo(x0, y0 - h * 0.07);
        ctx.quadraticCurveTo(side * w * 0.85, (y0 + y1) / 2 - h * 0.08, x1, y1);
        ctx.quadraticCurveTo(side * w * 0.8, (y0 + y1) / 2 + h * 0.1, x0, y0 + h * 0.09);
        ctx.closePath(); ctx.fillStyle = veil; ctx.fill();
        ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(255,252,235,0.85)';
        ctx.lineWidth = Math.max(1.8, 5 * s);
        wobbleLine(ctx, x0, y0 + h * 0.02, x1, y1, 3 * s);
        ctx.strokeStyle = 'rgba(255,214,140,0.6)';
        ctx.lineWidth = Math.max(1.2, 2.8 * s);
        wobbleLine(ctx, x0, y0 + h * 0.1, side * w * (0.9 + i * 0.24) + sway,
          y1 + h * 0.07, 3 * s);
      }
      // mist puffs kicked up behind each rear wheel
      for (let i = 0; i < 4; i++) {
        ellipse(ctx, side * w * (0.44 + i * 0.17), h * (0.44 + i * 0.09),
          w * (0.09 + i * 0.035), h * (0.07 + i * 0.025),
          `rgba(244,255,250,${0.5 - i * 0.1})`);
      }
    }
  }
  // long shadow thrown down-right by the upper-left sun: dark contact core
  // directly under the kart plus a softer cast tail, on every kart.
  ellipse(ctx, w * 0.1, h * 0.48, w * 0.58, h * 0.17, 'rgba(38,54,32,0.52)');
  ellipse(ctx, w * 0.3, h * 0.54, w * 0.52, h * 0.13, 'rgba(38,54,32,0.36)');
  ellipse(ctx, w * 0.52, h * 0.6, w * 0.38, h * 0.09, 'rgba(38,54,32,0.22)');
  // wheels with pale hubs
  for (const sx of [-1, 1]) {
    ellipse(ctx, sx * w * 0.42, h * 0.34, w * 0.13, h * 0.24, '#2b2622');
    ellipse(ctx, sx * w * 0.42, h * 0.34, w * 0.055, h * 0.1, '#f4e3bb');
    ellipse(ctx, sx * w * 0.3, h * 0.16, w * 0.085, h * 0.15, '#3a332c');
  }
  // wooden painted body, plank lines, cream nose stripe
  ctx.beginPath();
  ctx.moveTo(-w * 0.46, h * 0.34); ctx.quadraticCurveTo(-w * 0.5, -h * 0.02, -w * 0.3, -h * 0.12);
  ctx.lineTo(w * 0.3, -h * 0.12); ctx.quadraticCurveTo(w * 0.5, -h * 0.02, w * 0.46, h * 0.34);
  ctx.quadraticCurveTo(0, h * 0.5, -w * 0.46, h * 0.34); ctx.closePath();
  const g = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  g.addColorStop(0, driver.trim); g.addColorStop(0.35, driver.kart); g.addColorStop(1, shade(driver.kart));
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = 'rgba(43,32,24,0.55)'; ctx.lineWidth = Math.max(1.4, 3 * s); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,244,214,0.5)'; ctx.lineWidth = Math.max(1, 2 * s);
  for (let i = -2; i <= 2; i++) wobbleLine(ctx, i * w * 0.16, -h * 0.1, i * w * 0.18, h * 0.38, 1.5 * s);
  ellipse(ctx, 0, h * 0.18, w * 0.16, h * 0.13, '#fff6dd');
  ctx.fillStyle = '#43302a'; ctx.font = `900 ${Math.max(11, 30 * s)}px Georgia, serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(opts.number ?? 7), 0, h * 0.19);
  // seat + driver torso
  ellipse(ctx, 0, -h * 0.14, w * 0.24, h * 0.16, '#5d4037');
  ctx.beginPath(); ctx.moveTo(-w * 0.17, -h * 0.08);
  ctx.quadraticCurveTo(-w * 0.15, -h * 0.44, 0, -h * 0.46);
  ctx.quadraticCurveTo(w * 0.15, -h * 0.44, w * 0.17, -h * 0.08);
  ctx.closePath(); ctx.fillStyle = opts.player ? '#2e7d6b' : driver.kart; ctx.fill();
  ctx.strokeStyle = 'rgba(43,32,24,0.4)'; ctx.stroke();
  // arms to the wheel
  ctx.strokeStyle = '#8d5a3b'; ctx.lineWidth = Math.max(2, 9 * s); ctx.lineCap = 'round';
  wobbleLine(ctx, -w * 0.14, -h * 0.34, -w * 0.24, -h * 0.12, 2 * s);
  wobbleLine(ctx, w * 0.14, -h * 0.34, w * 0.24, -h * 0.12, 2 * s);
  ctx.beginPath(); ctx.ellipse(0, -h * 0.1, w * 0.17, h * 0.09, 0, 0, Math.PI * 2);
  ctx.strokeStyle = '#43302a'; ctx.lineWidth = Math.max(1.6, 5 * s); ctx.stroke();
  // Behind-kart POV: we see the BACK of every driver — hair, bun, nape and
  // a scarf streaming toward the camera. No face, ever: the track runs
  // away from us, so eyes/mouth would mean driving backwards.
  const flap = Math.sin((opts.time ?? 0) * 9 + x * 0.01) * h * 0.05;
  const scarf = opts.player ? '#ff6f61' : driver.trim;
  // two scarf tails blown back over the shoulders, fluttering down-out
  for (const side of [-1, 1]) {
    const lift = flap * (side < 0 ? 1 : -0.7);
    // slim ribbon, drooping back-down over the seat — not a wing
    ctx.beginPath();
    ctx.moveTo(side * w * 0.04, -h * 0.45);
    ctx.quadraticCurveTo(side * w * 0.22, -h * 0.4 + lift,
      side * w * 0.37, -h * 0.16 + lift * 1.8);
    ctx.quadraticCurveTo(side * w * 0.26, -h * 0.13 + lift * 1.4,
      side * w * 0.15, -h * 0.27 + lift);
    ctx.quadraticCurveTo(side * w * 0.08, -h * 0.35, side * w * 0.02, -h * 0.36);
    ctx.closePath(); ctx.fillStyle = scarf; ctx.fill();
    ctx.strokeStyle = 'rgba(124,45,62,0.45)';
    ctx.lineWidth = Math.max(1, 2 * s); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,248,225,0.8)';
    ctx.lineWidth = Math.max(1, 2.4 * s);
    wobbleLine(ctx, side * w * 0.06, -h * 0.41 + lift * 0.3,
      side * w * 0.34, -h * 0.2 + lift * 1.6, 2 * s);
  }
  // nape + ears, then the hair mass covering the back of the head
  const hair = ['#4a2c1a', '#2b2622', '#7a3b1e', '#8a5a2b', '#3d2b23',
    '#6e4a2f', '#22201e', '#93502a'][(opts.number ?? 7) % 8];
  ellipse(ctx, 0, -h * 0.44, w * 0.07, h * 0.07, '#c98a5e');
  ellipse(ctx, -w * 0.122, -h * 0.56, w * 0.024, h * 0.04, '#c98a5e');
  ellipse(ctx, w * 0.122, -h * 0.56, w * 0.024, h * 0.04, '#c98a5e');
  ellipse(ctx, 0, -h * 0.59, w * 0.13, h * 0.165, hair);
  // hair strands sweeping down to the bun (hand-drawn texture, no face)
  ctx.strokeStyle = 'rgba(255,235,200,0.35)';
  ctx.lineWidth = Math.max(1, 2.4 * s); ctx.lineCap = 'round';
  for (const sx of [-0.08, -0.04, 0.04, 0.08]) {
    wobbleLine(ctx, sx * w, -h * 0.72, sx * w * 0.45, -h * 0.52, 1.6 * s);
  }
  // bun at the back, below the hat brim: a darker knot of hair with two
  // strand arcs — deliberately no coloured dot that could read as a mouth
  ellipse(ctx, 0, -h * 0.49, w * 0.062, h * 0.062, shade(hair.startsWith('#') ? hair : '#4a2c1a'));
  ctx.strokeStyle = 'rgba(255,235,200,0.45)';
  ctx.lineWidth = Math.max(1, 2.2 * s); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.ellipse(0, -h * 0.49, w * 0.04, h * 0.04, 0.4, 0.3, 2.4); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -h * 0.49, w * 0.04, h * 0.04, 0.4, 3.4, 5.6); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -h * 0.7, w * 0.27, h * 0.09, -0.05, 0, Math.PI * 2);
  ctx.fillStyle = '#eec25e'; ctx.fill(); ctx.strokeStyle = 'rgba(120,84,20,0.6)';
  ctx.lineWidth = Math.max(1, 2 * s); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -h * 0.76, w * 0.14, h * 0.11, 0, Math.PI, Math.PI * 2);
  ctx.fillStyle = '#f6d47c'; ctx.fill(); ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2;
    ellipse(ctx, w * 0.17 + Math.cos(a) * w * 0.035, -h * 0.72 + Math.sin(a) * h * 0.035,
      w * 0.032, h * 0.032, '#e75480');
  }
  ellipse(ctx, w * 0.17, -h * 0.72, w * 0.026, h * 0.03, '#fff3b0');
  // pollen exhaust puffs
  if (opts.boost) for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) {
    ellipse(ctx, sx * w * (0.3 + i * 0.07), h * (0.46 + i * 0.07),
      w * 0.03, h * 0.04, 'rgba(255,230,150,0.7)');
  }
  ctx.restore();
  if (opts.name && s > 0.32) drawNameTag(ctx, x, y - h * 0.98, opts.name, s);
}
export function drawNameTag(ctx, x, y, name, s = 0.6) {
  ctx.save(); ctx.font = `700 ${Math.max(12, 17 * s + 6)}px Georgia, serif`;
  const w = ctx.measureText(name).width + 18;
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - 13, w, 26, 13);
  ctx.fillStyle = 'rgba(255,248,225,0.94)'; ctx.fill();
  ctx.strokeStyle = 'rgba(67,48,42,0.5)'; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.fillStyle = '#43302a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(name, x, y + 1); ctx.restore();
}
export function shade(hex) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.floor(v * 0.62));
  return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`;
}
