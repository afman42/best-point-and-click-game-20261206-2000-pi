import { createState, ITEMS, ROOMS, GEAR_IDS, interact, combine, travel, hint, objectives, currentPuzzle, dial, serialize, restore, recovered } from './state.js';
import { render, icon } from './art.js';
import { hotspots, hitTest } from './scenes.js';
import { dialogueNode } from './dialogue.js';
import * as audio from './audio.js';
const $ = id => document.getElementById(id);
const canvas = $('world');
const SAVE_KEY = 'clockwork-conservatory.v1';
const params = new URLSearchParams(location.search);
const shot = ['start', 'play', 'end'].includes(params.get('shot')) ? params.get('shot') : null;
let state = createState(); let saved = null;
let mode = 'title', verb = 'LOOK', selected = null, inventoryPage = 0;
let modalKind = null, modalReturnFocus = null, lastToast = 0;
let narration = '', printed = 0, narrationQueue = [];
let lastFrame = 0, lastSave = 0, lastDraw = 0, transition = null, walking = null;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const view = { mode, fixed: !!shot || reduced, time: 0, fade: 0, hover: null, reveal: false, walkX: 630, facing: 1, walking: false };
try { if (!shot) saved = restore(localStorage.getItem(SAVE_KEY)); } catch { /* Storage can be disabled; the game still plays. */ }
function resize() { $('stage').style.transform = `scale(${Math.min(innerWidth / 1280, innerHeight / 720)})`; }
addEventListener('resize', resize); resize();
function announce(text) { $('toast').textContent = text; $('toast').hidden = false; lastToast = performance.now(); }
function persist() {
  if (shot) return;
  try { localStorage.setItem(SAVE_KEY, serialize(state)); saved = restore(serialize(state)); $('save-status').textContent = '✓ Story saved'; }
  catch { $('save-status').textContent = 'Storage unavailable · keep this tab open'; }
}
function setMode(next) {
  mode = next; view.mode = next; $('title').hidden = next !== 'title'; $('game-ui').hidden = next !== 'game'; $('ending').hidden = next !== 'ending';
  $('continue').hidden = !saved; view.hover = null; $('hover-label').hidden = true;
  if (next === 'ending') {
    $('end-time').textContent = formatTime(state.elapsed); $('end-hints').textContent = state.hints; $('end-items').textContent = state.found.length;
  }
}
function formatTime(seconds) { const n = Math.floor(seconds); return `${Math.floor(n / 60).toString().padStart(2, '0')}:${(n % 60).toString().padStart(2, '0')}`; }
function say(text, speaker = 'WREN', queue = []) {
  narration = text; printed = shot || reduced ? text.length : 0; narrationQueue = [...queue];
  $('line').textContent = text.slice(0, Math.floor(printed));
  $('speaker').textContent = speaker; if (speaker === 'WREN') { const i = document.createElement('i'); i.textContent = ' · CLOCKMAKER’S APPRENTICE'; $('speaker').append(i); }
  $('advance').textContent = '▸';
}
function advance() {
  audio.unlock();
  if (printed < narration.length) { printed = narration.length; $('line').textContent = narration; }
  else if (narrationQueue.length) { const [next, ...rest] = narrationQueue; say(next, 'WREN', rest); }
  else { $('advance').textContent = '◇'; }
}
function setVerb(next) {
  verb = next;
  if (next !== 'USE') selected = null;
  refreshInventory(); refreshVerb(); audio.sound('click');
}
function refreshVerb() {
  document.querySelectorAll('[data-verb]').forEach(b => { b.classList.toggle('active', b.dataset.verb === verb); b.setAttribute('aria-pressed', String(b.dataset.verb === verb)); });
  $('selection-status').textContent = selected ? `USE ${ITEMS[selected].name.toUpperCase()} · Click a scene object or a second item` : `${verb} · ${ {LOOK:'What catches your eye?', TAKE:'Something worth keeping?', USE:'Choose an item, or use a mechanism.', TALK:'Everyone has a story.'}[verb]}`;
}
function refreshInventory() {
  if (selected && !state.inventory.includes(selected)) selected = null;
  const pages = Math.max(1, Math.ceil(state.inventory.length / 9)); inventoryPage = Math.min(inventoryPage, pages - 1);
  $('item-count').textContent = state.inventory.length;
  $('page-count').textContent = `${inventoryPage + 1} / ${pages}`;
  $('prev-items').disabled = inventoryPage === 0; $('next-items').disabled = inventoryPage >= pages - 1;
  const container = $('items'); container.replaceChildren();
  const page = state.inventory.slice(inventoryPage * 9, inventoryPage * 9 + 9);
  for (let i = 0; i < 9; i++) {
    const id = page[i]; const button = document.createElement('button'); button.className = 'item' + (id === selected ? ' selected' : '') + (!id ? ' empty' : '');
    if (!id) { button.disabled = true; button.setAttribute('aria-hidden', 'true'); button.textContent = '·'; container.append(button); continue; }
    const item = ITEMS[id]; button.dataset.item = id; button.setAttribute('aria-label', `${item.name}. Select to use; right-click to examine.`); button.setAttribute('aria-pressed', String(selected === id)); button.title = `${item.name} — ${item.text}`;
    const image = document.createElement('canvas'); image.width = 72; image.height = 72; image.setAttribute('aria-hidden', 'true'); icon(image.getContext('2d'), id, 36, 36, 52);
    const text = document.createElement('span'); text.className = 'item-name'; text.textContent = item.name; button.append(image, text);
    button.addEventListener('click', () => {
      audio.unlock();
      if (selected && selected !== id) { const response = combine(state, selected, id); selected = null; handleResult(response); }
      else { selected = selected === id ? null : id; verb = 'USE'; if (selected) say(item.text); refreshInventory(); refreshVerb(); audio.sound('click'); }
    });
    button.addEventListener('contextmenu', e => { e.preventDefault(); examine(id); }); container.append(button);
  }
}
function refreshHUD() {
  $('room-number').textContent = ROOMS[state.scene].roman; $('room-name').textContent = ROOMS[state.scene].name; $('room-subtitle').textContent = ROOMS[state.scene].subtitle;
  const n = recovered(state); $('gear-tracker').querySelector('b').textContent = `${n} / 3`; $('gear-tracker').setAttribute('aria-label', `${n} of 3 heart-gears recovered`);
  const goal = objectives(state).find(o => !o.done); $('objective-line').textContent = goal ? goal.title : 'The garden remembers';
  refreshInventory(); refreshVerb();
}
function handleResult(response) {
  if (response.dialogue) { showDialogue(response.dialogue); return; }
  if (response.dial) { showDial(); return; }
  say(response.text);
  if (response.sound) audio.sound(response.sound);
  if (response.ok) { refreshHUD(); persist(); }
  if (response.won) { closeModal(); setMode('ending'); persist(); $('play-again').focus(); }
}
function startGame(continuing = false) {
  audio.unlock(); closeModal(); state = continuing && saved ? restore(serialize(saved)) : createState();
  selected = null; inventoryPage = 0; verb = 'LOOK'; view.walkX = 630; view.fade = 0; transition = null; walking = null;
  if (state.flags.won) { setMode('ending'); return; }
  setMode('game'); refreshHUD();
  if (!continuing) say('Alder left me the garden for one night. One night… and the Great Clockheart has stopped.', 'WREN', ['Light, water, warmth. Three missing gears. I should talk to Quill and see what I can mend.', 'Click to explore. Choose TAKE for useful objects. Right-click cycles verbs; Space reveals hotspots.']);
  else say('Right where I left it. A little care, one piece at a time.');
  persist(); $('narration').focus();
}
function requestNew() {
  if (saved && !shot) { openModal('restart', 'A fresh beginning', 'TURN THE PAGE'); paragraph('Start a new story? Your saved journey will be replaced.'); actions([['Start a new game', () => startGame(false), 'primary'], ['Keep my story', closeModal]]); }
  else startGame(false);
}
function perform(h, animate = true) {
  if (!h || mode !== 'game' || modalKind || transition || walking) return;
  audio.unlock();
  if (h.exit) {
    const target = h.exit;
    const probe = travel(restore(serialize(state)), target);
    if (!probe.ok) { handleResult(probe); return; }
    const go = () => { handleResult(travel(state, target)); selected = null; view.hover = null; $('hover-label').hidden = true; view.walkX = h.x < 100 ? 1050 : 230; refreshVerb(); };
    if (reduced || !animate) go();
    else transition = { start: performance.now(), go, done: false };
    return;
  }
  const act = () => { const response = interact(state, h.id, verb, selected); if (verb === 'USE') selected = null; handleResult(response); refreshInventory(); refreshVerb(); };
  if (!animate || reduced) { act(); return; }
  const to = Math.max(190, Math.min(1085, h.x + h.w / 2));
  view.facing = to >= view.walkX ? 1 : -1;
  walking = { start: performance.now(), from: view.walkX, to, duration: Math.min(650, Math.max(180, Math.abs(to - view.walkX) * .9)), act };
}
function coords(e) { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * 1280, y: (e.clientY - r.top) / r.height * 720 - 70 }; }
canvas.addEventListener('pointermove', e => {
  if (mode !== 'game' || modalKind) return;
  const p = coords(e), h = hitTest(state, p.x, p.y); view.hover = h;
  canvas.style.cursor = h ? 'pointer' : 'default';
  const tip = $('hover-label'); tip.hidden = !h;
  if (h) { tip.textContent = h.exit ? `GO TO ${h.name.toUpperCase()} →` : `${selected ? `USE ${ITEMS[selected].name} ON` : verb} · ${h.name}`; tip.style.left = `${Math.max(22, Math.min(900, p.x + 18))}px`; tip.style.top = `${Math.max(115, Math.min(462, p.y + 29))}px`; }
});
canvas.addEventListener('pointerleave', () => { view.hover = null; $('hover-label').hidden = true; });
canvas.addEventListener('click', e => {
  if (mode !== 'game' || modalKind) return;
  const p = coords(e); if (p.y < 0 || p.y > 440) return;
  if (printed < narration.length) { advance(); return; }
  const h = hitTest(state, p.x, p.y);
  if (h) perform(h);
  else if (!transition && !walking) { const to = Math.max(180, Math.min(1100, p.x)); view.facing = to > view.walkX ? 1 : -1; walking = { start: performance.now(), from: view.walkX, to, duration: 350, act: () => {} }; }
});
$('stage').addEventListener('contextmenu', e => {
  if (e.target.closest('.item') || modalKind || mode !== 'game') return;
  e.preventDefault(); const verbs = ['LOOK', 'TAKE', 'USE', 'TALK']; setVerb(verbs[(verbs.indexOf(verb) + 1) % 4]); announce(`Action: ${verb}`);
});
function openModal(kind, title, kicker = 'THE CLOCKWORK CONSERVATORY') {
  if (!modalKind) modalReturnFocus = document.activeElement;
  modalKind = kind;
  const el = $('modal'); el.replaceChildren();
  const small = document.createElement('div'); small.className = 'modal-kicker'; small.textContent = kicker;
  const heading = document.createElement('h2'); heading.id = 'modal-title'; heading.textContent = title;
  const close = document.createElement('button'); close.className = 'close'; close.setAttribute('aria-label', 'Close dialog'); close.textContent = '×'; close.onclick = closeModal;
  el.append(small, heading, close); $('overlay').hidden = false;
  $('game-ui').inert = true; $('title').inert = true; $('ending').inert = true;
  el.focus();
}
function paragraph(text, cls = '') { const p = document.createElement('p'); p.textContent = text; p.className = cls; $('modal').append(p); return p; }
function actions(options) {
  const group = document.createElement('div'); group.className = 'modal-actions';
  options.forEach(([text, callback, cls = '']) => { const b = document.createElement('button'); b.textContent = text; b.className = cls; b.onclick = () => { audio.unlock(); audio.sound('click'); callback(); }; group.append(b); }); $('modal').append(group);
}
function closeModal() {
  modalKind = null; $('overlay').hidden = true;
  $('game-ui').inert = false; $('title').inert = false; $('ending').inert = false;
  if (modalReturnFocus?.isConnected && !modalReturnFocus.closest('[hidden]')) modalReturnFocus.focus();
  modalReturnFocus = null;
}
function help() {
  openModal('help', 'A little curiosity goes a long way', 'HOW TO PLAY');
  paragraph('You are Wren, apprentice to clockmaker Alder. Before dawn, restore light, water, and warmth to his mechanical garden. Listen to its inhabitants, collect useful things, and restart the Great Clockheart.');
  const grid = document.createElement('div'); grid.className = 'help-grid';
  for (const [title, text] of [['Explore', 'Click paths to change rooms. Hover over objects for their names. Space or Reveal shows hotspots.'], ['Four ways to wonder', 'Choose LOOK, TAKE, USE or TALK below. Keys 1–4 switch verbs; right-click cycles them.'], ['Make things together', 'Click a satchel item, then another to combine. Click a selected item again to put it away. Right-click or I examines it.'], ['Friends & clues', 'TALK to Quill and Moss. Their choices reveal stories, clues and trades. J opens your journal; H offers progressive hints.'], ['Read at your pace', 'Click the narration to finish typing or advance. Click again on an object when the text is complete.'], ['Your story stays', 'Progress saves after actions. Continue resumes it. Escape opens the menu. M mutes synthesized audio.']]) { const p = document.createElement('p'); const b = document.createElement('b'); b.textContent = title; p.append(b, document.createElement('br'), document.createTextNode(text)); grid.append(p); }
  $('modal').append(grid); paragraph('Nothing can break. Nothing can be lost. Dawn waits for you, and every wrong idea leaves your items safe.', 'help-foot');
  actions([['Let’s begin', closeModal, 'primary']]);
}
function journal() {
  openModal('journal', 'The keeper’s notebook', 'ALDER & WREN · FIELD NOTES');
  paragraph('“Listen to the garden. It tells you what it needs.”');
  let activeSeen = false;
  objectives(state).forEach(o => {
    const el = document.createElement('div'); el.className = 'journal-entry' + (o.done ? ' done' : '');
    const mark = document.createElement('span'); mark.textContent = o.done ? '✓' : !activeSeen ? '◇' : '·';
    const content = document.createElement('div'); const title = document.createElement('h3'); title.textContent = o.title; content.append(title);
    if (o.done) { const note = document.createElement('p'); note.textContent = o.detail; content.append(note); }
    else if (!activeSeen) { const note = document.createElement('p'); note.textContent = 'A little curiosity will lead the way. Ask for a hint if you need one.'; content.append(note); activeSeen = true; }
    el.append(mark, content); $('modal').append(el);
  });
  const box = document.createElement('div'); box.className = 'journal-notes';
  const notes = ['Three heart-gears: light, water, warmth.'];
  if (state.flags.owlTrade) notes.push('Quill’s key opens the grotto’s flower-shaped lock.');
  if (state.flags.gardenerTrade) notes.push('Moss: “A magnet on copper wire brings lost things home.”');
  if (state.flags.code) notes.push('SONGBIRD’S MELODY: FOUR · ONE · THREE.');
  if (state.flags.pressure) notes.push('Warm roots. Happy leaves. The Clockheart passage is safe.');
  notes.push(`${recovered(state)} / 3 gears recovered · ${state.installed.length} / 3 installed · ${formatTime(state.elapsed)} tending the garden`);
  notes.forEach(n => { const p = document.createElement('p'); p.textContent = n; box.append(p); }); $('modal').append(box);
}
function showHint() {
  const text = hint(state); persist();
  openModal('hint', 'A nudge from the garden', 'A LITTLE HELP · NO PENALTY'); paragraph(text);
  const level = document.createElement('div'); level.className = 'hint-level'; level.textContent = `CLUE ${state.hintLevels[currentPuzzle(state)]} OF 3 · ${state.hints} HINT${state.hints === 1 ? '' : 'S'} TAKEN`; $('modal').append(level);
  actions([['A clearer hint, please', showHint], ['I have an idea', closeModal, 'primary']]);
}
function showDialogue(npc, node = 'start') {
  const data = dialogueNode(npc, node); if (!data) { closeModal(); return; }
  openModal('dialogue', npc === 'owl' ? 'Professor Quill' : 'Moss the gardener', data.speaker);
  const portrait = document.createElement('div'); portrait.className = 'dialogue-portrait'; portrait.textContent = npc === 'owl' ? '◉' : '❧'; $('modal').append(portrait);
  paragraph(data.line, 'dialogue-line');
  actions(data.choices.map(([text, next, item]) => [text, () => {
    if (item) { closeModal(); handleResult(interact(state, npc, 'USE', item)); return; }
    if (next === 'end') { closeModal(); say(npc === 'owl' ? 'Quill turns a page with his brass wing. There is still work to do.' : 'Moss hums a patient little tune. I think I know where to look next.'); }
    else showDialogue(npc, next);
  }]));
}
function showDial() {
  openModal('dial', 'Give the garden its heartbeat', 'THE STARTING MELODY'); paragraph('Three gears, turning together. Set the three numbers from the songbird’s chimes.');
  const row = document.createElement('div'); row.className = 'dial-row'; const values = [0, 0, 0];
  for (let i = 0; i < 3; i++) {
    const group = document.createElement('div'); group.className = 'dial-digit';
    const value = document.createElement('strong'); value.textContent = '0'; value.id = `dial-value-${i}`; value.setAttribute('aria-live', 'polite');
    const up = document.createElement('button'); up.textContent = '⌃'; up.setAttribute('aria-label', `Increase digit ${i + 1}`);
    const down = document.createElement('button'); down.textContent = '⌄'; down.setAttribute('aria-label', `Decrease digit ${i + 1}`);
    const change = amount => { values[i] = (values[i] + amount + 10) % 10; value.textContent = values[i]; audio.sound('click'); };
    up.onclick = () => change(1); down.onclick = () => change(-1); group.append(up, value, down); row.append(group);
  }
  $('modal').append(row); const note = paragraph(state.flags.code ? 'Recorded in your journal: FOUR · ONE · THREE' : 'The Orchid Gallery songbird knows the starting melody.', 'modal-note');
  const submit = document.createElement('button'); submit.textContent = 'Wake the Clockheart  ↗'; submit.className = 'primary dial-submit'; submit.onclick = () => { const response = dial(state, values.join('')); if (response.ok) handleResult(response); else { note.textContent = response.text; audio.sound('click'); } }; $('modal').append(submit);
}
function examine(id) {
  openModal('item', ITEMS[id].name, 'A CLOSER LOOK'); paragraph(ITEMS[id].text);
  actions([['Use this item', () => { selected = id; verb = 'USE'; refreshInventory(); refreshVerb(); closeModal(); }, 'primary'], ['Put it away', closeModal]]);
}
function objects() {
  openModal('objects', 'What catches your eye?', `${ROOMS[state.scene].name.toUpperCase()} · ${verb}`);
  paragraph(selected ? `Using ${ITEMS[selected].name}. Select a target.` : `Current action: ${verb}. Use keys 1–4 to change your action after closing this list.`);
  const group = document.createElement('div'); group.className = 'objects-list';
  hotspots(state).forEach(h => { const b = document.createElement('button'); b.textContent = h.name; b.dataset.target = h.id; const action = document.createElement('span'); action.textContent = h.exit ? 'GO →' : verb; b.append(action); b.onclick = () => { closeModal(); perform(h, false); }; group.append(b); }); $('modal').append(group);
}
function menu() {
  openModal('menu', 'A moment in the garden', 'YOUR STORY IS SAFE');
  paragraph(`${ROOMS[state.scene].name}. ${recovered(state)} of 3 heart-gears recovered. Dawn will wait.`);
  actions([['Return to the garden', closeModal, 'primary'], ['How to play', help], ['Keeper’s notebook', journal], ['Save & return to title', () => { persist(); closeModal(); setMode('title'); $('continue').hidden = false; $('continue').focus(); }], ['Start a new story', requestNew, 'danger']]);
}
function reveal() { view.reveal = !view.reveal; $('reveal-button').classList.toggle('active', view.reveal); $('reveal-button').setAttribute('aria-pressed', String(view.reveal)); }
$('new-game').onclick = requestNew; $('continue').onclick = () => startGame(true); $('how-play').onclick = help; $('play-again').onclick = requestNew;
$('narration').onclick = advance; $('journal-button').onclick = journal; $('hint-button').onclick = showHint; $('menu-button').onclick = menu; $('brand').onclick = menu; $('objects-button').onclick = objects; $('reveal-button').onclick = reveal;
$('mute').onclick = () => { audio.unlock(); const muted = audio.toggleMute(); $('mute').textContent = muted ? '×♪' : '♪'; $('mute').setAttribute('aria-label', muted ? 'Unmute audio' : 'Mute audio'); $('mute').title = muted ? 'Unmute audio' : 'Mute audio'; $('mute').setAttribute('aria-pressed', String(muted)); };
$('prev-items').onclick = () => { inventoryPage--; refreshInventory(); }; $('next-items').onclick = () => { inventoryPage++; refreshInventory(); };
document.querySelectorAll('[data-verb]').forEach(b => b.onclick = () => { audio.unlock(); setVerb(b.dataset.verb); });
$('overlay').addEventListener('click', e => { if (e.target === $('overlay')) closeModal(); });
addEventListener('keydown', e => {
  if (modalKind) {
    if (e.key === 'Escape') { e.preventDefault(); closeModal(); return; }
    if (e.key === 'Tab') { const list = [...$('modal').querySelectorAll('button:not(:disabled),[tabindex="0"]')]; const first = list[0], last = list.at(-1); if (e.shiftKey && (document.activeElement === first || document.activeElement === $('modal'))) { e.preventDefault(); last?.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); } }
    return;
  }
  if (mode !== 'game' || e.ctrlKey || e.metaKey || e.altKey) return;
  const key = e.key.toLowerCase();
  if (['1', '2', '3', '4'].includes(key)) setVerb(['LOOK', 'TAKE', 'USE', 'TALK'][Number(key) - 1]);
  if (key === 'j') journal(); if (key === 'h') showHint(); if (key === 'o') objects(); if (key === 'm') $('mute').click();
  if (key === 'i' && selected) examine(selected);
  if (key === 'escape') { if (selected) { selected = null; refreshInventory(); refreshVerb(); } else menu(); }
  if (key === ' ') { e.preventDefault(); reveal(); }
});
addEventListener('pagehide', () => { if (mode !== 'title') persist(); });
// Deterministic review scenes use isolated, handcrafted states and never touch a player's save.
if (shot === 'play') {
  state.scene = 'orchid'; state.elapsed = 387;
  state.inventory = ['oil', 'wrench', 'rag', 'crank', 'wire', 'seeds', 'key', 'sunGear'];
  state.found = [...state.inventory, 'lens', 'polishedLens'];
  state.flags = { oilTaken: true, wrenchTaken: true, ragTaken: true, crankTaken: true, lensTaken: true, wireTaken: true, seedsTaken: true, owlTrade: true, gate: true, bird: true, code: true, sunTaken: true };
  setMode('game'); refreshHUD(); view.walkX = 690;
  say('Four notes. One note. Three notes. The songbird’s melody… I should write that down.');
} else if (shot === 'end') {
  state.scene = 'heart'; state.elapsed = 763; state.found = Object.keys(ITEMS); state.installed = [...GEAR_IDS]; state.flags.won = true; setMode('ending');
} else setMode('title');
const portrait = $('portrait').getContext('2d');
portrait.fillStyle = '#173c37'; portrait.fillRect(0, 0, 54, 60); portrait.fillStyle = '#668a71'; portrait.beginPath(); portrait.ellipse(27, 66, 21, 30, 0, 0, Math.PI * 2); portrait.fill(); portrait.fillStyle = '#ddb98c'; portrait.beginPath(); portrait.ellipse(28, 29, 11, 15, 0, 0, Math.PI * 2); portrait.fill(); portrait.fillStyle = '#493e2c'; portrait.beginPath(); portrait.arc(27, 23, 13, Math.PI, Math.PI * 2); portrait.fill(); portrait.fillRect(15, 22, 5, 20); portrait.fillStyle = '#6c8664'; portrait.fillRect(9, 17, 36, 5); portrait.fillRect(16, 6, 21, 12); portrait.fillStyle = '#bd9e61'; portrait.fillRect(16, 14, 21, 3); portrait.fillStyle = '#cd945c'; portrait.fillRect(17, 43, 22, 5); portrait.fillStyle = '#2c4034'; portrait.fillRect(31, 27, 2, 3);
function frame(now) {
  const dt = lastFrame ? Math.min((now - lastFrame) / 1000, .1) : 0; lastFrame = now;
  if (!shot && !document.hidden) {
    view.time = now / 1000;
    if (mode === 'game' && !modalKind) state.elapsed += dt;
    if (printed < narration.length) { printed = Math.min(narration.length, printed + dt * 62); $('line').textContent = narration.slice(0, Math.floor(printed)); }
    if (mode === 'game' && now - lastSave > 7000) { persist(); lastSave = now; }
    if (walking) { const p = Math.min(1, (now - walking.start) / walking.duration); view.walkX = walking.from + (walking.to - walking.from) * (p * p * (3 - 2 * p)); view.walking = true; if (p >= 1) { const act = walking.act; walking = null; view.walking = false; act(); } }
    if (transition) { const p = Math.min(1, (now - transition.start) / 650); view.fade = Math.sin(p * Math.PI) ** .75; if (p >= .5 && !transition.done) { transition.done = true; transition.go(); } if (p >= 1) { transition = null; view.fade = 0; } }
  }
  if (now - lastDraw >= 32 || shot) { render(canvas, state, view); lastDraw = now; }
  if (!$('toast').hidden && now - lastToast > 2400) $('toast').hidden = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
