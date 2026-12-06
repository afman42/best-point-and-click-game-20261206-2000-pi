import { ROOMS } from './state.js';
const spot = (id, name, x, y, w, h, extra = {}) => ({ id, name, x, y, w, h, ...extra });
export function hotspots(s) {
  const f = s.flags; const spots = [];
  const add = (id, name, x, y, w, h, flag) => { if (!flag || !f[flag]) spots.push(spot(id, name, x, y, w, h)); };
  if (s.scene === 'entry') {
    add('letter', 'Alder’s letter', 150, 267, 70, 49);
    add('oil', 'Clock oil', 231, 258, 37, 58, 'oilTaken');
    add('crank', 'Winding crank', 297, 281, 66, 35, 'crankTaken');
    add('rag', 'Velvet cloth', 380, 287, 77, 29, 'ragTaken');
    add('wrench', 'Rusty wrench', 470, 277, 65, 40, 'wrenchTaken');
    add('owl', 'Professor Quill', 899, 133, 111, 151);
    add('plaque', 'Keeper’s inscription', 560, 156, 164, 68);
  }
  if (s.scene === 'fern') {
    add('pond', f.tideTaken ? 'Stillwater pond' : 'A glimmer in the pond', 420, 280, 445, 113);
    add('lens', 'Clouded lens', 204, 294, 48, 43, 'lensTaken');
    add('wire', 'Copper wire', 280, 299, 50, 40, 'wireTaken');
    add('seeds', 'Moonflower seeds', 126, 267, 47, 68, 'seedsTaken');
    add('gate', f.gate ? 'Open Orchid gate' : 'Locked Orchid gate', 970, 85, 180, 267);
  }
  if (s.scene === 'orchid') {
    add('bird', 'Clockwork songbird', 411, 164, 111, 112);
    add('gardener', 'Moss the gardener', 814, 170, 143, 175);
    if (f.bird) add('sunGear', 'Sun gear', 467, 293, 57, 53, 'sunTaken');
    add('flowers', 'Singing orchids', 130, 138, 158, 158);
  }
  if (s.scene === 'boiler') {
    add('valve', f.pressure ? 'Repaired pressure valve' : 'Seized pressure valve', 443, 185, 112, 112);
    add('rootGear', 'Root gear', 752, 286, 66, 67, 'rootTaken');
    add('plaque', 'Pressure instructions', 588, 166, 163, 66);
  }
  if (s.scene === 'heart') {
    add('heart', 'The Great Clockheart', 466, 77, 354, 279);
    add('window', 'The waiting dawn', 955, 96, 160, 172);
  }
  const exits = ROOMS[s.scene].exits;
  exits.forEach((room, i) => {
    const left = i === 0 && s.scene !== 'entry';
    spots.push(spot(`exit-${room}`, ROOMS[room].name, left ? 26 : 1114, 367, 140, 54, { exit: room }));
  });
  return spots;
}
export function hitTest(s, x, y) { return [...hotspots(s)].reverse().find(h => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h); }
