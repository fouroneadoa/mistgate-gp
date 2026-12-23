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
  // long shadow thrown down-right by the upper-left sun
  ellipse(ctx, w * 0.22, h * 0.46, w * 0.62, h * 0.16, 'rgba(46,64,38,0.34)');
  ellipse(ctx, w * 0.42, h * 0.52, w * 0.4, h * 0.1, 'rgba(46,64,38,0.2)');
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
  // coral scarf streaming behind (the human moment, always moving)
  const flap = Math.sin((opts.time ?? 0) * 9 + x * 0.01) * h * 0.05;
  ctx.beginPath(); ctx.moveTo(-w * 0.05, -h * 0.5);
  ctx.quadraticCurveTo(-w * 0.28, -h * 0.52 + flap, -w * 0.42, -h * 0.34 + flap * 1.6);
  ctx.quadraticCurveTo(-w * 0.26, -h * 0.3 + flap, -w * 0.04, -h * 0.4);
  ctx.closePath(); ctx.fillStyle = opts.player ? '#ff6f61' : driver.trim; ctx.fill();
  ctx.strokeStyle = 'rgba(255,248,225,0.75)'; ctx.lineWidth = Math.max(1, 3 * s);
  wobbleLine(ctx, -w * 0.08, -h * 0.47 + flap * 0.4, -w * 0.4, -h * 0.43 + flap * 1.3, 2 * s);
  // head + straw hat with a flower
  ellipse(ctx, 0, -h * 0.58, w * 0.13, h * 0.17, '#c98a5e');
  ellipse(ctx, -w * 0.04, -h * 0.56, w * 0.028, h * 0.035, '#33241d');
  ellipse(ctx, w * 0.04, -h * 0.56, w * 0.028, h * 0.035, '#33241d');
  ellipse(ctx, -w * 0.085, -h * 0.5, w * 0.035, h * 0.028, 'rgba(231,84,128,0.55)');
  ellipse(ctx, w * 0.085, -h * 0.5, w * 0.035, h * 0.028, 'rgba(231,84,128,0.55)');
  ctx.beginPath(); ctx.arc(0, -h * 0.52, w * 0.045, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = '#5d3423'; ctx.lineWidth = Math.max(1.2, 3 * s); ctx.stroke();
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
