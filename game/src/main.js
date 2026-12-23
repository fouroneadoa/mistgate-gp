// MISTGATE GP entry: input, loop, synthesized audio, start/results screens.
import { TRACKS, DRIVERS, footerLine } from './data.js';
import { createRace, updateRace, raceViewState, cycleGateWidth, useItem } from './race.js';
import { drawWorld, drawForegroundFerns, drawGrainAndVignette } from './render-world.js';
import { drawRaceHud, panel, text, drawFooter, drawRuleBanner } from './render-hud.js';
import { drawKart } from './karts.js';
import { drawShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = Number(params.get('shot') ?? 0);
let race = createRace(TRACKS[0]);
let paused = false;
const input = { up: false, down: false, left: false, right: false, drift: false };

let audio = null;
function beep(freq, dur = 0.12, type = 'sine', gain = 0.05) {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    const osc = audio.createOscillator(), g = audio.createGain();
    osc.type = type; osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
    osc.connect(g).connect(audio.destination); osc.start(); osc.stop(audio.currentTime + dur);
  } catch { /* audio is optional */ }
}
function jingle(notes) { notes.forEach((n, i) => setTimeout(() => beep(n, 0.16, 'triangle', 0.06), i * 110)); }

const KEYMAP = {
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ShiftLeft: 'drift', ShiftRight: 'drift',
};
addEventListener('keydown', (e) => {
  if (KEYMAP[e.code]) { input[KEYMAP[e.code]] = true; e.preventDefault(); }
  if (e.code === 'KeyG') { cycleGateWidth(race); beep(660 + race.gateWidth * 40); }
  if (e.code === 'Space') { if (race.phase === 'racing') { useItem(race); jingle([523, 784]); } e.preventDefault(); }
  if (e.code === 'KeyP') paused = !paused;
  if (e.code === 'Enter') startOrRestart();
});
addEventListener('keyup', (e) => { if (KEYMAP[e.code]) input[KEYMAP[e.code]] = false; });
canvas.addEventListener('pointerdown', (e) => {
  if (race.phase !== 'racing') { startOrRestart(); return; }
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width;
  if (x < 0.33) input.left = true; else if (x > 0.67) input.right = true;
  else { useItem(race); jingle([523, 784]); }
  input.up = true;
});
canvas.addEventListener('pointerup', () => { input.left = input.right = input.up = false; });
canvas.addEventListener('dblclick', () => cycleGateWidth(race));

function startOrRestart() {
  if (race.phase === 'finished' || race.phase === 'ready') {
    race = createRace(TRACKS[0]); race.phase = 'racing'; paused = false;
    jingle([392, 523, 659, 784]);
  }
}
function drawStartScreen() {
  const state = raceViewState(race);
  state.rivals = race.rivals.slice(0, 6).map((r, i) => ({ ...r, ahead: 110 + i * 62, lateral: Math.sin(i * 2.2) * 0.6 }));
  state.gateAhead = 300; state.gateLabel = 'MIST GATE 6 m'; state.callout = null;
  drawWorld(ctx, state);
  drawKart(ctx, 545, 502, 1.18, DRIVERS[0], { player: true, number: 7, time: 1, boost: true });
  drawForegroundFerns(ctx, 1);
  drawRuleBanner(ctx);
  panel(ctx, 300, 150, 680, 252);
  text(ctx, 'MISTGATE GP', 640, 205, 64, '#7c2d3e', 'center', 900);
  text(ctx, 'Race the morning glasshouse. At every mist gate choose 4, 6 or 8 m:', 640, 258, 20, '#43302a', 'center');
  text(ctx, 'you gain +3 km/h per metre, each rival in your mist +2, cost 4 pollen/m.', 640, 288, 20, '#43302a', 'center');
  text(ctx, 'Arrows/WASD drive · SHIFT drift · SPACE item · G gate width · P pause', 640, 328, 19, '#2e7d6b', 'center', 900);
  text(ctx, 'Press ENTER or click to race — finish 1st of 12!', 640, 366, 23, '#a63d40', 'center', 900);
  drawFooter(ctx); drawGrainAndVignette(ctx);
}
function drawResults() {
  drawStartScreen();
  panel(ctx, 390, 430, 500, 150, 'rgba(255,243,176,0.98)');
  text(ctx, race.position === 1 ? '1st of 12 — YOU WIN!' : `${race.position} of 12`, 640, 472, 38, '#7c2d3e', 'center', 900);
  const nets = race.gateNets.reduce((a, b) => a + b, 0);
  text(ctx, `gate nets ${race.gateNets.join('+') || '0'} = ${nets} · drift boosts ${race.driftBoosts}`, 640, 512, 20, '#43302a', 'center');
  text(ctx, 'ENTER to race again', 640, 544, 20, '#2e7d6b', 'center', 900);
}
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (shot >= 1 && shot <= 4) { drawShot(ctx, shot); return; }
  if (race.phase === 'ready') drawStartScreen();
  else if (race.phase === 'finished') drawResults();
  else {
    if (!paused) updateRace(race, input, dt);
    const state = raceViewState(race);
    drawWorld(ctx, state);
    drawKart(ctx, 545 + race.playerX * 60, 502, 1.18, DRIVERS[0],
      { player: true, number: 7, time: race.time, lean: race.steer * 0.07, boost: race.boostTimer > 0 });
    drawForegroundFerns(ctx, race.time);
    drawRaceHud(ctx, state);
    if (paused) { panel(ctx, 520, 300, 240, 70); text(ctx, 'PAUSED', 640, 336, 34, '#7c2d3e', 'center', 900); }
    drawGrainAndVignette(ctx);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
console.info('MISTGATE GP', footerLine());
