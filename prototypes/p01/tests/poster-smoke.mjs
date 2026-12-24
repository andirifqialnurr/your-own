import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const executable = process.argv[2];
if (!executable) throw new Error('Pass an installed Chromium headless executable. No browser will be installed.');
const artifacts = await mkdtemp(join(tmpdir(), 'your-own-p07-'));
console.log(`Artifacts: ${artifacts}`);
const downloadPath = join(artifacts, 'downloads');
await mkdir(downloadPath);
const chrome = spawn(executable, ['--remote-debugging-pipe', '--no-first-run', '--disable-background-networking', `--user-data-dir=${join(artifacts, 'profile')}`], { stdio: ['ignore', 'ignore', 'pipe', 'pipe', 'pipe'] });
const pending = new Map();
const errors = [];
const downloadEvents = [];
let stderr = '';
let sequence = 0;
let sessionId;
let buffer = '';
chrome.stderr.setEncoding('utf8');
chrome.stderr.on('data', chunk => { stderr += chunk; });
chrome.stdio[4].setEncoding('utf8');
chrome.stdio[4].on('data', chunk => {
  buffer += chunk;
  let end;
  while ((end = buffer.indexOf('\0')) >= 0) {
    const message = JSON.parse(buffer.slice(0, end));
    buffer = buffer.slice(end + 1);
    if (message.id) pending.get(message.id)?.(message);
    if (message.method?.includes('download')) downloadEvents.push(message);
    if (message.method === 'Runtime.exceptionThrown' || (message.method === 'Log.entryAdded' && message.params.entry.level === 'error')) errors.push(message.params);
  }
});
function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++sequence;
    const timeout = setTimeout(() => { pending.delete(id); reject(new Error(`${method} timed out`)); }, 10000);
    pending.set(id, message => {
      pending.delete(id);
      clearTimeout(timeout);
      if (message.error) reject(new Error(JSON.stringify(message.error)));
      else resolve(message.result);
    });
    chrome.stdio[3].write(`${JSON.stringify({ id, method, params, sessionId })}\0`);
  });
}
async function run(expression) {
  const response = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true, userGesture: true });
  if (response.exceptionDetails) throw new Error(response.exceptionDetails.exception?.description || response.exceptionDetails.text);
  return response.result.value;
}
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const check = async expression => assert.equal(await run(expression), true, expression);
let lastDownload = 0;
async function paceDownload() {
  await wait(Math.max(0, 1100 - (Date.now() - lastDownload)));
  lastDownload = Date.now();
}
async function click(selector) {
  if (selector.startsWith('.poster-downloads')) await paceDownload();
  const point = await run(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); el.scrollIntoView({ block: 'center' }); const rect = el.getBoundingClientRect(); return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }; })()`);
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', clickCount: 1, ...point });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', button: 'left', clickCount: 1, ...point });
}
const set = (selector, value) => run(`{ const el = document.querySelector(${JSON.stringify(selector)}); el.value = ${JSON.stringify(value)}; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }`);
const save = () => run(`$('#dialog-form').requestSubmit()`);
async function key(value) {
  const event = { key: value, code: value === ' ' ? 'Space' : value, windowsVirtualKeyCode: { Tab: 9, Enter: 13, Escape: 27, ' ': 32 }[value] };
  await send('Input.dispatchKeyEvent', { ...event, type: 'keyDown' });
  await send('Input.dispatchKeyEvent', { ...event, type: 'keyUp' });
}
const size = (width, height) => send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
async function until(expression) {
  for (let attempt = 0; attempt < 100; attempt++) {
    if (await run(expression)) return;
    await wait(30);
  }
  throw new Error(`Not reached: ${expression}`);
}
async function prepare() {
  await click('#prepare-poster');
  await until(`!$('#prepare-poster').disabled`);
}
let downloadNumber = 0;
async function downloaded(name) {
  for (let attempt = 0; attempt < 100; attempt++) {
    try { return await readFile(join(downloadPath, name)); } catch { await wait(30); }
  }
  throw new Error(`Download not received: ${name}`);
}
async function png() {
  const name = `preview-${++downloadNumber}.png`;
  await paceDownload();
  await run(`{ const link = document.createElement('a'); link.href = $('#poster-preview img').src; link.download = '${name}'; document.body.append(link); link.click(); link.remove(); }`);
  return (await downloaded(name)).toString('base64');
}
async function pngFromDialog() {
  return (await downloaded('your-own-p07.png')).toString('base64');
}
async function screenshot(name) {
  await wait(200);
  const capture = await send('Page.captureScreenshot');
  await writeFile(join(artifacts, `${name}.png`), Buffer.from(capture.data, 'base64'));
}
async function openComposer() {
  await click('[data-page=progress]');
  await click('#create-poster');
}
async function downloads() {
  await click('#export-poster');
  await check(`dialog.open && $('#title').textContent === 'Export privately'`);
  const files = [];
  for (let index = 1; index <= 3; index++) {
    const name = await run(`document.querySelector('.poster-downloads a:nth-child(${index})').download`);
    try { await unlink(join(downloadPath, name)); } catch (error) { if (error.code !== 'ENOENT') throw error; }
    await click(`.poster-downloads a:nth-child(${index})`);
    let content;
    try { content = await downloaded(name); } catch (error) {
      await screenshot('download-failure');
      await writeFile(join(artifacts, 'download-dom.json'), JSON.stringify(await run(`Array.from(document.querySelectorAll('.poster-downloads a')).map(el => ({text:el.textContent, rect:el.getBoundingClientRect().toJSON(), at:document.elementFromPoint(el.getBoundingClientRect().x+20, el.getBoundingClientRect().y+20)?.outerHTML}))`), null, 2));
      throw error;
    }
    if (index > 1) files.push({ name, content: content.toString('utf8') });
  }
  return files;
}

try {
  await send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath, eventsEnabled: true });
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  sessionId = (await send('Target.attachToTarget', { targetId, flatten: true })).sessionId;
  await send('Runtime.enable');
  await send('Log.enable');
  await send('Page.enable');
  await size(1250, 900);
  const index = resolve(fileURLToPath(new URL('..', import.meta.url)), 'index.html');
  await send('Page.navigate', { url: pathToFileURL(index).href });
  await until(`typeof posterRenderer !== 'undefined' && document.fonts.check('600 16px "DM Sans"')`);
  await openComposer();
  await prepare();
  await check(`!$('#poster-preview img') && $('#poster-status').textContent.includes('Choose the fields')`);
  await click('#poster-options details:nth-child(2) summary');
  await run(`$('#poster-options details:nth-child(2) input').focus()`);
  await key(' ');
  await check(`$('#poster-options details:nth-child(2) input').checked`);
  await key('Tab');
  await prepare();
  await check(`$('#poster-preview img').naturalWidth === 1080 && $('#poster-preview img').naturalHeight === 1350`);
  await check(`$('#poster-text').textContent.includes('Pages advanced: 32') && !$('#poster-text').textContent.includes('Intake')`);
  const initial = await png();
  await writeFile(join(artifacts, 'recap.png'), Buffer.from(initial, 'base64'));
  await run(`globalThis.originalIntake = posterSources.get('Intake'); globalThis.originalMoney = posterSources.get('Money'); posterSources.set('Intake', request => ({ ...originalIntake(request), fields: [{ id: 'water', label: 'Secret marker', value: '999999' }], days: [] })); posterSources.set('Money', request => ({ ...originalMoney(request), fields: [{ id: 'days', label: 'Other Money marker', value: '888888' }], days: [{ day: '2026-10-07', fields: ['days'] }] })); render();`);
  await prepare();
  assert.equal(await png(), initial, 'Unselected Intake and Money data must not change a newly rendered PNG');
  await run(`globalThis.originalRead = posterSources.get('Read'); posterSources.set('Read', request => ({ ...originalRead(request), days: [{ day: '2026-10-06', fields: ['pages'] }] })); render();`);
  await prepare();
  assert.equal(await png(), initial, 'With dates omitted, identical totals must keep identical newly rendered PNGs');
  await click('#poster-graphic');
  await prepare();
  await check(`$('#poster-text').textContent.includes('Dates of activity') && !$('#poster-text').textContent.includes('2026-10-07')`);
  const datedImage = await png();
  await writeFile(join(artifacts, 'recap-dates.png'), Buffer.from(datedImage, 'base64'));
  await click('#save-poster');
  await run(`posterSources.set('Read', request => { const result = originalRead(request); result.fields[0].value = '33'; return result; }); render();`);
  await check(`!$('#poster-preview img') && $('#poster-text').textContent === '' && $('#poster-review').hidden`);
  await click('#poster-snapshots button');
  await check(`$('#content img').alt.includes('Pages advanced: 32') && !$('#content img').alt.includes('33')`);
  await click('#content button');
  await click('.poster-downloads a:first-child');
  assert.equal(await pngFromDialog(), datedImage, 'Saved export must retain the original pixels');
  await key('Escape');
  await until(`!dialog.open`);
  await run(`posterSources.set('Read', originalRead); posterSources.set('Intake', originalIntake); posterSources.set('Money', originalMoney); render();`);
  await click('#poster-graphic');
  await set('#poster-author', 'A sample author');
  await set('#poster-reflection', 'Returning to my reading notes this week.');
  await click('#poster-render-test summary');
  await click('#poster-fail');
  await prepare();
  await check(`$('#poster-status').textContent.includes('Sample preview failure') && $('#poster-author').value === 'A sample author'`);
  await prepare();
  await check(`!!$('#poster-preview img')`);
  const light = await png();
  await set('#theme', 'dark');
  await set('#palette', 'zinc');
  assert.equal(await png(), light, 'App palette and theme cannot recolor a prepared poster');
  await set('#poster-theme', 'dark');
  await prepare();
  assert.notEqual(await png(), light, 'Explicit poster variant must change pixels');
  await set('#poster-kind', 'entry');
  await prepare();
  await check(`$('#poster-text').textContent.includes('The Wind in the Willows') && !$('#poster-text').textContent.includes('Current page')`);
  await writeFile(join(artifacts, 'entry.png'), Buffer.from(await png(), 'base64'));
  await set('#poster-kind', 'plan');
  await prepare();
  await check(`$('#poster-options').textContent.includes('No monthly plan') && !$('#poster-preview img')`);
  await click('#poster-options button');
  await click('#edit-plan');
  await set('#content label:nth-of-type(1) input', '1000000');
  await set('#content label:nth-of-type(2) input', '300000');
  await set('#content label:nth-of-type(3) input', '100000');
  await set('#content label:nth-of-type(6) input', '200000');
  await save();
  await openComposer();
  await set('#poster-reflection', '');
  await prepare();
  await check(`$('#poster-text').textContent.includes('Food: 50.0%') && $('#poster-text').textContent.includes('Planned savings: 33.3%')`);
  await click('#poster-options input:nth-child(1)');
  await prepare();
  const planText = await run(`$('#poster-text').textContent`);
  assert(!planText.includes('Rp') && !planText.includes('300000') && !planText.includes('1000000'));
  await writeFile(join(artifacts, 'plan.png'), Buffer.from(await png(), 'base64'));
  await set('#poster-basis', 'selected');
  await prepare();
  await check(`$('#poster-text').textContent.includes('selected allocations only')`);
  const files = await downloads();
  const snapshot = JSON.parse(files[1].content);
  assert.equal(snapshot.template, 'p07-plan-v1');
  assert(!files.some(file => /1000000|300000|200000|Rp|Cash|Bank/.test(file.content)));
  await writeFile(join(artifacts, 'selected-snapshot.json'), files[1].content);
  await writeFile(join(artifacts, 'accessible.txt'), files[0].content);
  await check(`Array.from(document.querySelectorAll('.poster-downloads a')).every(link => link.download.startsWith('your-own-p07.'))`);
  await key('Escape');
  await until(`!dialog.open`);
  await check(`document.activeElement.id === 'export-poster'`);

  for (const composition of ['entry', 'recap', 'plan']) {
    await set('#poster-kind', composition);
    await prepare();
    for (const [width, height] of [[320, 568], [390, 844], [700, 900], [900, 800], [1250, 900], [844, 390]]) {
      await size(width, height);
      for (const textSize of [16, 32]) for (const palette of ['warm', 'zinc']) for (const theme of ['light', 'dark']) {
        await run(`document.documentElement.style.fontSize = '${textSize}px'; document.documentElement.dataset.palette = '${palette}'; document.documentElement.dataset.theme = '${theme}';`);
        await check(`document.documentElement.scrollWidth <= innerWidth && $('#poster-preview img').naturalWidth === 1080`);
      }
    }
  }
  await size(390, 844);
  await run(`document.documentElement.style.fontSize = '16px'; document.documentElement.dataset.palette = 'warm'; document.documentElement.dataset.theme = 'light'; $('#poster-page').scrollIntoView({block: 'start'});`);
  await screenshot('composer-phone');
  await size(1250, 900);
  await screenshot('composer-wide');
  for (const palette of ['warm', 'zinc']) for (const theme of ['light', 'dark']) {
    await set('#poster-palette', palette);
    await set('#poster-theme', theme);
    await prepare();
    await check(`$('#poster-preview img').naturalHeight === 1350`);
  }
  await set('#poster-kind', 'recap');
  await set('#poster-period', 'month');
  await set('#poster-date', '2026-10');
  await prepare();
  await check(`$('#poster-text').textContent.includes('Monthly recap')`);
  await set('#poster-period', 'day');
  await set('#poster-date', '2026-01-02');
  await prepare();
  await check(`$('#poster-status').textContent.includes('No entries support') && !$('#poster-preview img')`);
  await set('#poster-period', 'week');
  await set('#poster-date', '2026-10-12');
  await run(`globalThis.realImage = posterRenderer.image; posterRenderer.image = async value => { await new Promise(resolve => { globalThis.releaseRender = resolve; }); return realImage(value); };`);
  await click('#prepare-poster');
  await check(`$('#prepare-poster').disabled && $('#poster-preview').getAttribute('aria-busy') === 'true'`);
  await set('#poster-reflection', 'Changed while preparing');
  await run(`releaseRender(); posterRenderer.image = realImage;`);
  await wait(300);
  await check(`!$('#poster-preview img') && !$('#prepare-poster').disabled`);
  await prepare();
  await check(`$('#poster-text').textContent.includes('Changed while preparing')`);
  await click('#export-poster');
  await run(`posterSources.set('Read', request => { const result = originalRead(request); result.fields[0].value = '33'; return result; }); render();`);
  await until(`!dialog.open`);
  await check(`!$('#poster-preview img') && !$('.poster-downloads')`);
  await run(`posterSources.set('Read', originalRead); render();`);
  await prepare();
  await click('#export-poster');
  await key('Escape');
  await until(`!dialog.open`);
  await click('[data-page=today]');
  await click('#update');
  await set('#content input', '55');
  await run(`posterSources.set('Read', request => { const result = originalRead(request); result.fields[0].value = '34'; return result; }); render();`);
  await check(`dialog.open && $('#content input').value === '55'`);
  await key('Escape');
  await until(`!dialog.open`);
  await run(`posterSources.set('Read', originalRead); render();`);
  await openComposer();
  await click('#poster-snapshots button:last-child');
  await check(`$('#poster-saved').hidden`);
  await click('#poster-back');
  await check(`!$('#progress').hidden`);

  await click('[data-page=today]');
  await click('#toggle');
  await save();
  await run(`globalThis.actualNow = performance.now.bind(performance); performance.now = () => actualNow() + 2000;`);
  await click('#finish');
  await click('#content button');
  await run(`performance.now = actualNow;`);
  await click('#tasks input');
  await openComposer();
  await set('#poster-kind', 'entry');
  const sessionKey = await run(`Array.from(document.querySelectorAll('#poster-options option')).find(option => option.textContent.startsWith('Focus') && option.textContent.includes('Interrupted')).value`);
  await set('#poster-options select', sessionKey);
  await prepare();
  await check(`$('#poster-text').textContent.includes('Focused time: 0 min 2 s') && $('#poster-text').textContent.includes('Interrupted')`);
  const taskKey = await run(`Array.from(document.querySelectorAll('#poster-options option')).find(option => option.textContent.includes('Completed task')).value`);
  await set('#poster-options select', taskKey);
  await prepare();
  await check(`$('#poster-text').textContent.includes('Completed tasks: 1') && !$('#poster-text').textContent.includes('Review chapter notes')`);
  await click('#poster-options label:last-child input');
  await prepare();
  await check(`$('#poster-text').textContent.includes('Review chapter notes')`);
  await run(`tasks[0].title = 'Renamed sample task'; render();`);
  await check(`!$('#poster-preview img')`);
  await click('[data-page=today]');
  await click('#modes');
  await click('#content button:nth-child(4)');
  await click('#add-goal');
  await set('#content label:nth-of-type(1) input', 'Private goal name');
  await set('#content label:nth-of-type(2) input', '1000000');
  await save();
  await click('#goals-list button');
  await set('#content label:nth-of-type(2) input', '200000');
  await save();
  await openComposer();
  const savingsKey = await run(`Array.from(document.querySelectorAll('#poster-options option')).find(option => option.textContent.startsWith('Money')).value`);
  await set('#poster-options select', savingsKey);
  await prepare();
  await check(`$('#poster-text').textContent.includes('20.0%') && !$('#poster-text').textContent.includes('Private goal name')`);
  const savingsFiles = await downloads();
  for (const file of savingsFiles) assert(!/1000000|200000|Rp|Private goal name|Cash|Bank/.test(file.content));
  const savingsPng = Buffer.from(await pngFromDialog(), 'base64');
  await writeFile(join(artifacts, 'savings.png'), savingsPng);
  await key('Escape');
  await until(`!dialog.open`);
  await run(`globalThis.overflowRejected = false;`);
  await run(`posterRenderer.image({ schema: 'test', palette: 'warm', variant: 'light', kind: 'entry', period: '12 October 2026', heading: 'Reading update', author: 'Sample author', rows: [{label:'Pages advanced',value:'18'}, {label:'Book title',value:'Long sample title '.repeat(70)}] }).catch(() => { globalThis.overflowRejected = true; })`);
  await check(`overflowRejected`);

  const pngBytes = Buffer.from(initial, 'base64');
  assert.equal(pngBytes.readUInt32BE(16), 1080);
  assert.equal(pngBytes.readUInt32BE(20), 1350);
  const chunks = [];
  for (let offset = 8; offset < pngBytes.length;) {
    const length = pngBytes.readUInt32BE(offset);
    chunks.push(pngBytes.toString('ascii', offset + 4, offset + 8));
    offset += length + 12;
  }
  assert(!chunks.some(type => ['tEXt', 'iTXt', 'zTXt', 'eXIf'].includes(type)));
  assert.deepEqual(errors, []);
  console.log('PASS: P07 projection privacy, fixed PNG, variants, selections, snapshots, retry, keyboard and 144 layout combinations.');
  console.log(`Artifacts: ${artifacts}`);
} finally {
  await writeFile(join(artifacts, 'browser-stderr.txt'), stderr);
  await writeFile(join(artifacts, 'browser-errors.json'), JSON.stringify(errors, null, 2));
  await writeFile(join(artifacts, 'downloads.json'), JSON.stringify(downloadEvents, null, 2));
  chrome.kill();
}
