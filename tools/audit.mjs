// Audit: every headline number in the 4 shots adds up from its own frame's lines.
import { contentCounts, gateEquation, TRACKS } from '../game/src/data.js';
import { SHOT_NUMBERS, TROPHY, STANDINGS, FINISH_TIME } from '../game/src/shots.js';
import { formatTime } from '../game/src/track.js';

let failures = 0;
const check = (label, ok, detail) => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${label} ${detail}`);
  if (!ok) failures++;
};
const c = contentCounts();
check('footer counts', c.tracks === 16 && c.cups === 8 && c.drivers === 18 && c.items === 24
  && c.corners === 96 && c.medals === 384 && c.laps === 3 && c.karts === 12, JSON.stringify(c));
check('corners unique', new Set(TRACKS.flatMap((t) => t.corners)).size === 96, '96 named corners');
for (const s of SHOT_NUMBERS) {
  const eq = gateEquation(s.width, s.rivalsInMist, s.bank);
  check(`shot${s.shot} gate`, eq.you === s.width * 3 && eq.pack === s.rivalsInMist * 2
    && eq.net === eq.you - eq.pack && eq.cost === s.width * 4 && eq.bankAfter === s.bank - eq.cost,
    `${s.width}m +${eq.you} -${eq.pack} = NET +${eq.net}, cost ${eq.cost}, bank ${s.bank}-${eq.cost}=${eq.bankAfter}`);
  check(`shot${s.shot} speed`, s.baseSpeed + eq.you === s.speed, `${s.baseSpeed}+${eq.you}=${s.speed} km/h`);
}
const mono = SHOT_NUMBERS.every((s, i, a) => i === 0
  || (s.position < a[i - 1].position && s.lap > a[i - 1].lap && s.time > a[i - 1].time));
check('one monotonic run', mono && TROPHY.position === 1,
  SHOT_NUMBERS.map((s) => `${s.position}th L${s.lap} ${s.time}s`).join(' -> ') + ' -> 1st');
const nets = SHOT_NUMBERS.map((s) => gateEquation(s.width, s.rivalsInMist, s.bank).net);
check('trophy gate nets match shots', JSON.stringify(nets) === JSON.stringify(TROPHY.gateNets),
  `${nets.join('+')}=${nets.reduce((a, b) => a + b, 0)}`);
const ledger = TROPHY.finish + nets.reduce((a, b) => a + b, 0) * TROPHY.gateRate
  + TROPHY.pollenLeft * TROPHY.pollenRate + TROPHY.driftBoosts * TROPHY.driftRate;
check('trophy ledger', ledger === TROPHY.total && TROPHY.total === 1695,
  `${TROPHY.finish}+${nets.reduce((a, b) => a + b, 0) * 10}+${TROPHY.pollenLeft * 6}+${TROPHY.driftBoosts * 15}=${ledger}`);
check('standings rows', STANDINGS.length >= 6 && STANDINGS[0].name.includes('You'),
  `${STANDINGS.length} rows, winner first`);
const clocks = [...SHOT_NUMBERS.map((s) => s.time), FINISH_TIME];
const clockLabels = clocks.map(formatTime);
check('shot clock monotonic 1<2<3<4',
  clocks.every((t, i, a) => i === 0 || t > a[i - 1])
  && JSON.stringify(clockLabels) === JSON.stringify(['0:48.2', '1:36.7', '2:23.9', '2:31.6'])
  && STANDINGS[0].gap === formatTime(FINISH_TIME),
  `${clockLabels.join(' < ')}; standings winner ${STANDINGS[0].gap}`);
check('pollen left matches shot3 bank', TROPHY.pollenLeft
  === gateEquation(SHOT_NUMBERS[2].width, SHOT_NUMBERS[2].rivalsInMist, SHOT_NUMBERS[2].bank).bankAfter,
  `45 = 61-16`);
console.log(failures ? `AUDIT ${failures} FAIL` : 'AUDIT 4/4 shots PASS');
process.exit(failures ? 1 : 0);
