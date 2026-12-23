# MISTGATE GP

[![make.fun competition](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/fouroneadoa/mistgate-gp/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/fouroneadoa/mistgate-gp/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)

**Open the mist gate wide — you surge, the pack slips through with you.**

A morning-glasshouse kart racer. At every mist gate you choose how wide to
open it (4, 6 or 8 m, key **G**): you gain **+3 km/h per metre**, every rival
caught in your mist gains **+2 km/h**, and it costs **4 pollen per metre**.
A 6 m gate with 5 rivals in the mist reads `+18 you − 10 pack = NET +8` —
open wide when the pack is thin, narrow when it is thick, and win on the net.

## Play

Serve `game/` with any static server and open `index.html` (no network, no
libraries). Arrows/WASD drive, **SHIFT** drift for a boost on release,
**SPACE**/click use item, **G** cycle gate width, **P** pause, **ENTER**
start/restart. 12 karts, 3 laps, item boxes, a live minimap and a finish you
can cross first.

## Content

16 tracks · 8 cups · 18 drivers · 24 items · 96 named corners · 384 medals ·
3 laps · 12-kart races — every count is computed from `game/src/data.js` and
checked by `node tools/audit.mjs`.

Screenshots are real renders of the game (`?shot=1..4`): one run from 5th on
lap 1 through a narrow-gate final lap to the 1st-place finish ledger.

Entry for the make.fun bounty
[best-kart-racer-game-20261222-1600](https://make.fun/bounty/best-kart-racer-game-20261222-1600).
MIT licensed.
