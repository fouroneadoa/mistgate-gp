// Track geometry: a looping glasshouse circuit described by distance along it.
export const LAP_LENGTH = 3200;
export const GATE_SPACING = 800;

export function curveAt(distance, seed = 0.6) {
  const d = distance / LAP_LENGTH * Math.PI * 2;
  return Math.sin(d * 2 + seed) * 0.55 + Math.sin(d * 5 + seed * 2) * 0.22;
}
export function cornerAt(distance, track) {
  const idx = Math.floor(((distance % LAP_LENGTH) + LAP_LENGTH) % LAP_LENGTH / LAP_LENGTH * 6) % 6;
  return track.corners[idx];
}
export function nextGateAt(distance) {
  return Math.ceil((distance + 1) / GATE_SPACING) * GATE_SPACING;
}
export function projectRoad(distance, playerDistance, playerX, curveSeed) {
  // Returns screen strips from horizon to camera for the pseudo-3D road.
  const strips = [];
  const horizon = 292, bottom = 720;
  for (let i = 0; i <= 28; i++) {
    const t = i / 28;                       // 0 horizon, 1 camera
    const ahead = Math.pow(1 - t, 2.2) * 900;
    const y = horizon + (bottom - horizon) * Math.pow(t, 1.55);
    const half = 26 + Math.pow(t, 1.7) * 560;
    const bend = curveAt(playerDistance + ahead, curveSeed) * (1 - t) * 190;
    const centre = 640 + bend - playerX * Math.pow(t, 1.6) * 330;
    strips.push({ t, y, centre, half, ahead, dist: playerDistance + ahead });
  }
  return strips;
}
export function screenForAhead(ahead, lateral, playerX, curveSeed, playerDistance) {
  const t = 1 - Math.pow(Math.min(ahead, 900) / 900, 1 / 2.2);
  const horizon = 292, bottom = 720;
  const y = horizon + (bottom - horizon) * Math.pow(Math.max(t, 0), 1.55);
  const half = 26 + Math.pow(Math.max(t, 0), 1.7) * 560;
  const bend = curveAt(playerDistance + ahead, curveSeed) * (1 - Math.max(t, 0)) * 190;
  const centre = 640 + bend - playerX * Math.pow(Math.max(t, 0), 1.6) * 330;
  const scale = 0.12 + Math.pow(Math.max(t, 0), 1.8) * 1.15;
  return { x: centre + lateral * half, y, scale, half, centre };
}

export function minimapPoints(seed = 0.6) {
  const pts = [];
  for (let i = 0; i <= 60; i++) {
    const a = i / 60 * Math.PI * 2;
    const r = 1 + Math.sin(a * 3 + seed) * 0.18;
    pts.push([Math.cos(a) * r, Math.sin(a) * r * 0.72]);
  }
  return pts;
}
export function itemBoxPositions(lapDistance) {
  const boxes = [];
  for (let d = 260; d < LAP_LENGTH; d += 430) {
    boxes.push({ at: d, lateral: Math.sin(d * 0.011) * 0.55, takenLap: -1 });
  }
  return boxes;
}
export function formatTime(seconds) {
  const m = Math.floor(seconds / 60), s = seconds - m * 60;
  return `${m}:${s.toFixed(1).padStart(4, '0')}`;
}
