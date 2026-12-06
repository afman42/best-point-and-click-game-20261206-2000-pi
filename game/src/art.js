import { ITEMS, GEAR_IDS } from './state.js';
import { hotspots } from './scenes.js';
let c;
const TAU = Math.PI * 2;
const brass = '#b39556', pale = '#e7d9b5';
function path(points, fill, stroke, width = 1) {
  c.beginPath(); points(c); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
}
function line(x, y, X, Y, color = brass, w = 1) { c.beginPath(); c.moveTo(x, y); c.lineTo(X, Y); c.strokeStyle = color; c.lineWidth = w; c.stroke(); }
function rect(x, y, w, h, fill, stroke) { c.fillStyle = fill; c.fillRect(x, y, w, h); if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1; c.strokeRect(x, y, w, h); } }
function ellipse(x, y, rx, ry, fill, stroke, width = 1) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.lineWidth = width; c.strokeStyle = stroke; c.stroke(); } }
function circle(x, y, r, fill, stroke, w = 1) { ellipse(x, y, r, r, fill, stroke, w); }
function gradient(x, y, X, Y, colors) { const g = c.createLinearGradient(x, y, X, Y); colors.forEach(([p, color]) => g.addColorStop(p, color)); return g; }
function glow(x, y, r, color) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color); g.addColorStop(1, 'transparent'); circle(x, y, r, g); }
function label(text, x, y, size = 12, color = pale, align = 'center', font = 'Georgia') { c.fillStyle = color; c.font = `${size}px ${font}`; c.textAlign = align; c.fillText(text, x, y); }
function arc(x, y, rx, ry, color, w = 1, start = Math.PI, end = TAU) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, start, end); c.strokeStyle = color; c.lineWidth = w; c.stroke(); }
function arch(x, y, w, h, fill, stroke = brass, lw = 2) {
  path(p => { p.moveTo(x, y + h); p.lineTo(x, y + w / 2); p.bezierCurveTo(x, y - w * .16, x + w, y - w * .16, x + w, y + w / 2); p.lineTo(x + w, y + h); p.closePath(); }, fill, stroke, lw);
}
function gear(x, y, r, color = brass, angle = 0, hole = '#0d2527') {
  c.save(); c.translate(x, y); c.rotate(angle);
  path(p => {
    for (let i = 0; i < 64; i++) { const a = i / 64 * TAU; const radius = i % 4 < 2 ? r : r * .85; const X = Math.cos(a) * radius, Y = Math.sin(a) * radius; i ? p.lineTo(X, Y) : p.moveTo(X, Y); } p.closePath();
  }, color, '#e3c688', 1);
  circle(0, 0, r * .66, hole, '#dbc18b', 1);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; line(Math.cos(a) * r * .18, Math.sin(a) * r * .18, Math.cos(a) * r * .64, Math.sin(a) * r * .64, color, r * .1); }
  circle(0, 0, r * .21, color, '#e5cf9d'); circle(0, 0, r * .07, hole);
  c.restore();
}
function leaf(x, y, angle, length, width, color) {
  c.save(); c.translate(x, y); c.rotate(angle);
  path(p => { p.moveTo(0, 0); p.bezierCurveTo(-width, -length * .35, -width * .4, -length * .85, 0, -length); p.bezierCurveTo(width * .75, -length * .65, width, -length * .3, 0, 0); }, color);
  line(0, 0, 0, -length * .85, '#9ba96a55', .7); c.restore();
}
function fern(x, y, size = 1, color = '#325e4f', bend = 1) {
  c.save(); c.translate(x, y); c.scale(size * bend, size);
  path(p => { p.moveTo(0, 0); p.quadraticCurveTo(-60, -120, 26, -218); }, null, '#7d9562', 1.7);
  for (let i = 0; i < 15; i++) {
    const t = i / 15; const Y = -t * 203; const X = -49 * Math.sin(t * 2.4) + 21 * t;
    const len = (1 - t) * 75 + 8;
    leaf(X, Y, -1.1 - t * .3, len, len * .2, color);
    leaf(X, Y, .9 - t * .3, len * .9, len * .18, color);
  }
  leaf(16, -206, .18, 24, 5, color); c.restore();
}
function pot(x, y, size = 1, color = '#76533b') {
  c.save(); c.translate(x, y); c.scale(size, size);
  ellipse(0, 9, 40, 9, '#0005');
  path(p => { p.moveTo(-28, -42); p.lineTo(28, -42); p.lineTo(20, 0); p.quadraticCurveTo(0, 9, -20, 0); p.closePath(); }, gradient(-30, 0, 30, 0, [[0, '#2b3530'], [.4, color], [1, '#252f29']]), '#a38a56');
  ellipse(0, -42, 31, 8, '#826948', '#b19a62'); ellipse(0, -42, 25, 5, '#142522');
  for (let i = 0; i < 3; i++) line(-17 + i * 17, -32, -13 + i * 13, -5, '#b19a6244'); c.restore();
}
function plant(x, y, scale = 1, hue = '#365e4a') {
  pot(x, y, scale); fern(x - 2, y - 43 * scale, scale * .85, hue, 1); fern(x + 8, y - 42 * scale, scale * .65, '#557253', -1); fern(x, y - 43 * scale, scale * .6, '#6e895c', 1);
}
function lamp(x, y, length = 70, time = 0) {
  line(x, 0, x, y - 21, '#746b46', 2); glow(x, y, length, '#e9b85721');
  path(p => { p.moveTo(x - 16, y - 12); p.lineTo(x + 16, y - 12); p.lineTo(x + 10, y + 20); p.lineTo(x - 10, y + 20); p.closePath(); }, '#f1bf6e25', '#c4a967', 2);
  ellipse(x, y + 1, 5, 10, '#ffda91'); line(x - 18, y - 14, x + 18, y - 14, '#cfaf6b', 3); line(x - 11, y + 22, x + 11, y + 22, '#a98e53', 3);
}
function moon(x, y, r, warm = false) { glow(x, y, r * 3.2, warm ? '#ebc78c26' : '#8bd3d72a'); circle(x, y, r, warm ? '#edd6a3' : '#d5e6d3'); circle(x - r * .29, y - r * .17, r * .82, warm ? '#d9c59a' : '#8bada350'); }
function roomBase(kind, time, dawn = false) {
  rect(0, 0, 1280, 440, gradient(0, 0, 0, 440, [[0, dawn ? '#516c72' : '#0c252e'], [.6, dawn ? '#c6a978' : kind === 'boiler' ? '#282a25' : '#22433e'], [1, '#122c2a']]));
  for (let i = 0; i < 90; i++) { const x = (i * 271.13 + 19) % 1280, y = (i * 89.7 + 11) % 235; circle(x, y, i % 5 ? .8 : 1.6, '#dae7d565'); }
  moon(kind === 'fern' ? 641 : 754, 62, 30, dawn);
  // Glazed roof, with the ribs repeated into depth.
  for (let i = 0; i < 9; i++) {
    const x = i * 160;
    path(p => { p.moveTo(x, 345); p.lineTo(x, 142); p.quadraticCurveTo(640, -155, 1280 - x, 142); }, null, '#61765c45', 2);
    line(x, 130, x, 355, '#71927c38', 2);
  }
  for (let y = 35; y < 310; y += 62) path(p => { p.moveTo(0, y + 70); p.quadraticCurveTo(640, y - 86, 1280, y + 70); }, null, '#72908024', 1);
  for (let i = 0; i < 6; i++) {
    const x = i * 256;
    arch(x - 106, 48, 212, 305, '#243f3933', '#70806a5c', 2);
    arch(x - 116, 38, 232, 320, null, '#76856a66', 1);
    line(x, 83, x, 354, '#88997b55');
  }
  // Parquet / tiled terrace.
  rect(0, 351, 1280, 89, gradient(0, 351, 0, 440, [[0, '#556050'], [1, '#1a302e']]));
  for (let i = -7; i < 12; i++) line(640 + i * 72, 351, 640 + i * 201, 440, '#9eaa8755');
  for (const y of [358, 370, 390, 422]) line(0, y, 1280, y, '#b0b38d33');
  line(0, 352, 1280, 352, '#afad7a', 2);
  // Foreground structural columns, cast iron with brass bands.
  for (const x of [48, 1232]) {
    rect(x - 16, 0, 32, 360, gradient(x - 16, 0, x + 16, 0, [[0, '#142927'], [.45, '#566756'], [.65, '#8e9363'], [1, '#172e2d']]));
    for (const y of [24, 45, 324, 342]) rect(x - 22, y, 44, 7, '#8e8051', '#bbab71');
    path(p => { p.moveTo(x, 69); p.bezierCurveTo(x + 70, 67, x + 78, 5, x + 30, 8); p.bezierCurveTo(x + 11, 8, x + 13, 37, x + 39, 28); }, null, '#ac9a61', 2);
    path(p => { p.moveTo(x, 69); p.bezierCurveTo(x - 70, 67, x - 78, 5, x - 30, 8); p.bezierCurveTo(x - 11, 8, x - 13, 37, x - 39, 28); }, null, '#ac9a61', 2);
  }
}
function bench(x, y, w) {
  ellipse(x + w / 2, y + 69, w * .57, 18, '#0006');
  rect(x + 10, y + 5, w - 20, 52, '#253c32', '#8c895a');
  for (const X of [x + 23, x + w - 30]) { rect(X, y + 12, 9, 65, '#3e5140', '#9d9763'); line(X - 2, y + 77, X + 15, y + 77, '#a79d65', 3); }
  rect(x - 8, y - 3, w + 16, 12, gradient(0, y - 3, 0, y + 12, [[0, '#a08b59'], [1, '#554d35']]), '#c4ad75');
  for (let i = 0; i < 3; i++) { rect(x + 15 + i * (w - 30) / 3, y + 15, (w - 55) / 3, 28, '#30463a', '#817d51'); circle(x + 30 + i * (w - 30) / 3 + (w - 70) / 6, y + 29, 3, '#bca76b'); }
}
function quill(x, y, scale = 1) {
  c.save(); c.translate(x, y); c.scale(scale, scale);
  line(0, 39, 0, 113, '#7e784e', 9); ellipse(0, 114, 37, 7, '#1d302b', '#a09160');
  ellipse(0, -6, 38, 50, gradient(-40, 0, 40, 0, [[0, '#394c43'], [.4, '#9b8a51'], [1, '#3b4e43']]), '#ceba7b', 2);
  path(p => { p.moveTo(-36, -33); p.lineTo(-40, -65); p.lineTo(-13, -45); p.lineTo(18, -45); p.lineTo(39, -63); p.lineTo(34, -29); }, '#9f915a', '#d9c183');
  for (const X of [-18, 18]) { circle(X, -22, 17, '#cdb477', '#e9d59a', 2); circle(X, -22, 12, X < 0 ? '#86c1b5' : '#687d6a', '#313e33', 2); circle(X, -22, 5, '#092728'); circle(X - 3, -26, 3, '#f0ebc3'); }
  path(p => { p.moveTo(-5, -9); p.lineTo(6, -9); p.lineTo(0, 6); p.closePath(); }, '#ddbd70', '#f5d896');
  for (let j = 0; j < 3; j++) for (let i = 0; i < 4 - j; i++) arc(-23 + i * 15 + j * 7, 5 + j * 10, 7, 7, '#d6bd7644', 1, 0, Math.PI);
  path(p => { p.moveTo(-35, -1); p.quadraticCurveTo(-58, 18, -25, 38); p.lineTo(-27, 0); }, '#596b4d', '#c5ad68');
  path(p => { p.moveTo(35, -1); p.quadraticCurveTo(58, 18, 25, 38); p.lineTo(27, 0); }, '#596b4d', '#c5ad68');
  line(-15, 42, -24, 47, '#dbba72', 3); line(15, 42, 25, 47, '#dbba72', 3); c.restore();
}
function gardener(x, y) {
  c.save(); c.translate(x, y); ellipse(0, 88, 51, 10, '#0006');
  for (const X of [-21, 21]) { rect(X - 8, 40, 16, 42, '#5c7060', '#b6aa76'); ellipse(X + 3, 84, 19, 7, '#3d5549', '#8f9d71'); circle(X, 54, 9, '#a59c67'); }
  rect(-35, -22, 70, 76, gradient(-35, 0, 35, 0, [[0, '#345149'], [.5, '#849171'], [1, '#304d42']]), '#b3ae7c');
  path(p => { p.moveTo(-28, -22); p.lineTo(-21, 48); p.lineTo(23, 48); p.lineTo(29, -22); }, '#9a9368', '#d3c28c');
  rect(-15, 13, 30, 22, '#767b56', '#d8c48b'); label('7', 0, 29, 15);
  line(-38, -12, -50, 33, '#7f916c', 16); line(38, -12, 46, 28, '#7f916c', 16); circle(-40, 0, 10, '#c8b47a'); circle(40, 0, 10, '#c8b47a');
  ellipse(0, -52, 30, 31, '#85937b', '#c4ba89', 2); rect(-24, -59, 48, 16, '#2d5048'); circle(-12, -51, 4, '#d9e7b3'); circle(12, -51, 4, '#d9e7b3');
  line(-7, -34, 8, -34, '#354f42', 2);
  ellipse(0, -80, 47, 9, '#455e46', '#b5b27b'); path(p => { p.moveTo(-29, -80); p.lineTo(-21, -107); p.lineTo(23, -107); p.lineTo(31, -80); }, '#5d7650', '#b5b27b');
  line(2, -107, 8, -131, '#b2c37b', 2); leaf(8, -121, -.7, 20, 9, '#a6bb79'); leaf(8, -125, .8, 16, 7, '#c5d793'); pot(-43, 53, .42); c.restore();
}
function wren(x, y, time, facing = 1) {
  c.save(); c.translate(x, y); c.scale(facing * .91, .91);
  ellipse(0, 1, 24, 6, '#0006');
  line(-7, -27, -8 + Math.sin(time * 7) * 1.5, -4, '#192e30', 7); line(7, -27, 10 - Math.sin(time * 7) * 1.5, -4, '#192e30', 7);
  line(-12, -2, -3, -2, '#b18d61', 4); line(7, -2, 18, -2, '#b18d61', 4);
  path(p => { p.moveTo(-12, -59); p.lineTo(10, -59); p.lineTo(16, -27); p.quadraticCurveTo(0, -18, -15, -27); p.closePath(); }, '#42756b', '#8aaa82');
  line(-12, -53, -19, -31, '#5e8a78', 7); line(12, -53, 19, -33, '#5e8a78', 7); circle(-19, -30, 4, '#d4ac7d'); circle(19, -31, 4, '#d4ac7d');
  ellipse(0, -73, 12, 15, '#d6b084', '#ebcf9f');
  path(p => { p.moveTo(-12, -75); p.quadraticCurveTo(-16, -94, 9, -87); p.quadraticCurveTo(21, -70, 5, -62); p.lineTo(7, -79); p.lineTo(-7, -74); }, '#3a3027');
  ellipse(-1, -88, 24, 5, '#9a9e71', '#d6c28b'); path(p => { p.moveTo(-15, -90); p.lineTo(-11, -104); p.quadraticCurveTo(0, -111, 10, -103); p.lineTo(14, -89); }, '#617a61', '#c9c38c');
  rect(-14, -93, 27, 4, '#b1874f'); circle(7, -73, 1.6, '#263935');
  path(p => { p.moveTo(-12, -61); p.lineTo(11, -59); p.lineTo(7, -53); p.lineTo(-13, -55); p.closePath(); }, '#d29159');
  path(p => { p.moveTo(-10, -57); p.quadraticCurveTo(-20, -51, -28, -55 + Math.sin(time) * 2); p.lineTo(-23, -47); p.lineTo(-6, -52); }, '#b67e48');
  line(-10, -56, 14, -31, '#c8a875', 3); rect(6, -39, 16, 17, '#9c7448', '#d1ae72'); circle(14, -33, 2, '#ecd295'); c.restore();
}
function flower(x, y, scale = 1, color = '#e0b89c') {
  c.save(); c.translate(x, y); c.scale(scale, scale);
  line(0, 30, 0, 0, '#7f9770', 2);
  for (let i = 0; i < 5; i++) { c.save(); c.rotate(i / 5 * TAU); ellipse(0, -11, 7, 15, color, '#f5dbb4', .6); c.restore(); }
  circle(0, 0, 6, '#d7b55f', '#fff0bc'); circle(0, 0, 2, '#786533'); c.restore();
}
function bird(x, y, awake, time) {
  c.save(); c.translate(x, y); ellipse(0, 27, 42, 6, '#091e2466');
  line(-9, 0, -12, 25, brass, 2); line(8, 0, 12, 25, brass, 2);
  ellipse(-3, -15, 32, 23, '#c8a568', '#ecd397', 2);
  path(p => { p.moveTo(-27, -13); p.lineTo(-59, -34); p.lineTo(-49, -4); p.closePath(); }, '#ad925b', '#ead299');
  circle(23, -35, 18, '#e2c384', '#f4dfa8'); circle(28, -39, 5, '#173e3c', '#6c9b88'); circle(29, -41, 1.7, '#fff0c5');
  path(p => { p.moveTo(39, -36); p.lineTo(54, -31); p.lineTo(39, -27); }, '#bc944c', '#e8ca84');
  c.save(); c.translate(-5, -22); c.rotate(awake ? -.6 + Math.sin(time * 2) * .03 : .2);
  ellipse(0, 2, 24, 12, '#7eaa94', '#daca90', 2); for (let i = 0; i < 4; i++) line(-16 + i * 8, 0, -10 + i * 7, 11, '#d3ce94'); c.restore(); gear(-4, -15, 7, '#bd9b58');
  c.restore();
}
function entry(s, t) {
  roomBase('entry', t);
  arch(530, 46, 220, 308, '#102f31', '#9f9863', 4); arch(547, 59, 186, 294, '#1b3e3d', '#787f54');
  for (let i = 0; i < 7; i++) line(560 + i * 26, 134, 560 + i * 26, 350, '#6b816157');
  gear(641, 105, 39, '#9d905b', .2); circle(641, 105, 27, '#d9d3ab', '#e0cc90');
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(641 + Math.sin(a) * 21, 105 - Math.cos(a) * 21, 641 + Math.sin(a) * 25, 105 - Math.cos(a) * 25, '#435b48', 1.5); }
  line(641, 105, 641, 86, '#234238', 2); line(641, 105, 656, 104, '#234238', 2);
  rect(559, 155, 164, 68, '#253e34', '#bcab74'); label('LIGHT · WATER', 641, 179, 13); label('WARMTH', 641, 201, 15);
  label('THE KEEPER’S WORKSHOP', 345, 250, 12, '#b4bb94');
  bench(143, 311, 402);
  rect(158, 279, 52, 28, '#d5c398', '#e6d9b0'); for (let i = 0; i < 4; i++) line(168, 285 + i * 5, 200 - i * 3, 285 + i * 5, '#605d4766');
  if (!s.flags.oilTaken) icon(c, 'oil', 249, 290, 31);
  if (!s.flags.crankTaken) icon(c, 'crank', 330, 299, 32);
  if (!s.flags.ragTaken) icon(c, 'rag', 417, 300, 32);
  if (!s.flags.wrenchTaken) icon(c, 'wrench', 498, 298, 32);
  rect(877, 292, 161, 12, '#5d6246', '#a39b66'); line(905, 303, 897, 359, '#83875a', 8); line(1010, 303, 1017, 359, '#83875a', 8);
  quill(953, 215, 1.08); label('PROF. QUILL', 952, 332, 11, '#bdc19a');
  plant(99, 358, 1.2); plant(1138, 366, 1.25); lamp(371, 77); lamp(849, 77); fern(1224, 435, 1, '#193e35', -1);
}
function fernRoom(s, t, title = false) {
  roomBase('fern', t);
  // Vaulted moon window and backlit layers of fern silhouettes.
  arch(396, 12, 488, 332, '#0d333c33', '#b3a16b', 3);
  arch(411, 24, 458, 321, null, '#80977d', 1);
  for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI; line(640, 258, 640 + Math.cos(a) * 238, 171 + Math.sin(a) * 145, '#8fa58b60', 1.5); }
  line(640, 19, 640, 273, '#b1a77688', 2); line(412, 173, 870, 173, '#b1a77666', 2);
  for (const [x, y, sz] of [[450, 339, .8], [825, 340, 1], [355, 346, 1.1], [923, 351, 1.4]]) { fern(x, y, sz, '#2e6455'); fern(x + 20, y, sz * .8, '#3f7a60', -1); }
  // Fountain, rippling water and brass rim.
  ellipse(647, 363, 260, 66, '#0a2023', '#9d9a68', 3);
  ellipse(647, 348, 247, 59, gradient(0, 293, 0, 406, [[0, '#102e34'], [.45, '#2f6c6a'], [.9, '#163f45'], [1, '#152f32']]), '#c3b67b', 3);
  for (let i = 0; i < 11; i++) { const y = 311 + i * 7; const w = Math.sqrt(Math.max(0, 1 - ((y - 349) / 60) ** 2)) * 225; line(647 - w, y, 647 + w, y, i % 2 ? '#c9e3c018' : '#83ccc326'); }
  ellipse(650, 339, 81, 13, null, '#b4dfca66'); ellipse(650, 339, 112, 20, null, '#b4dfca30');
  rect(616, 247, 58, 58, '#475a46', '#9c9f6c'); ellipse(645, 247, 64, 15, '#6d7a54', '#d1c592', 2); ellipse(645, 241, 58, 11, '#265251', '#8eae8b');
  for (let i = 0; i < 14; i++) { const x = 593 + i * 8; const y = 258 + ((i * 41 + t * 32) % 77); line(x, y, x + Math.sin(i) * 2, y + 12, '#b7ded17a', 1); }
  if (!s.flags.tideTaken) { glow(737, 354, 45, '#9ee1dc44'); gear(736, 354, 18, '#a2d3c666', .2); }
  ellipse(535, 351, 21, 7, '#627e55', '#9eae78'); flower(532, 345, .55, '#dbc9a5'); ellipse(805, 339, 18, 6, '#577b55');
  bench(117, 331, 236);
  if (!s.flags.seedsTaken) { pot(147, 319, .43); leaf(148, 297, .2, 30, 10, '#c3c788'); circle(146, 277, 8, '#d9c18b'); }
  if (!s.flags.lensTaken) icon(c, 'lens', 229, 319, 29);
  if (!s.flags.wireTaken) icon(c, 'wire', 306, 321, 28);
  // Ornate locked gate.
  arch(969, 82, 183, 272, '#0c2b2d', '#b5a36a', 4); arch(979, 93, 163, 260, '#2e514033', '#6b8d67', 1);
  if (!s.flags.gate) {
    for (let i = 0; i < 7; i++) { const x = 995 + i * 22; line(x, 152, x, 350, '#9c9867', 3); leaf(x, 244 - (i % 2) * 45, -.7, 25, 9, '#687e54'); leaf(x, 241 - (i % 2) * 45, .7, 25, 9, '#687e54'); }
    gear(1060, 151, 22, '#b7a16a'); circle(1060, 269, 12, '#bb9d57', '#e4c779'); circle(1060, 266, 3, '#1d3831'); rect(1058, 267, 4, 8, '#1d3831');
  } else { line(988, 137, 988, 350, '#c1ad73', 4); line(1132, 137, 1132, 350, '#c1ad73', 4); glow(1060, 245, 110, '#acb88424'); }
  label('ORCHID GALLERY', 1060, 374, 10, '#c9c99e'); lamp(350, 76); lamp(905, 76);
  plant(87, 370, 1.27); plant(1181, 381, 1.14); fern(37, 445, 1.05, '#15392e'); fern(1260, 447, 1.05, '#163b31', -1);
}
function orchid(s, t) {
  roomBase('orchid', t);
  for (const [x, y, r] of [[230, 80, 125], [650, 130, 140], [1030, 80, 100]]) glow(x, y, r, '#edba8430');
  // Rose stained glass.
  arch(330, 25, 300, 324, '#633d442f', '#b29e71', 3);
  circle(480, 142, 91, '#504f4544', '#c0a778', 2);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(480, 142, 480 + Math.cos(a) * 90, 142 + Math.sin(a) * 90, '#b6a472', 1); }
  circle(480, 142, 57, '#9a755538', '#c8ac7b');
  for (let i = 0; i < 9; i++) { const x = 114 + i * 126; const y = 72 + (i % 3) * 20; line(x, 0, x, y, '#7b8e61', 1); ellipse(x, y + 9, 21, 10, '#5c6345', '#b6a875'); fern(x, y + 9, .3, '#85976a'); flower(x, y + 21, .55, i % 2 ? '#d2b49c' : '#a8c8b8'); }
  bench(363, 344, 226); bird(468, 228, s.flags.bird, t);
  rect(393, 261, 144, 15, '#aa905b', '#e0c58a'); line(418, 277, 416, 338, '#95865a', 7); line(516, 277, 520, 338, '#95865a', 7);
  const chimes = [4, 1, 3];
  chimes.forEach((n, i) => { const x = 422 + i * 43; line(x, 126, x, 170 + n * 6, '#ceaf6a', 5); label(String(n), x, 121, 13, s.flags.code ? '#ecdba2' : '#a5aa85'); });
  if (s.flags.bird && !s.flags.sunTaken) { glow(495, 320, 43, '#e9bc5933'); gear(495, 320, 22, '#d1a759', .4); }
  gardener(887, 261);
  for (const x of [195, 1085]) { pot(x, 362, 1.3); for (let i = 0; i < 7; i++) { const X = x + Math.sin(i * 2.3) * 65, Y = 149 + i * 21; path(p => { p.moveTo(x, 306); p.quadraticCurveTo(x - 40, Y + 30, X, Y); }, null, '#80936d', 2); leaf(X, Y + 15, .8, 37, 14, '#6f8a62'); flower(X, Y, .78, i % 2 ? '#c99b91' : '#e1c6a4'); } }
  lamp(710, 88, 115); plant(71, 383, 1.1); fern(1215, 435, .9, '#314b3a', -1);
}
function pipe(points, width = 24) {
  path(p => { points.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); }, null, '#122b28', width + 6);
  path(p => { points.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); }, null, '#8f7651', width);
  path(p => { points.forEach(([x, y], i) => i ? p.lineTo(x, y - 3) : p.moveTo(x, y - 3)); }, null, '#d0ac701f', width * .5);
}
function boiler(s, t) {
  roomBase('boiler', t); rect(71, 0, 1138, 350, gradient(0, 0, 0, 350, [[0, '#1d302d'], [.5, '#3b3c2e'], [1, '#2c3c2d']]));
  for (let j = 0; j < 12; j++) for (let i = 0; i < 21; i++) rect(i * 61 + (j % 2) * 30, j * 29, 58, 26, j % 2 ? '#7d745b09' : '#b4a07008', '#8a7e5718');
  glow(299, 277, 230, s.flags.pressure ? '#b1b86d1f' : '#e77c442d');
  pipe([[126, 24], [358, 24], [358, 146], [501, 146], [501, 350]], 28);
  pipe([[1127, 7], [1127, 317], [706, 317], [706, 386]], 26);
  pipe([[879, 0], [879, 225], [1180, 225]], 16);
  arch(163, 89, 222, 264, gradient(160, 0, 390, 0, [[0, '#4b5140'], [.4, '#a48a57'], [.6, '#b29b67'], [1, '#3d4a3c']]), '#c7ae75', 3);
  ellipse(274, 333, 110, 22, '#414735', '#b8a06c', 2);
  for (let i = 0; i < 9; i++) circle(180 + i * 23, 196, 3, '#d2bb83', '#605e40');
  circle(274, 153, 40, '#283e32', '#ddc387', 5); circle(274, 153, 32, '#d6d0aa', '#7e835c');
  for (let i = 0; i < 9; i++) { const a = Math.PI * .75 + i / 8 * Math.PI * 1.5; line(274 + Math.cos(a) * 24, 153 + Math.sin(a) * 24, 274 + Math.cos(a) * 29, 153 + Math.sin(a) * 29, '#5e6948'); }
  line(274, 153, s.flags.pressure ? 288 : 254, s.flags.pressure ? 134 : 136, '#ab694a', 3);
  arch(219, 237, 110, 91, '#152c28', '#b99f68', 3); glow(274, 279, 55, '#d68c453b');
  for (let i = 0; i < 5; i++) { line(231 + i * 23, 258, 231 + i * 23, 321, '#9f9259', 5); ellipse(240 + i * 16, 300 - Math.sin(t + i) * 5, 5, 15, '#eab96c66'); }
  gear(499, 239, 46, s.flags.pressure ? '#a1b077' : '#ba8f5f', t * (s.flags.pressure ? .15 : 0));
  circle(499, 239, 31, '#223c32', '#ccb47d', 3); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; line(499, 239, 499 + Math.cos(a) * 29, 239 + Math.sin(a) * 29, '#c9ad71', 5); } circle(499, 239, 10, '#d2b67a');
  rect(587, 167, 163, 64, '#314535', '#bca977'); label('GENTLE HANDS', 668, 189, 12); label('OILED TOOLS', 668, 211, 12);
  for (let i = 0; i < 9; i++) { const x = 755 + (i * 73) % 340; const y = 344 - i * 10; path(p => { p.moveTo(x, 420); p.bezierCurveTo(x - 80, 350, x + 30, y + 40, x, y - 90); }, null, '#6d8050', 6); leaf(x, y - 45, -.6, 48, 16, s.flags.pressure ? '#a6b373' : '#697b50'); leaf(x, y - 70, .7, 41, 15, '#849b63'); }
  if (!s.flags.rootTaken) { glow(785, 321, 40, '#c9c37033'); gear(785, 321, 25, '#a8b476', .3); }
  if (!s.flags.pressure) for (let i = 0; i < 8; i++) { const phase = (t * 15 + i * 31) % 160; ellipse(803 + Math.sin(i * 2 + t) * 40, 315 - phase, 30 + phase * .2, 12 + phase * .2, `rgba(189,201,167,${.16 * (1 - phase / 170)})`); }
  arch(1000, 78, 172, 274, '#142e2a', '#a29c64', 3); label(s.flags.pressure ? 'PASSAGE OPEN' : 'STEAM LOCK', 1085, 175, 13, '#cab584'); lamp(586, 65, 80); fern(71, 436, .7, '#284535');
}
function heart(s, t, ending = false) {
  roomBase('heart', t, ending);
  for (const x of [181, 1015]) { arch(x - 55, 41, 220, 307, '#99bb9d15', '#aaa575', 3); for (let i = 0; i < 4; i++) line(x - 25 + i * 43, 132, x - 25 + i * 43, 346, '#96aa7c55', 2); }
  glow(643, 195, 232, ending ? '#edcc894d' : '#97c3a127');
  for (const x of [524, 756]) { line(x, 0, x, 120, '#c4a96e', 4); for (let y = 0; y < 120; y += 10) ellipse(x, y, 4, 7, null, '#e1c78c', 1); }
  gear(640, 198, 148, '#8c8756', ending ? t * .06 : .03);
  circle(640, 198, 123, '#162f30', '#dac68b', 4); circle(640, 198, 114, '#234942', '#7d9d76', 1); circle(640, 198, 102, '#172f31', '#b3af79');
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; line(640 + Math.sin(a) * (i % 5 ? 107 : 103), 198 - Math.cos(a) * (i % 5 ? 107 : 103), 640 + Math.sin(a) * 112, 198 - Math.cos(a) * 112, '#ddc88a', i % 5 ? 1 : 2); }
  const positions = [[640, 156], [592, 233], [688, 233]];
  positions.forEach(([x, y], i) => { const on = ending || s.installed.includes(GEAR_IDS[i]); circle(x, y, 36, '#0d292b', '#879a71', 2); if (on) { glow(x, y, 48, '#d7cf7a22'); gear(x, y, 31, ['#ceae66', '#9dc8b5', '#aab477'][i], t * (i % 2 ? -.1 : .1)); } else { circle(x, y, 26, null, '#a1a67244', 1); label(['☼', '≈', '♧'][i], x, y + 7, 24, '#8fa68577'); } });
  circle(640, 198, 13, '#dec88f', '#fff0ba', 2);
  if (ending) { line(640, 198, 640, 109, '#e9d8a2', 3); line(640, 198, 698, 197, '#e9d8a2', 4); }
  rect(590, 307, 100, 41, '#283e31', '#bcaa72'); label(ending ? '4 · 1 · 3' : '— · — · —', 640, 334, 23, '#e6d3a1');
  bench(493, 350, 294);
  for (const x of [347, 930]) { plant(x, 367, 1.17, '#5d7d54'); if (ending) for (let i = 0; i < 6; i++) flower(x + Math.sin(i * 2) * 70, 210 + i * 21, .8, '#e3c7a0'); }
  lamp(432, 60, 100); lamp(847, 60, 100); fern(109, 430, 1.1, '#284c3d'); fern(1198, 438, 1.1, '#284c3d', -1);
}
export function icon(ctx, id, x, y, size = 30, color) {
  const previous = c; c = ctx; c.save(); c.translate(x, y); c.scale(size / 32, size / 32); c.lineCap = 'round'; c.lineJoin = 'round';
  const item = ITEMS[id]; const type = item?.icon || id; const gold = color || item?.color || '#d2b77d';
  if (type === 'gear') gear(0, 0, 13, gold, .2);
  else if (type === 'oil') { path(p => { p.moveTo(-9, -6); p.lineTo(8, -6); p.lineTo(11, 12); p.quadraticCurveTo(0, 17, -12, 12); p.closePath(); }, '#ad8c42', gold, 1.5); rect(-5, -14, 9, 8, '#5c7762', gold); line(7, -4, 17, -11, gold, 3); circle(-1, 4, 4, '#dcb85b'); }
  else if (type === 'rag') { path(p => { p.moveTo(-16, -5); p.lineTo(5, -12); p.lineTo(17, 7); p.lineTo(-5, 14); p.closePath(); }, '#9dafa0', '#e0d8b3', 1); line(-12, -2, 9, 9, '#577a6a'); line(3, -9, -2, 11, '#ecdfbc77'); }
  else if (type === 'crank') { path(p => { p.moveTo(-12, 10); p.lineTo(-12, 0); p.lineTo(10, 0); p.lineTo(10, -11); }, null, gold, 5); rect(6, -15, 9, 6, '#8e9b7a', gold); circle(-12, 10, 3, '#f0d698'); }
  else if (type === 'wrench') { c.rotate(.6); path(p => { p.moveTo(-4, 14); p.lineTo(-4, -3); p.bezierCurveTo(-16, -9, -10, -18, -5, -18); p.lineTo(-5, -10); p.lineTo(5, -10); p.lineTo(5, -18); p.bezierCurveTo(15, -15, 13, -5, 4, -3); p.lineTo(4, 14); p.closePath(); }, id === 'oiledWrench' ? '#bdd1b5' : '#ac9470', gold, 1.5); circle(0, 11, 2, '#345249'); }
  else if (type === 'lens') { circle(0, 0, 13, id === 'polishedLens' ? '#9bdacf66' : '#b1c5ad55', gold, 3); arc(0, 0, 9, 9, '#eef7d6', 1.5, 3.4, 4.8); line(-6, 6, 5, -6, '#d0efe551', 2); }
  else if (type === 'wire') { for (let i = 0; i < 4; i++) ellipse(-6 + i * 4, 0, 7, 12, null, '#c39567', 2); line(6, 10, 17, 15, gold); }
  else if (type === 'seeds') { path(p => { p.moveTo(-12, -12); p.lineTo(10, -12); p.lineTo(13, 13); p.lineTo(-13, 13); p.closePath(); }, '#9b9670', gold); flower(0, 0, .37, '#e4d6b2'); }
  else if (type === 'key') { c.rotate(.6); circle(0, -8, 7, null, gold, 3); line(0, -1, 0, 16, gold, 3); line(0, 10, 7, 10, gold, 3); line(0, 15, 5, 15, gold, 3); circle(0, -8, 2, '#d4c48c'); }
  else if (type === 'magnet' || type === 'tether') { path(p => { p.moveTo(-10, -10); p.lineTo(-10, 2); p.bezierCurveTo(-10, 17, 10, 17, 10, 2); p.lineTo(10, -10); }, null, '#ae7860', 7); line(-10, -10, -10, -5, '#e1dfbc', 7); line(10, -10, 10, -5, '#e1dfbc', 7); if (type === 'tether') { path(p => { p.moveTo(0, 15); p.bezierCurveTo(20, 14, 24, -13, 5, -17); }, null, '#d8ae73', 1.5); } }
  c.restore(); c = previous;
}
function motes(t, seed = 0) {
  for (let i = 0; i < 34; i++) { const x = (i * 197.3 + seed * 31) % 1160 + 60; const y = (i * 67.4 - t * (1 + i % 3) + 4400) % 320 + 10; circle(x, y, i % 4 ? 1 : 1.7, '#dfd29c77'); }
}
function border() {
  c.strokeStyle = '#b69f6655'; c.lineWidth = 1; c.strokeRect(10, 9, 1260, 422);
  for (const x of [17, 1263]) for (const y of [16, 424]) { circle(x, y, 3, '#b9a16b'); }
  const vignette = c.createRadialGradient(640, 200, 180, 640, 200, 720); vignette.addColorStop(0, 'transparent'); vignette.addColorStop(1, '#061c25b5'); rect(0, 0, 1280, 440, vignette);
}
export function render(canvas, s, view) {
  c = canvas.getContext('2d'); c.clearRect(0, 0, 1280, 720); c.lineCap = 'round'; c.lineJoin = 'round';
  const t = view.fixed ? 12 : view.time; const mode = view.mode;
  c.save();
  if (mode === 'title' || mode === 'ending') {
    c.scale(1.64, 1.64); c.translate(-225, -1);
    if (mode === 'ending') heart(s, t, true); else fernRoom(s, t, true);
    motes(t); c.restore();
    rect(0, 0, 1280, 720, gradient(0, 0, 1250, 0, [[0, '#081e26f7'], [.35, '#0a2327e8'], [.58, '#0a202879'], [1, '#09212b12']]));
    rect(0, 0, 1280, 720, gradient(0, 0, 0, 720, [[0, '#05182033'], [.65, 'transparent'], [1, '#061c28b8']]));
    c.strokeStyle = '#b09c6555'; c.strokeRect(21, 21, 1238, 678);
    if (mode === 'title') { c.save(); c.translate(1000, 664); c.scale(.87, .87); wren(0, 0, t); c.restore(); }
    return;
  }
  c.translate(0, 70);
  ({ entry, fern: fernRoom, orchid, boiler, heart })[s.scene](s, t);
  motes(t, Object.keys(s.flags).length);
  wren(view.walkX || 630, 410, view.walking ? t * 7 : t, view.facing || 1);
  // Small path plaques are also the large clickable exit targets.
  for (const h of hotspots(s).filter(h => h.exit)) {
    rect(h.x, h.y, h.w, h.h, '#102d2bc9', '#9f986266');
    const left = h.x < 100; label(left ? '‹' : '›', left ? h.x + 17 : h.x + h.w - 17, h.y + 33, 25, '#ded2a6');
    const words = h.name.replace('The ', '').split(' '); const mid = h.x + h.w / 2 + (left ? 5 : -5);
    label(words.slice(0, -1).join(' ') || words[0], mid, h.y + 22, 11, '#d8d4b3'); if (words.length > 1) label(words.at(-1), mid, h.y + 38, 11, '#d8d4b3');
  }
  if (view.reveal || view.hover) for (const h of hotspots(s)) {
    if (h.exit || (!view.reveal && view.hover?.id !== h.id)) continue;
    const x = h.x + h.w / 2, y = h.y + h.h / 2;
    circle(x, y, 11, '#d7c38c14', '#e5d5a2aa', 1); circle(x, y, 3, '#e5d5a2');
    if (view.hover?.id === h.id) { arc(x, y, 16, 16, '#ecdeb7', 1, -.5, 1); arc(x, y, 16, 16, '#ecdeb7', 1, 2.6, 4.1); }
  }
  border(); c.restore();
  if (view.fade > 0) rect(0, 70, 1280, 440, `rgba(6,24,29,${view.fade})`);
}
