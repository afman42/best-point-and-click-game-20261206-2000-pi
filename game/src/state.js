export const ITEMS = {
  oil: { name: 'Clock oil', icon: 'oil', text: 'A few drops of amber oil. Father always said a stubborn tool needs patience, not strength.' },
  rag: { name: 'Velvet cloth', icon: 'rag', text: 'Soft enough to polish a delicate glass lens. It will survive the job.' },
  crank: { name: 'Winding crank', icon: 'crank', text: 'A square-ended crank for a small clockwork creature.' },
  wrench: { name: 'Rusty wrench', icon: 'wrench', text: 'The jaws have seized. A little clock oil should free them.' },
  lens: { name: 'Clouded lens', icon: 'lens', text: 'A telescope lens hidden under years of dust. Clean it with something soft.' },
  wire: { name: 'Copper wire', icon: 'wire', text: 'A long, strong coil. Tie it to something magnetic to fish below the surface.' },
  seeds: { name: 'Moonflower seeds', icon: 'seeds', text: 'The gardener might like these. Each seed has a tiny silver cog inside.' },
  polishedLens: { name: 'Polished lens', icon: 'lens', text: 'Now perfectly clear. Professor Quill is missing an eye lens.' },
  key: { name: 'Orchid key', icon: 'key', text: 'Quill’s key, shaped like the lock on the Fern Grotto gate.' },
  magnet: { name: 'Horseshoe magnet', icon: 'magnet', text: 'Moss’s spare magnet. Needs a tether to reach the bottom of the pond.' },
  tether: { name: 'Magnet & wire', icon: 'tether', text: 'A fishing line for things made of brass. Try the Fern Grotto pond.' },
  oiledWrench: { name: 'Oiled wrench', icon: 'wrench', text: 'The freed jaws fit the broken pressure valve in Boiler Roots.' },
  sunGear: { name: 'Sun gear', icon: 'gear', color: '#f4bd61', text: 'The brass gear of light. Place it inside the Great Clockheart.' },
  tideGear: { name: 'Tide gear', icon: 'gear', color: '#9bddd5', text: 'The silver-blue gear of water. Place it inside the Great Clockheart.' },
  rootGear: { name: 'Root gear', icon: 'gear', color: '#b8c77b', text: 'The green-gold gear of warmth. Place it inside the Great Clockheart.' }
};
export const ROOMS = {
  entry: { name: 'The Entry Hall', subtitle: 'Where every journey takes root', roman: 'I', exits: ['fern'] },
  fern: { name: 'The Fern Grotto', subtitle: 'Still waters keep their secrets', roman: 'II', exits: ['entry', 'orchid'] },
  orchid: { name: 'The Orchid Gallery', subtitle: 'A song asleep inside the brass', roman: 'III', exits: ['fern', 'boiler'] },
  boiler: { name: 'Boiler Roots', subtitle: 'A little warmth goes a long way', roman: 'IV', exits: ['orchid', 'heart'] },
  heart: { name: 'The Clockheart Chamber', subtitle: 'All living things keep time', roman: 'V', exits: ['boiler'] }
};
export const GEAR_IDS = ['sunGear', 'tideGear', 'rootGear'];
export function createState() {
  return { version: 1, scene: 'entry', inventory: [], found: [], flags: {}, installed: [], hints: 0, hintLevels: {}, elapsed: 0, moves: 0 };
}
const result = (text, ok = false, extra = {}) => ({ text, ok, ...extra });
function give(s, id) { if (!s.inventory.includes(id)) s.inventory.push(id); if (!s.found.includes(id)) s.found.push(id); }
function remove(s, id) { s.inventory = s.inventory.filter(i => i !== id); }
const PICKUPS = {
  oil: ['entry', 'oilTaken', 'A bottle of clock oil. Its label reads: “For things that have forgotten how to move.”'],
  rag: ['entry', 'ragTaken', 'A square of velvet. A clockmaker never leaves fingerprints on glass.'],
  crank: ['entry', 'crankTaken', 'A little winding crank, warm from the last hand that held it.'],
  wrench: ['entry', 'wrenchTaken', 'A rusty wrench. The jaws are stiff, but it is worth keeping.'],
  lens: ['fern', 'lensTaken', 'A clouded lens. Beneath the dust, the glass is quite beautiful.'],
  wire: ['fern', 'wireTaken', 'A coil of copper wire. Long enough to reach the bottom of the pond.'],
  seeds: ['fern', 'seedsTaken', 'Moonflower seeds. Something silver stirs inside each shell.'],
  sunGear: ['orchid', 'sunTaken', 'The Sun gear! A tiny mechanical heartbeat flutters in your palm.'],
  rootGear: ['boiler', 'rootTaken', 'The Root gear lifts free of the warm pipes. Two leaves uncurl beside it.']
};
const LOCATIONS = { owl: 'entry', gate: 'fern', pond: 'fern', bird: 'orchid', gardener: 'orchid', valve: 'boiler', heart: 'heart' };
const LOOKS = {
  owl: 'Professor Quill, the brass owl. One eye is a cloudy socket. “A dreadful night for reading,” he mutters.',
  gate: 'An iron orchid gate. Its keyhole is shaped like a tiny flower.',
  pond: 'Something blue gleams beneath the water. Too deep for a hand, and far too cold for a swim.',
  bird: 'A mechanical songbird beside three numbered chimes. A square winding socket waits beneath its wing.',
  gardener: 'Moss, the gardener automaton. A sprout grows from his hat. He is cradling an empty seed pot.',
  valve: 'A seized pressure valve. The nearby plaque says: LUBRICATE YOUR TOOLS BEFORE USE.',
  heart: 'The Great Clockheart: three empty gear nests and a three-digit starting dial. Light, water, warmth… then a song.',
  plaque: '“The garden grows by light, by water, and by warmth. Bring all three to its heart.” — Master Alder',
  letter: 'Dear Wren: If you are reading this, the garden has chosen its next keeper. Listen to its people. Mend what you can. — Alder',
  window: 'The night is deep blue beyond the glass. Dawn will wait for this story. There is no way to lose.',
  flowers: 'Copper petals, silver stamens. Even a flower made of metal knows how to lean toward the light.'
};
export function interact(s, target, verb = 'LOOK', item = null) {
  const pickup = PICKUPS[target];
  const room = pickup?.[0] || LOCATIONS[target];
  if (room && room !== s.scene) return result('That is in another room.');
  if (verb === 'LOOK') {
    if (target === 'plaque' && s.scene === 'boiler') return result('Pressure instructions: LUBRICATE YOUR TOOLS BEFORE USE. A smooth wrench will turn the seized valve.');
    if (pickup) return result(s.flags[pickup[1]] ? 'You have already collected it.' : ITEMS[target].text);
    return result(LOOKS[target] || 'Every rivet, every leaf: someone made this place with care.');
  }
  if (verb === 'TALK') {
    if (target === 'owl' || target === 'gardener') return result('', true, { dialogue: target });
    return result('Wren: “Hello?” The conservatory answers with the smallest creak.');
  }
  if (verb === 'TAKE') {
    if (!pickup) return result(target === 'pond' ? 'It is too deep. I need a magnet on a line.' : 'That should stay where it belongs.');
    if (s.flags[pickup[1]]) return result('Already tucked safely away.');
    if (target === 'sunGear' && !s.flags.bird) return result('The bird’s curled wing is holding the gear. Perhaps winding it would help.');
    if (target === 'rootGear' && !s.flags.pressure) return result('Scalding steam blocks the gear. Repair the pressure valve first.');
    give(s, target); s.flags[pickup[1]] = true; s.moves++;
    return result(pickup[2], true, { sound: 'pickup' });
  }
  if (verb !== 'USE') return result('Try looking a little closer.');
  if (item && !s.inventory.includes(item)) return result('That item is no longer in your satchel.');
  if (target === 'owl' && item === 'polishedLens' && !s.flags.owlTrade) {
    remove(s, item); give(s, 'key'); s.flags.owlTrade = true; s.moves++;
    return result('Quill: “Stars above! I can see the stars above! Here, take the Orchid key. Alder would have trusted you with it.”', true, { sound: 'success' });
  }
  if (target === 'gate') {
    if (s.flags.gate) return result('The Orchid gate is open. Follow the path to the gallery.', true);
    if (item === 'key') { s.flags.gate = true; s.moves++; return result('The key turns. Iron orchids unfold, making a doorway for you.', true, { sound: 'success' }); }
    return result('Locked. Quill in the Entry Hall keeps the Orchid key.');
  }
  if (target === 'gardener' && item === 'seeds' && !s.flags.gardenerTrade) {
    remove(s, item); give(s, 'magnet'); s.flags.gardenerTrade = true; s.moves++;
    return result('Moss: “Moonflowers! I thought we had lost them. Take my spare magnet, little keeper. It pulls lost things home.”', true, { sound: 'success' });
  }
  if (target === 'bird') {
    if (s.flags.bird) return result('The chimes sing again: FOUR · ONE · THREE. The melody is recorded in your journal.', true);
    if (item === 'crank') { s.flags.bird = true; s.flags.code = true; s.moves++; return result('You wind the bird. Four notes. One note. Three notes. Its wing opens, revealing the Sun gear. The starting code is 4 · 1 · 3.', true, { sound: 'success' }); }
    return result('The bird needs a winding crank in its square socket.');
  }
  if (target === 'pond') {
    if (s.flags.tideTaken) return result('The water is clear now. The Tide gear is safely recovered.');
    if (item === 'tether') { give(s, 'tideGear'); s.flags.tideTaken = true; s.moves++; return result('The magnet catches with a soft clink. You lift the Tide gear from the dark water.', true, { sound: 'success' }); }
    return result(item === 'magnet' ? 'I would lose the magnet. Tie copper wire to it first.' : 'Something magnetic on a long line could reach the submerged gear.');
  }
  if (target === 'valve') {
    if (s.flags.pressure) return result('The valve turns smoothly. The steam is safe now.');
    if (item === 'oiledWrench') { s.flags.pressure = true; s.moves++; return result('A quarter-turn, a sigh of steam. Warmth returns to the roots. The Root gear is safe to take, and the Clockheart door opens.', true, { sound: 'success' }); }
    return result(item === 'wrench' ? 'The wrench is seized too. Combine it with clock oil in your satchel.' : 'The valve needs a wrench with freely moving jaws.');
  }
  if (target === 'heart') {
    if (GEAR_IDS.includes(item)) {
      remove(s, item); if (!s.installed.includes(item)) s.installed.push(item); s.moves++;
      return result(`${ITEMS[item].name} settles into its nest. ${s.installed.length} of 3 gears installed.`, true, { sound: 'success' });
    }
    if (s.installed.length < 3) return result('Three nests, three gears. Use each recovered gear on the Clockheart.');
    return result('The gears are ready. Set the bird’s three-digit melody on the starting dial.', true, { dial: true });
  }
  return result(item ? `The ${ITEMS[item].name.toLowerCase()} does not fit here. Nothing is lost; try another idea.` : 'Select an item in your satchel, then click what you want to use it on.');
}
export function combine(s, a, b) {
  if (a === b || !s.inventory.includes(a) || !s.inventory.includes(b)) return result('Choose two different items from your satchel.');
  const pair = [a, b].sort().join('+');
  const recipes = {
    'lens+rag': ['polishedLens', ['lens'], 'You polish away the dust. The lens catches a tiny, perfect moon. Quill will be delighted.'],
    'magnet+wire': ['tether', ['magnet', 'wire'], 'You twist the wire around the magnet. A fishing line for lost machinery.'],
    'oil+wrench': ['oiledWrench', ['oil', 'wrench'], 'One drop of oil. Two gentle turns. The wrench opens like a waking flower.']
  };
  const recipe = recipes[pair];
  if (!recipe) return result('Those do not belong together. Both items are safe in your satchel.');
  for (const id of recipe[1]) remove(s, id);
  give(s, recipe[0]); s.moves++;
  return result(recipe[2], true, { sound: 'success' });
}
export function travel(s, scene) {
  if (!ROOMS[s.scene].exits.includes(scene)) return result('There is no direct path there.');
  if (s.scene === 'fern' && scene === 'orchid' && !s.flags.gate) return result('The Orchid gate is locked. Professor Quill may have a key.');
  if (scene === 'heart' && !s.flags.pressure) return result('The Clockheart passage is full of steam. Repair the pressure valve.');
  s.scene = scene; s.moves++;
  return result(ROOMS[scene].subtitle + '.', true, { scene });
}
export function dial(s, code) {
  if (s.scene !== 'heart' || s.installed.length !== 3) return result('The Clockheart needs all three gears first.');
  if (String(code) !== '413') return result('A gentle wrong note. Nothing breaks. The bird in the Orchid Gallery knows the melody.');
  s.flags.won = true; s.moves++;
  return result('The garden remembers how to grow.', true, { won: true, sound: 'success' });
}
export function objectives(s) {
  return [
    { title: 'Restore Quill’s sight', detail: 'Polish the Fern Grotto lens; trade it with the owl for his key.', done: !!s.flags.owlTrade },
    { title: 'Open the Orchid Gallery', detail: 'Use Quill’s key on the grotto gate.', done: !!s.flags.gate },
    { title: 'Wake the songbird', detail: 'Wind it, record its melody, and take the Sun gear.', done: !!s.flags.sunTaken },
    { title: 'Recover the Tide gear', detail: 'Trade seeds with Moss. Combine his magnet with copper wire; fish in the pond.', done: !!s.flags.tideTaken },
    { title: 'Warm the roots', detail: 'Oil the wrench, repair the valve, then take the Root gear.', done: !!s.flags.rootTaken },
    { title: 'Restart the Great Clockheart', detail: 'Install all three gears. Enter the songbird’s starting code.', done: !!s.flags.won }
  ];
}
export function currentPuzzle(s) {
  if (!s.flags.owlTrade) return 'lens';
  if (!s.flags.gate) return 'gate';
  if (!s.flags.sunTaken) return 'bird';
  if (!s.flags.tideTaken) return 'pond';
  if (!s.flags.rootTaken) return 'valve';
  return 'heart';
}
const HINTS = {
  lens: ['Quill’s cloudy eye and a dusty piece of glass have something in common.', 'Look in the Fern Grotto for a lens. The Entry Hall has a soft cloth.', 'TAKE the lens and cloth. Click one in the satchel, then the other. USE the polished lens on Quill.'],
  gate: ['The key’s flower matches the iron orchids.', 'Quill’s key opens the gate in the Fern Grotto.', 'Select the Orchid key in your satchel, then click the gate. Use the right path to enter.'],
  bird: ['A sleeping song is still a song. It only needs winding.', 'The Entry Hall workbench has a crank. The bird lives in the Orchid Gallery.', 'USE the winding crank on the bird. TAKE the Sun gear beneath its opened wing.'],
  pond: ['The gardener misses his moonflowers. The water misses its gear.', 'Trade the Fern Grotto seeds with Moss for a magnet. Copper wire makes a line.', 'USE seeds on Moss. Combine magnet + copper wire in your satchel. USE the result on the pond.'],
  valve: ['A stubborn tool needs the same kindness as a stubborn machine.', 'The Entry Hall has clock oil and a rusty wrench. Combine them.', 'USE the oiled wrench on the Boiler Roots valve. TAKE the Root gear. The heart passage is now safe.'],
  heart: ['Light, water, warmth… then a song.', 'Select each gear and USE it on the Clockheart. The songbird sang three numbers.', 'After installing all 3 gears, USE the Clockheart without an item. Set the dial to 4 · 1 · 3 and start it.']
};
export function hint(s) {
  const id = currentPuzzle(s); const level = Math.min(s.hintLevels[id] || 0, 2);
  s.hintLevels[id] = Math.min(level + 1, 3); s.hints++;
  return HINTS[id][level];
}
export function serialize(s) { return JSON.stringify(s); }
export function restore(raw) {
  try {
    const s = JSON.parse(raw);
    if (s?.version !== 1 || !ROOMS[s.scene] || !Array.isArray(s.inventory) || !Array.isArray(s.found) || !Array.isArray(s.installed) || !s.flags || typeof s.flags !== 'object' || !s.hintLevels || typeof s.hintLevels !== 'object') return null;
    if ([...s.inventory, ...s.found].some(id => !ITEMS[id]) || s.installed.some(id => !GEAR_IDS.includes(id))) return null;
    if (['elapsed', 'hints', 'moves'].some(k => !Number.isFinite(s[k]) || s[k] < 0)) return null;
    if (new Set(s.inventory).size !== s.inventory.length || new Set(s.installed).size !== s.installed.length) return null;
    return s;
  } catch { return null; }
}
export function recovered(s) { return GEAR_IDS.filter(id => s.found.includes(id)).length; }
