// HUD: cream panels, red rule banner, gate equation, footer counted from data.
import { RULE, footerLine } from './data.js';
import { minimapPoints, formatTime } from './track.js';

export function panel(ctx, x, y, w, h, fill = 'rgba(255,248,225,0.96)') {
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x + 5, y + 7, w, h, 16);
  ctx.fillStyle = 'rgba(43,32,24,0.28)'; ctx.fill();
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 16);
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = 'rgba(124,45,62,0.65)'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.restore();
}
export function text(ctx, str, x, y, size, colour = '#43302a', align = 'left', weight = 700) {
  ctx.save(); ctx.font = `${weight} ${size}px Georgia, serif`;
  ctx.fillStyle = colour; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y); ctx.restore();
}
export function drawRuleBanner(ctx) {
  ctx.save();
  ctx.beginPath(); ctx.roundRect(284, 14, 712, 54, 14);
  ctx.fillStyle = '#a63d40'; ctx.fill();
  ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 2.4; ctx.stroke();
  text(ctx, RULE, 640, 42, 18, '#fff8e1', 'center', 900);
  ctx.restore();
}
export function drawPositionPanel(ctx, state) {
  panel(ctx, 16, 14, 252, 118);
  text(ctx, state.positionLabel, 34, 58, 58, '#7c2d3e', 'left', 900);
  text(ctx, `/ ${state.totalKarts}`, 176, 66, 30, '#43302a', 'left', 900);
  text(ctx, state.lapLabel, 34, 108, state.lapLabel.length > 9 ? 18 : 24, '#2e7d6b', 'left', 900);
  text(ctx, formatTime(state.time), 252, 108, 20, '#43302a', 'right', 700);
}
export function drawMinimap(ctx, state) {
  panel(ctx, 1006, 14, 258, 150);
  text(ctx, state.corner, 1135, 36, 21, '#7c2d3e', 'center', 900);
  const pts = minimapPoints(state.curveSeed);
  ctx.save(); ctx.beginPath();
  pts.forEach(([px, py], i) => {
    const x = 1135 + px * 88, y = 104 + py * 52;
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  });
  ctx.closePath(); ctx.strokeStyle = '#c96f4a'; ctx.lineWidth = 9; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.strokeStyle = '#fff8e1'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.stroke(); ctx.setLineDash([]);
  for (const dot of state.minimapDots ?? []) {
    ctx.beginPath(); ctx.arc(1135 + dot[0] * 88, 104 + dot[1] * 52, dot[2] ? 7 : 4.5, 0, Math.PI * 2);
    ctx.fillStyle = dot[2] ? '#a63d40' : '#43302a'; ctx.fill();
    ctx.strokeStyle = '#fff8e1'; ctx.lineWidth = 1.6; ctx.stroke();
  }
  ctx.restore();
}
export function drawGatePanel(ctx, eq, extra = '') {
  panel(ctx, 330, 586, 620, 82);
  text(ctx, `${eq.width} m gate: +${eq.you} you − ${eq.pack} pack = NET +${eq.net}`,
    640, 612, 31, '#7c2d3e', 'center', 900);
  text(ctx, `${eq.rivalsInMist} in your mist × 2 = +${eq.pack} · cost ${eq.width} × 4 = ${eq.cost} pollen · bank ${eq.bankBefore} − ${eq.cost} = ${eq.bankAfter}${extra}`,
    640, 646, 17, '#43302a', 'center', 700);
}
export function drawItemAndSpeed(ctx, state) {
  panel(ctx, 16, 560, 262, 108);
  text(ctx, 'ITEM  [SPACE]', 34, 584, 15, '#2e7d6b', 'left', 900);
  text(ctx, state.item, 34, 614, 27, '#43302a', 'left', 900);
  text(ctx, `pollen bank ${state.bank}`, 34, 646, 18, '#7c2d3e', 'left', 700);
  panel(ctx, 1002, 560, 262, 108);
  text(ctx, `${state.speed}`, 1152, 606, 56, '#7c2d3e', 'right', 900);
  text(ctx, 'km/h', 1246, 620, 22, '#43302a', 'right', 900);
  text(ctx, state.speedNote, 1246, 646, 16, '#2e7d6b', 'right', 700);
}
export function drawFooter(ctx) {
  ctx.save(); ctx.fillStyle = 'rgba(43,38,34,0.92)'; ctx.fillRect(0, 676, 1280, 44);
  text(ctx, `MISTGATE GP · ${footerLine()}`, 640, 694, 17, '#fff3d6', 'center', 700);
  ctx.restore();
}
export function drawRaceHud(ctx, state) {
  drawRuleBanner(ctx);
  drawPositionPanel(ctx, state);
  drawMinimap(ctx, state);
  if (state.gateEq) drawGatePanel(ctx, state.gateEq, state.gateExtra ?? '');
  drawItemAndSpeed(ctx, state);
  if (state.callout) {
    panel(ctx, 338, 84, 604, 46, 'rgba(255,243,176,0.97)');
    text(ctx, state.callout, 640, 108, 22, '#7c2d3e', 'center', 900);
  }
  drawFooter(ctx);
}
export function drawStandings(ctx, rows, x, y, w) {
  panel(ctx, x, y, w, 44 + rows.length * 34);
  text(ctx, 'FINAL STANDINGS', x + w / 2, y + 24, 20, '#7c2d3e', 'center', 900);
  rows.forEach((row, i) => {
    const ry = y + 58 + i * 34;
    if (i === 0) { ctx.fillStyle = 'rgba(246,196,83,0.45)'; ctx.fillRect(x + 10, ry - 15, w - 20, 30); }
    text(ctx, `${i + 1}. ${row.name}`, x + 20, ry, 19, '#43302a', 'left', i === 0 ? 900 : 700);
    text(ctx, row.gap, x + w - 20, ry, 19, '#7c2d3e', 'right', 900);
  });
}
export function drawLedger(ctx, lines, x, y, w) {
  panel(ctx, x, y, w, 44 + lines.length * 32);
  text(ctx, 'RACE LEDGER', x + w / 2, y + 24, 20, '#7c2d3e', 'center', 900);
  lines.forEach((line, i) => {
    const ry = y + 58 + i * 32, total = i === lines.length - 1;
    if (total) { ctx.fillStyle = 'rgba(46,125,107,0.2)'; ctx.fillRect(x + 10, ry - 15, w - 20, 30); }
    text(ctx, line.label, x + 20, ry, total ? 22 : 18, '#43302a', 'left', total ? 900 : 700);
    text(ctx, line.value, x + w - 20, ry, total ? 24 : 18, total ? '#2e7d6b' : '#7c2d3e', 'right', 900);
  });
}
