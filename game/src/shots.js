// Deterministic screenshot states (?shot=1..4): one monotonic run, audited numbers.
import { DRIVERS, gateEquation } from './data.js';
import { drawWorld, drawForegroundFerns, drawGrainAndVignette } from './render-world.js';
import { drawKart } from './karts.js';
import { drawRaceHud, drawRuleBanner, drawPositionPanel, drawStandings, drawLedger, drawFooter, panel, text } from './render-hud.js';

export const SHOT_NUMBERS = [
  { shot: 1, position: 5, lap: 1, width: 6, rivalsInMist: 5, bank: 61, baseSpeed: 132, speed: 150, time: 48.2 },
  { shot: 2, position: 3, lap: 2, width: 8, rivalsInMist: 7, bank: 77, baseSpeed: 128, speed: 152, time: 96.7 },
  { shot: 3, position: 2, lap: 3, width: 4, rivalsInMist: 2, bank: 61, baseSpeed: 141, speed: 153, time: 143.9 },
];
export const TROPHY = {
  position: 1, finish: 1000, gateNets: [8, 10, 8], gateRate: 10,
  pollenLeft: 45, pollenRate: 6, driftBoosts: 11, driftRate: 15, total: 1695,
};
// Finish clock continues the same run: 0:48.2 < 1:36.7 < 2:23.9 < 2:31.6.
export const FINISH_TIME = 151.6;
export const STANDINGS = [
  { name: 'You · Pip', gap: '2:31.6' }, { name: 'Marigold Mae', gap: '+0.4s' },
  { name: 'Basil Bo', gap: '+1.2s' }, { name: 'Fernwick', gap: '+2.0s' },
  { name: 'Tansy Rue', gap: '+2.8s' }, { name: 'Clover Kit', gap: '+3.6s' },
  { name: 'Juniper Jo', gap: '+4.5s' },
];
const rival = (i, ahead, lateral, boost = false) =>
  ({ driver: DRIVERS[i], number: i + 1, ahead, lateral, boost, lean: lateral * 0.04 });
const dots = [[-0.7, 0.3, 0], [-0.2, -0.55, 0], [0.45, -0.4, 0], [0.75, 0.25, 0], [0.1, 0.62, 1]];

function baseState(n) {
  const s = SHOT_NUMBERS[n - 1];
  return {
    ...s, mode: 'orchid', distance: 900 + n * 1400, playerX: 0.12, curveSeed: 0.6,
    positionLabel: `${s.position}${['st', 'nd', 'rd'][s.position - 1] ?? 'th'}`, totalKarts: 12,
    lapLabel: s.lap === 3 ? 'FINAL LAP 3/3' : `LAP ${s.lap}/3`,
    corner: 'Orchid Arch', item: 'Pollen Bell', speedNote: `${s.baseSpeed} + ${s.width * 3} gate`,
    gateWidth: s.width, gateEq: gateEquation(s.width, s.rivalsInMist, s.bank),
    bank: s.bank - s.width * 4, minimapDots: dots, boxes: [
      { ahead: 105, lateral: 0.9 }, { ahead: 95, lateral: -1.0 }, { ahead: 340, lateral: -0.25 }],
  };
}
export function shotState(n) {
  const st = baseState(n);
  if (n === 1) {
    st.gateAhead = 235; st.gateLabel = 'MIST GATE 6 m';
    st.rivals = [rival(1, 86, -0.78), rival(2, 128, 0.72), rival(3, 192, -0.55, true),
      rival(4, 205, 0.38), rival(5, 268, -0.2), rival(6, 340, 0.12)];
  } else if (n === 2) {
    st.mode = 'fern'; st.corner = 'Fern Tunnel'; st.item = 'Dew Shield';
    st.gateAhead = 265; st.gateLabel = 'MIST GATE 8 m'; st.playerX = -0.1;
    st.rivals = [rival(2, 74, 0.8, true), rival(1, 92, -0.9), rival(4, 152, 0.3),
      rival(3, 205, -0.52, true), rival(6, 224, 0.66), rival(5, 282, -0.18), rival(7, 330, 0.05)];
  } else if (n === 3) {
    st.mode = 'finish'; st.corner = 'Sunbeam Gate'; st.item = 'Sunbeam Boost';
    st.finishAhead = 330; st.gateAhead = 175; st.gateLabel = 'MIST GATE 4 m';
    st.callout = 'Marigold Mae 0.4s ahead · gate closes in 3s';
    st.rivals = [rival(1, 128, 0.18, true), rival(2, 210, -0.66), rival(3, 300, 0.55)];
  }
  return st;
}
function drawPlayer(ctx, state, x = 545, y = 502, s = 1.18) {
  drawKart(ctx, x, y, s, DRIVERS[0],
    { player: true, number: 7, time: state.time, lean: -state.playerX * 0.08, boost: true });
}
export function drawShot(ctx, n) {
  if (n === 4) return drawTrophy(ctx);
  const state = shotState(n);
  drawWorld(ctx, state);
  drawPlayer(ctx, state);
  drawForegroundFerns(ctx, state.time);
  drawRaceHud(ctx, state);
  drawGrainAndVignette(ctx);
}
export function drawTrophy(ctx) {
  const state = {
    mode: 'finish', distance: 9600, playerX: 0, curveSeed: 0.6, time: FINISH_TIME,
    positionLabel: '1st', totalKarts: 12, lapLabel: 'FINISH 3/3', corner: 'Sunbeam Gate',
    finishAhead: 380, gateAhead: null, boxes: [],
    rivals: [rival(1, 150, -0.72, true), rival(2, 205, 0.7), rival(3, 270, 0.28)],
  };
  drawWorld(ctx, state);
  drawPlayer(ctx, state, 640, 505, 1.32);
  // petal confetti over the finish scene
  let seed = 777; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 170; i++) {
    ctx.save(); ctx.translate(rnd() * 1280, 84 + rnd() * 480); ctx.rotate(rnd() * 3);
    ctx.beginPath(); ctx.ellipse(0, 0, 13, 6, 0, 0, Math.PI * 2);
    ctx.fillStyle = ['#e75480', '#f6c453', '#ff6f61', '#fff3b0', '#7fc8a9'][i % 5];
    ctx.globalAlpha = 0.9; ctx.fill(); ctx.restore();
  }
  drawForegroundFerns(ctx, state.time);
  drawRuleBanner(ctx);
  drawPositionPanel(ctx, state);
  panel(ctx, 368, 88, 544, 58, 'rgba(255,243,176,0.97)');
  text(ctx, 'YOU WIN THE ORCHID NAVE!', 640, 117, 30, '#7c2d3e', 'center', 900);
  drawStandings(ctx, STANDINGS, 892, 88, 372);
  const t = TROPHY, netSum = t.gateNets.reduce((a, b) => a + b, 0);
  drawLedger(ctx, [
    { label: 'Finish 1st of 12', value: `+${t.finish}` },
    { label: `Net gate edge (${t.gateNets.join('+')}) = ${netSum} × ${t.gateRate}`, value: `+${netSum * t.gateRate}` },
    { label: `Pollen left ${t.pollenLeft} × ${t.pollenRate}`, value: `+${t.pollenLeft * t.pollenRate}` },
    { label: `Drift boosts ${t.driftBoosts} × ${t.driftRate}`, value: `+${t.driftBoosts * t.driftRate}` },
    { label: 'TOTAL', value: `${t.total}` },
  ], 16, 318, 410);
  drawFooter(ctx);
  drawGrainAndVignette(ctx);
}
