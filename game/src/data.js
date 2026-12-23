// MISTGATE GP content data: every count shown in the HUD is counted from here.
export const RULE = 'Open the mist gate wide — you surge, the pack slips through with you.';
export const GATE = { widths: [4, 6, 8], youPerMetre: 3, rivalPerMetre: 2, pollenPerMetre: 4 };
export const RACE = { laps: 3, karts: 12, medalsPerTrack: 24 };

const trackNames = [
  'Orchid Nave', 'Fern Tunnel', 'Palm Arcade', 'Lotus Court', 'Cactus Dome', 'Mist Gallery',
  'Bamboo Cloister', 'Citrus Rotunda', 'Moss Stair', 'Vine Viaduct', 'Tulip Transept', 'Rain Window',
  'Herb Spiral', 'Fig Canopy', 'Iris Basin', 'Sunbeam Crossing',
];
const cornerHeads = ['Orchid', 'Fern', 'Palm', 'Lotus', 'Cactus', 'Mist', 'Bamboo', 'Citrus',
  'Moss', 'Vine', 'Tulip', 'Rain', 'Herb', 'Fig', 'Iris', 'Sunbeam'];
const cornerTails = ['Arch', 'Bend', 'Hairpin', 'Sweep', 'Elbow', 'Gate'];
export const TRACKS = trackNames.map((name, i) => ({
  name,
  cup: Math.floor(i / 2),
  curveSeed: i * 1.37 + 0.6,
  corners: cornerTails.map((tail, j) => `${cornerHeads[(i + j * 5) % 16]} ${tail}`),
}));
// First track's opening corner is the named corner of shot 1.
TRACKS[0].corners[0] = 'Orchid Arch';

export const CUPS = ['Seedling Cup', 'Sprout Cup', 'Bloom Cup', 'Canopy Cup',
  'Monsoon Cup', 'Harvest Cup', 'Solstice Cup', 'Glasshouse Cup']
  .map((name, i) => ({ name, tracks: [TRACKS[i * 2].name, TRACKS[i * 2 + 1].name] }));

export const DRIVERS = [
  ['You · Pip', '#e4572e', '#f2c14e'], ['Marigold Mae', '#d94f70', '#ffe3ec'],
  ['Basil Bo', '#2e7d4f', '#cdeac0'], ['Fernwick', '#1f6f5b', '#b7e4c7'],
  ['Tansy Rue', '#e9a13b', '#fff3d6'], ['Clover Kit', '#57a773', '#eaffea'],
  ['Juniper Jo', '#38618c', '#d6eaf8'], ['Poppy Paz', '#c0392b', '#fdecea'],
  ['Saffron Sol', '#d48806', '#fff7e0'], ['Minty Moss', '#2a9d8f', '#e0f7f4'],
  ['Aster Ash', '#6c5ce7', '#ece9ff'], ['Bramble Bee', '#8e5ea2', '#f6e8ff'],
  ['Cedar Cy', '#7f5539', '#f3e5d8'], ['Dahlia Dee', '#b23a6d', '#ffe0ee'],
  ['Elder Eli', '#5b7553', '#eef5e9'], ['Figaro Fay', '#946846', '#f7ead9'],
  ['Ginger Gia', '#cc6b2c', '#ffedd5'], ['Holly Hana', '#a4133c', '#ffe5ec'],
].map(([name, kart, trim], i) => ({ name, kart, trim, skill: 0.86 + (i % 7) * 0.025 }));

export const ITEMS = [
  'Pollen Bell', 'Dew Shield', 'Seed Bomb', 'Petal Glide', 'Sunbeam Boost', 'Mist Cloak',
  'Bee Swarm', 'Rain Barrel', 'Vine Snare', 'Golden Trowel', 'Compost Cloud', 'Prism Sprinkler',
  'Thorn Patch', 'Butterfly Draft', 'Honey Slick', 'Acorn Mortar', 'Leaf Sail', 'Mushroom Bounce',
  'Firefly Lantern', 'Ivy Grapple', 'Dandelion Drift', 'Clay Pot Shield', 'Pollen Magnet', 'Rainbow Hose',
].map((name, i) => ({ name, power: 1 + (i % 5), kind: ['boost', 'shield', 'trap', 'draft'][i % 4] }));

export function contentCounts() {
  const corners = TRACKS.reduce((n, t) => n + t.corners.length, 0);
  return {
    tracks: TRACKS.length, cups: CUPS.length, drivers: DRIVERS.length,
    items: ITEMS.length, corners, medals: TRACKS.length * RACE.medalsPerTrack,
    laps: RACE.laps, karts: RACE.karts,
  };
}
export function footerLine() {
  const c = contentCounts();
  return `${c.tracks} tracks · ${c.cups} cups · ${c.drivers} drivers · ${c.items} items · ` +
    `${c.corners} named corners · ${c.medals} medals · ${c.laps} laps · ${c.karts}-kart races`;
}
export function gateEquation(width, rivalsInMist, bank) {
  const you = width * GATE.youPerMetre;
  const pack = rivalsInMist * GATE.rivalPerMetre;
  const cost = width * GATE.pollenPerMetre;
  return { width, rivalsInMist, you, pack, net: you - pack, cost, bankBefore: bank, bankAfter: bank - cost };
}
