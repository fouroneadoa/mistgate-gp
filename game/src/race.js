// Race simulation: physics, AI pack, items, drift boost and the mist-gate decision.
import { DRIVERS, ITEMS, GATE, RACE, gateEquation } from './data.js';
import { LAP_LENGTH, GATE_SPACING, curveAt, cornerAt, nextGateAt, itemBoxPositions } from './track.js';

export function createRace(track) {
  return {
    track, mode: 'orchid', phase: 'ready', time: 0, distance: 0, playerX: 0,
    speedKmh: 0, steer: 0, lap: 1, position: 8, bank: 61, item: 'Pollen Bell',
    gateWidth: 6, gateEq: gateEquation(6, 5, 61), lastGate: 0, boostTimer: 0,
    driftCharge: 0, driftBoosts: 0, gateNets: [], shield: 0, message: 'Press ENTER or click to race!',
    boxes: itemBoxPositions(0), curveSeed: track.curveSeed, corner: track.corners[0],
    rivals: DRIVERS.slice(1, 12).map((driver, i) => ({
      driver, number: i + 2, distance: 30 + i * 30, lateral: Math.sin(i * 2.1) * 0.62,
      speed: 104 + driver.skill * 22, boost: false, finished: false,
    })),
  };
}
export function rivalsInMist(race) {
  return race.rivals.filter((r) => Math.abs(r.distance - race.distance) < 260).length;
}
export function refreshGatePreview(race) {
  race.gateEq = gateEquation(race.gateWidth, rivalsInMist(race), race.bank);
}
export function cycleGateWidth(race) {
  const i = GATE.widths.indexOf(race.gateWidth);
  race.gateWidth = GATE.widths[(i + 1) % GATE.widths.length];
  refreshGatePreview(race);
  return race.gateWidth;
}
export function applyMistGate(race) {
  const eq = gateEquation(race.gateWidth, rivalsInMist(race), race.bank);
  if (race.bank < eq.cost) { race.message = 'Not enough pollen for that gate!'; return null; }
  race.bank = eq.bankAfter; race.gateEq = eq; race.gateNets.push(eq.net);
  race.boostTimer = Math.max(race.boostTimer, eq.you / 9);
  for (const r of race.rivals) {
    if (Math.abs(r.distance - race.distance) < 260) { r.speed += eq.pack / Math.max(1, eq.rivalsInMist) * 2; r.boost = true; }
  }
  race.message = `${eq.width} m gate: NET +${eq.net} — you surge, the pack slips through!`;
  return eq;
}
export function useItem(race) {
  const item = ITEMS.find((i) => i.name === race.item) ?? ITEMS[0];
  if (item.kind === 'boost' || item.kind === 'draft') race.boostTimer = Math.max(race.boostTimer, 1 + item.power * 0.35);
  if (item.kind === 'shield') race.shield = 6;
  if (item.kind === 'trap') for (const r of race.rivals) if (r.distance > race.distance && r.distance - race.distance < 220) r.speed -= 9;
  race.message = `${item.name} used!`;
  race.item = '—';
  return item;
}
export function updateRace(race, input, dt) {
  if (race.phase !== 'racing') return;
  race.time += dt;
  const curve = curveAt(race.distance, race.curveSeed);
  const accel = input.up ? 52 : input.down ? -70 : -14;
  race.speedKmh = clamp(race.speedKmh + accel * dt + (race.boostTimer > 0 ? 26 * dt : 0), 0, race.boostTimer > 0 ? 168 : 146);
  race.boostTimer = Math.max(0, race.boostTimer - dt);
  race.shield = Math.max(0, race.shield - dt);
  const steer = (input.left ? -1 : 0) + (input.right ? 1 : 0);
  race.steer = steer;
  const drifting = input.drift && steer !== 0 && race.speedKmh > 70;
  if (drifting) { race.driftCharge += dt; race.speedKmh -= 7 * dt; }
  else if (race.driftCharge > 0.35) {
    race.boostTimer = Math.max(race.boostTimer, 0.8 + race.driftCharge * 0.5);
    race.driftBoosts++; race.driftCharge = 0; race.message = 'Drift boost!';
  } else race.driftCharge = 0;
  race.playerX = clamp(race.playerX + steer * dt * (1.25 + race.speedKmh / 160) - curve * dt * race.speedKmh / 900, -1.25, 1.25);
  if (Math.abs(race.playerX) > 1.02) race.speedKmh = Math.max(46, race.speedKmh - 55 * dt); // soil slows you
  const metres = race.speedKmh / 3.6 * dt * 2.1;
  const before = race.distance;
  race.distance += metres;
  race.bank = Math.min(99, race.bank + dt * 1.1); // pollen drifts in as you race
  // mist gates: crossing one applies the priced decision exactly as previewed
  if (Math.floor(before / GATE_SPACING) < Math.floor(race.distance / GATE_SPACING) && race.distance > 100) {
    applyMistGate(race);
  }
  // item boxes on this lap
  const lapDist = race.distance % LAP_LENGTH;
  for (const box of race.boxes) {
    if (Math.abs(lapDist - box.at) < 14 && Math.abs(race.playerX - box.lateral) < 0.34 && box.takenLap !== race.lap) {
      box.takenLap = race.lap;
      race.item = ITEMS[Math.floor(race.time * 7 + box.at) % ITEMS.length].name;
      race.message = `Picked up ${race.item}!`;
    }
  }
  // AI pack: skill, rubber-banding, gentle collisions
  for (const r of race.rivals) {
    const gap = r.distance - race.distance;
    const target = 99 + r.driver.skill * 28 + clamp(-gap / 90, -7, 8);
    r.speed += clamp(target - r.speed, -22 * dt, 16 * dt);
    r.distance += r.speed / 3.6 * dt * 2.1;
    r.lateral = clamp(r.lateral + Math.sin(race.time * 0.7 + r.number * 2.4) * dt * 0.22, -0.85, 0.85);
    r.boost = r.speed > 140;
    if (Math.abs(gap) < 16 && Math.abs(r.lateral - race.playerX) < 0.3 && race.shield <= 0) {
      race.speedKmh = Math.max(52, race.speedKmh - 26 * dt * 8);
      race.playerX += (race.playerX < r.lateral ? -1 : 1) * dt * 0.7;
    }
  }
  race.lap = Math.min(RACE.laps, Math.floor(race.distance / LAP_LENGTH) + 1);
  race.corner = cornerAt(race.distance, race.track);
  race.position = 1 + race.rivals.filter((r) => r.distance > race.distance).length;
  refreshGatePreview(race);
  if (race.distance >= LAP_LENGTH * RACE.laps) {
    race.phase = 'finished';
    race.message = race.position === 1 ? 'You win the Orchid Nave!' : `Finished ${race.position} of 12 — ENTER to race again`;
  }
}
export function raceViewState(race) {
  const gateAt = nextGateAt(race.distance);
  return {
    ...race, time: race.time, speed: Math.round(race.speedKmh),
    positionLabel: `${race.position}${['st', 'nd', 'rd'][race.position - 1] ?? 'th'}`,
    totalKarts: RACE.karts,
    lapLabel: race.lap === RACE.laps ? `FINAL LAP ${race.lap}/${RACE.laps}` : `LAP ${race.lap}/${RACE.laps}`,
    speedNote: race.boostTimer > 0 ? 'gate surge!' : 'base pace',
    bank: Math.floor(race.bank), gateAhead: gateAt - race.distance,
    gateLabel: `MIST GATE ${race.gateWidth} m`,
    finishAhead: race.lap === RACE.laps ? LAP_LENGTH * RACE.laps - race.distance : null,
    callout: race.phase === 'racing' ? race.message : null,
    rivals: race.rivals.filter((r) => r.distance - race.distance > -40 && r.distance - race.distance < 860)
      .map((r) => ({ ...r, ahead: Math.max(24, r.distance - race.distance) })),
    boxes: race.boxes.map((b) => ({
      ahead: ((b.at - race.distance % LAP_LENGTH) + LAP_LENGTH) % LAP_LENGTH, lateral: b.lateral,
    })).filter((b) => b.ahead > 20 && b.ahead < 840),
    minimapDots: [[Math.cos(race.distance / LAP_LENGTH * 6.28) * 0.8,
      Math.sin(race.distance / LAP_LENGTH * 6.28) * 0.55, 1]],
  };
}
export function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
