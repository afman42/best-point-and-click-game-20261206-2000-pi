import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readFile, stat, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { hotspots } from '../game/src/scenes.js';

// QA tooling is external to the shipped, dependency-free game.
if (!process.env.PLAYWRIGHT_MODULE) throw new Error('Set PLAYWRIGHT_MODULE to an installed playwright-core/index.mjs. No installation is needed by the game.');
const { chromium } = await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href);
const server = spawn(process.execPath, ['serve.ts', '--port', '8743'], { stdio: ['ignore', 'pipe', 'pipe'] });
let serverLog = ''; server.stderr.on('data', b => serverLog += b);
let browser;
const errors = [], external = [], requests = [];
try {
  for (let i = 0; i < 60; i++) { try { if ((await fetch('http://127.0.0.1:8743')).ok) break; } catch {} if (i === 59) throw new Error(serverLog || 'Server did not start'); await new Promise(r => setTimeout(r, 100)); }
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  context.on('page', p => { p.on('pageerror', e => errors.push(e.message)); p.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); }); });
  await context.route('**/*', route => {
    const url = route.request().url(); requests.push(url);
    if (!url.startsWith('http://127.0.0.1:8743/') && !url.startsWith('data:')) { external.push(url); return route.abort(); }
    return route.continue();
  });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:8743');
  await page.waitForFunction(() => document.querySelector('#new-game').onclick !== null);
  assert.equal(await page.locator('#continue').isVisible(), false);
  await page.locator('#how-play').click(); assert.match(await page.locator('#modal').innerText(), /Nothing can break/);
  await page.keyboard.press('Escape');
  await page.locator('#new-game').click();
  assert.equal(await page.locator('#room-name').isVisible(), true);
  assert.match(await page.locator('#line').innerText(), /Alder left/);
  await page.locator('#narration').click(); assert.match(await page.locator('#line').innerText(), /Three missing gears/);
  await page.keyboard.press('Space'); assert.equal(await page.locator('#reveal-button').getAttribute('aria-pressed'), 'true');
  await page.keyboard.press('Space');
  const save = () => page.evaluate(() => JSON.parse(localStorage.getItem('clockwork-conservatory.v1')));
  const verb = action => page.locator(`[data-verb="${action}"]`).click();
  async function target(id) { await page.locator('#objects-button').click(); await page.locator(`[data-target="${id}"]`).click(); }
  async function item(id) {
    for (let n = 0; n < 4; n++) {
      if (await page.locator(`[data-item="${id}"]`).count()) { await page.locator(`[data-item="${id}"]`).click(); return; }
      if (await page.locator('#next-items').isEnabled()) await page.locator('#next-items').click();
      else { while (await page.locator('#prev-items').isEnabled()) await page.locator('#prev-items').click(); }
    }
    throw new Error(`Inventory item not found: ${id}`);
  }
  async function use(id, object) { await item(id); await target(object); }
  async function combine(a, b) { await item(a); await item(b); }
  async function go(room) { await target(`exit-${room}`); assert.equal((await save()).scene, room); }
  async function take(id) { await verb('TAKE'); await target(id); assert.ok((await save()).inventory.includes(id), `took ${id}`); }
  // Actual canvas click, coordinate mapping, typewriter and walking path.
  await verb('TAKE');
  const firstSpot = hotspots(await save()).find(h => h.id === 'oil');
  await page.mouse.click(firstSpot.x + firstSpot.w / 2, 70 + firstSpot.y + firstSpot.h / 2);
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('clockwork-conservatory.v1')).inventory.includes('oil'));
  for (const id of ['rag', 'crank', 'wrench']) await take(id);
  await verb('TALK'); await target('owl');
  await page.getByRole('button', { name: 'What happened at midnight?', exact: false }).click();
  await page.getByRole('button', { name: 'Where is Alder now?', exact: false }).click();
  assert.match(await page.locator('#modal').innerText(), /train/);
  await page.keyboard.press('Escape');
  await go('fern'); await target('exit-orchid'); assert.equal((await save()).scene, 'fern');
  for (const id of ['lens', 'wire', 'seeds']) await take(id);
  const beforeInvalid = (await save()).inventory;
  await combine('rag', 'wire'); assert.deepEqual((await save()).inventory, beforeInvalid);
  await combine('rag', 'lens'); assert.ok((await save()).inventory.includes('polishedLens'));
  await go('entry');
  await verb('TALK'); await target('owl');
  await page.getByRole('button', { name: 'I have something for your eye.', exact: false }).click();
  await page.getByRole('button', { name: 'Offer polished lens', exact: false }).click();
  assert.ok((await save()).inventory.includes('key'));
  await go('fern'); await use('key', 'gate'); await go('orchid');
  await verb('TALK'); await target('gardener');
  await page.getByRole('button', { name: 'What would cheer you up?', exact: false }).click();
  await page.getByRole('button', { name: 'Offer moonflower seeds', exact: false }).click();
  assert.ok((await save()).inventory.includes('magnet'));
  await combine('magnet', 'wire'); await use('crank', 'bird'); await take('sunGear');
  await page.locator('#journal-button').click(); assert.match(await page.locator('#modal').innerText(), /FOUR · ONE · THREE/); await page.keyboard.press('Escape');
  await go('fern'); await use('tether', 'pond'); assert.ok((await save()).inventory.includes('tideGear'));
  await page.locator('#hint-button').click(); const firstHint = await page.locator('#modal').innerText();
  await page.getByRole('button', { name: 'A clearer hint, please', exact: false }).click(); assert.notEqual(await page.locator('#modal').innerText(), firstHint);
  await page.keyboard.press('Escape');
  const beforeReload = await save(); await page.reload();
  await page.locator('#continue').click(); assert.equal((await save()).scene, 'fern'); assert.deepEqual((await save()).inventory, beforeReload.inventory);
  await combine('oil', 'wrench'); await go('orchid'); await go('boiler');
  await target('exit-heart'); assert.equal((await save()).scene, 'boiler');
  await take('rootGear').then(() => { throw new Error('Unsafe pickup should fail'); }, async () => { assert.ok(!(await save()).inventory.includes('rootGear')); });
  await use('oiledWrench', 'valve'); await take('rootGear'); await go('heart');
  for (const id of ['sunGear', 'tideGear', 'rootGear']) await use(id, 'heart');
  assert.equal((await save()).installed.length, 3);
  await verb('USE'); await target('heart');
  await page.getByRole('button', { name: 'Wake the Clockheart', exact: false }).click(); assert.match(await page.locator('.modal-note').innerText(), /wrong note/);
  for (const [i, n] of [4, 1, 3].entries()) for (let j = 0; j < n; j++) await page.getByRole('button', { name: `Increase digit ${i + 1}`, exact: true }).click();
  await page.getByRole('button', { name: 'Wake the Clockheart', exact: false }).click();
  assert.equal(await page.locator('#ending').isVisible(), true); assert.equal((await save()).flags.won, true);
  assert.equal(await page.locator('#end-hints').innerText(), '2'); assert.equal(await page.locator('#end-items').innerText(), '15');
  await page.reload(); await page.locator('#continue').click(); assert.equal(await page.locator('#ending').isVisible(), true);
  await page.locator('#play-again').click(); await page.getByRole('button', { name: 'Start a new game', exact: false }).click(); assert.equal((await save()).found.length, 0);
  await page.locator('#mute').click(); assert.equal(await page.locator('#mute').getAttribute('aria-label'), 'Unmute audio'); await page.locator('#mute').click();
  await page.locator('#items').click({ button: 'right' }); assert.equal(await page.locator('[data-verb="TAKE"]').getAttribute('aria-pressed'), 'true');
  await page.locator('#menu-button').click(); await page.getByRole('button', { name: 'Save & return to title', exact: false }).click(); assert.equal(await page.locator('#continue').isVisible(), true);
  // Animation path is exercised in a context without reduced motion.
  const animatedContext = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const animated = await animatedContext.newPage(); animated.on('pageerror', e => errors.push(e.message));
  await animated.goto('http://127.0.0.1:8743'); await animated.locator('#new-game').click();
  await animated.locator('#narration').click();
  const h = hotspots({ scene: 'entry', flags: {} }).find(o => o.id === 'exit-fern');
  await animated.mouse.click(h.x + 65, h.y + 90);
  await animated.waitForFunction(() => document.querySelector('#room-name').textContent === 'The Fern Grotto');
  await animatedContext.close();
  // Pointer hit testing also works when the stage is scaled.
  await page.setViewportSize({ width: 844, height: 390 }); await page.locator('#continue').click();
  await verb('TAKE');
  const wrenchSpot = hotspots(await save()).find(h => h.id === 'wrench');
  const rect = await page.locator('#world').boundingBox();
  await page.mouse.click(rect.x + (wrenchSpot.x + 30) * rect.width / 1280, rect.y + (70 + wrenchSpot.y + 20) * rect.height / 720);
  assert.ok((await save()).inventory.includes('wrench'));
  for (const [width, height] of [[390, 844], [844, 390], [1024, 768], [1920, 1080]]) {
    await page.setViewportSize({ width, height });
    const bounds = await page.locator('#stage').boundingBox();
    assert.ok(bounds.x >= -.5 && bounds.y >= -.5 && bounds.x + bounds.width <= width + .5 && bounds.y + bounds.height <= height + .5, `viewport ${width}×${height}`);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no horizontal overflow');
  }
  const shotContext = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  const shotPage = await shotContext.newPage(); shotPage.on('pageerror', e => errors.push(e.message));
  await mkdir('screenshots', { recursive: true });
  const shotFiles = JSON.parse(await readFile('shots.json', 'utf8'));
  for (const { name, query } of shotFiles) {
    await shotPage.goto(`http://127.0.0.1:8743/${query}`); await shotPage.waitForFunction(() => document.querySelector('#new-game').onclick !== null); await shotPage.evaluate(() => new Promise(requestAnimationFrame));
    const a = await shotPage.screenshot({ type: 'jpeg', quality: 88, path: `screenshots/${name}` });
    await shotPage.reload(); await shotPage.waitForFunction(() => document.querySelector('#new-game').onclick !== null); await shotPage.evaluate(() => new Promise(requestAnimationFrame));
    const b = await shotPage.screenshot({ type: 'jpeg', quality: 88 });
    assert.equal(createHash('sha256').update(a).digest('hex'), createHash('sha256').update(b).digest('hex'), `${name}: deterministic pixels`);
    assert.ok((await stat(`screenshots/${name}`)).size <= 262144, 'image cap');
    console.log(`${name}: ${a.length} bytes, deterministic 1280×720 JPEG`);
  }
  assert.equal(await shotPage.evaluate(() => localStorage.getItem('clockwork-conservatory.v1')), null, 'shot mode never writes saves');
  assert.deepEqual(errors, [], 'no browser errors'); assert.deepEqual(external, [], 'zero external requests');
  console.log(`Browser passed: full UI solution, 2 NPC branches/trades, 3 combinations, gates, wrong code, hints, saves, restart, walking/fades, pointer scaling, 4 viewports, screenshots; ${requests.length} local requests, zero external requests or errors.`);
} catch (error) {
  console.error('Browser diagnostics:', errors, external);
  if (browser) { await mkdir('tests/artifacts', { recursive: true }); const p = browser.contexts()[0]?.pages()[0]; if (p) { await p.screenshot({ path: 'tests/artifacts/failure.png' }); console.error((await p.locator('body').innerText()).slice(0, 2000)); } }
  throw error;
} finally { await browser?.close(); server.kill('SIGTERM'); }
