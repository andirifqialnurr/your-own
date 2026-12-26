import assert from 'node:assert/strict';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { resolve, join } from 'node:path';
import { mkdir, copyFile, writeFile } from 'node:fs/promises';
import { browser } from './browser.mjs';

const host = await browser(process.argv[2], 'today-progress');
const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const index = pathToFileURL(join(root, 'index.html')).href;
const captures = [];
const comparisonEvidence = [];
let page;
let cases = 0;
async function button(text, scope = '#content') {
  await page.run(`{const target=Array.from(document.querySelectorAll('${scope} button')).find(button=>button.textContent===${JSON.stringify(text)});if(!target)throw new Error('Missing button '+${JSON.stringify(text)});target.dataset.testButton='current';}`);
  await page.click('[data-test-button=current]');
  await page.run(`document.querySelector('[data-test-button=current]')?.removeAttribute('data-test-button')`);
}
const close = () => page.key('Escape');
const countToday = () => page.run(`activeModes(today).length`);
async function matrix(modal = false) {
  for (const [width,height] of [[320,568],[390,844],[700,900],[900,800],[1250,900],[844,390]]) {
    await page.size(width,height);
    for (const size of [16,32]) for (const palette of ['warm','zinc']) for (const theme of ['light','dark']) {
      await page.run(`document.documentElement.style.fontSize='${size}px';document.documentElement.dataset.palette='${palette}';document.documentElement.dataset.theme='${theme}';new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))`);
      await page.check(`document.documentElement.scrollWidth<=innerWidth && Array.from(document.querySelectorAll('nav button')).every(button=>button.scrollWidth<=button.clientWidth && button.getBoundingClientRect().height>=48)`);
      if (modal) await page.check(`dialog.scrollWidth<=dialog.clientWidth`);
      if (await page.run(`!$('#progress').hidden && !$('#grid').inert`)) {
        await page.check(`Array.from(document.querySelectorAll('#grid button')).every(button=>button.getBoundingClientRect().width>=48 && button.getBoundingClientRect().height>=48)`);
      }
      cases++;
    }
  }
  await page.run(`document.documentElement.style.fontSize='16px'`);
  await page.set('#palette','warm');
  await page.set('#theme','light');
  await page.size(1250,900);
}
async function capture(name) {
  await page.run(`(async()=>{await document.fonts.ready;const image=new Image();image.src=new URL('../../apps/mobile/test/goldens/catalog_icons_light.png',location.href);await image.decode();scrollTo(0,0);await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));})()`);
  await page.screenshot(name);
  captures.push(name);
}

try {
  page = await host.open(index);
  await page.size(390,844);
  await page.run(`document.fonts.ready.then(()=>true)`);
  const glyphs = `Array.from(document.querySelectorAll('nav i,#today i')).filter(icon=>icon.getClientRects().length).map(icon=>{const css=getComputedStyle(icon);return [icon.className,css.backgroundColor,css.backgroundBlendMode,css.filter,css.mixBlendMode]})`;
  const themeEvidence = [];
  for (const palette of ['warm','zinc']) {
    await page.set('#palette',palette);
    for (const theme of ['light','dark']) {
      await page.media([{name:'prefers-color-scheme',value:theme}]);
      await page.set('#theme',theme);
      const manual = await page.run(glyphs);
      await page.set('#theme','system');
      const system = await page.run(glyphs);
      themeEvidence.push({palette,theme,manual,system});
      if (theme==='dark' && palette==='warm') {
        await capture('system-dark');
        await page.set('#theme','dark');
        await capture('manual-dark');
      }
    }
  }
  await writeFile(join(host.artifacts,'theme-evidence.json'),JSON.stringify(themeEvidence,null,2));
  await page.click('[data-page=progress]');
  await page.size(1250,900);
  await page.until(`!$('#grid').inert`);
  await page.run(`$('#grid [aria-pressed=true]').focus()`);
  await page.size(320,568);
  await page.until(`$('#grid').inert`);
  const focusedAfterResize = await page.run(`document.activeElement.id`);
  await writeFile(join(host.artifacts,'focus-evidence.json'),JSON.stringify({focusedAfterResize}));
  assert.equal(focusedAfterResize,'pick','Compact calendar transfers grid focus to the date field');
  await page.check(`$('#pick').getBoundingClientRect().top>=0 && $('#pick').getBoundingClientRect().bottom<=document.querySelector('nav').getBoundingClientRect().top && $('#pick').value==='2026-10-12'`);
  for (const row of themeEvidence) assert.deepEqual(row.system,row.manual,`${row.palette} System ${row.theme} icon treatment matches explicit theme`);
  await page.size(900,800);
  await page.until(`!$('#grid').inert`);
  await page.run(`$('#grid [aria-pressed=true]').focus();document.documentElement.style.fontSize='32px'`);
  await page.until(`$('#grid').inert`);
  await page.check(`document.activeElement.id==='pick' && $('#pick').getBoundingClientRect().top>=0 && $('#pick').getBoundingClientRect().bottom<=innerHeight && $('#pick').value==='2026-10-12'`);
  await page.run(`document.documentElement.style.fontSize='16px'`);

  await page.click('[data-page=today]');
  await matrix();
  await page.click('#modes');
  await matrix(true);
  await close();
  await page.check(`!dialog.open && document.activeElement.id==='modes'`);
  await page.run(`$('#modes').focus()`);
  await page.key('Enter');
  await page.check(`dialog.open`);
  await button('Read');
  await page.check(`!$('#read-page').hidden && !dialog.open`);
  await page.click('#read-back');
  await page.check(`!$('#today').hidden`);
  await page.media([{name:'prefers-color-scheme',value:'light'},{name:'prefers-reduced-motion',value:'reduce'}]);
  await page.click('#modes');
  await page.check(`getComputedStyle(dialog).animationName==='none'`);
  await close();
  await page.click('#water');
  await page.check(`$('#total').textContent==='950 mL'`);
  await page.click('#edit');
  await page.set('#content input[type=number]','200');
  await page.click('#content .primary');
  await page.check(`$('#total').textContent==='900 mL'`);
  assert.equal(await countToday(),1);
  await page.click('#tasks input');
  assert.equal(await countToday(),2);
  await page.click('#update');
  await page.set('#content input[type=number]','58');
  await page.click('#content button[type=submit]');
  assert.equal(await countToday(),3);
  await page.click('#coffee');
  await button('Log 1 cup');
  assert.equal(await countToday(),3);
  await page.click('#open-read');
  await page.click('#book .history-entry:last-of-type button');
  await button('Delete entry');
  await button('Delete entry');
  assert.equal(await countToday(),2);
  await page.click('[data-page=today]');
  await page.click('#open-intake');
  await page.click('#drinks .drink-row:first-child button');
  await button('Delete entry');
  await button('Delete entry');
  await page.check(`$('#total').textContent==='900 mL' && !$('#coffee-count').textContent`);
  assert.equal(await countToday(),2);
  await page.click('[data-page=today]');
  await page.click('#open-week');
  await page.check(`$('#period').value==='Week' && $('#pick').value==='2026-10-12' && $('#entries').textContent.includes('900 mL')`);
  await page.click('[data-page=progress]');
  for (const period of ['Week','Month']) for (const style of ['Four lines','Shaded squares']) {
    await page.set('#period',period);
    await page.set('#style',style);
    await matrix();
  }
  await page.set('#period','Year');
  await matrix();
  await page.size(390,568);
  await page.set('#filter','Read');
  await page.click('#grid button:nth-child(2)');
  await page.check(`$('#period').value==='Month' && $('#range').textContent==='February 2026' && $('#count').textContent==='0 of 28 days with entries in Read'`);
  const saved = await page.run(`savedYearScroll`);
  await page.click('#back-year');
  await page.check(`$('#period').value==='Year' && $('#filter').value==='Read' && document.activeElement===grid.children[1]`);
  assert.equal(await page.run(`scrollY`),saved);
  await page.set('#period','Month');
  await page.set('#filter','All modes');
  await page.set('#pick','2026-10-11');
  await page.check(`$('#entries').textContent.includes('Waiting to sync')`);
  await page.set('#filter','Read');
  await page.check(`$('#entries').textContent==='No Read entries' && !$('#visual').getClientRects().length`);
  await page.set('#filter','All modes');
  await page.set('#pick','2026-01-01');
  await page.check(`$('#previous').disabled`);
  await page.click('#next');
  await page.check(`$('#range').textContent==='February 2026'`);
  await page.set('#pick','2026-10-12');
  await page.check(`$('#next').disabled`);
  await page.set('#pick','2026-10-13');
  await page.check(`$('#pick').value==='2026-10-12'`);
  await page.key('Escape');
  await page.size(320,568);
  await page.until(`$('#grid').inert`);
  await page.click('#hint');
  await page.check(`$('#dates').open && document.activeElement===list.querySelector('[aria-pressed=true]')`);
  await page.click('#days button[data-day="281"]');
  await page.check(`$('#pick').value==='2026-10-08' && document.activeElement.id==='pick'`);
  await page.size(1250,900);
  await page.until(`!$('#grid').inert`);
  await page.click('#grid [aria-pressed=true]');
  await page.key('ArrowRight');
  await page.check(`$('#pick').value==='2026-10-09' && document.activeElement.dataset.day==='282'`);
  await page.key('ArrowUp');
  await page.check(`$('#pick').value==='2026-10-02'`);
  const history = await page.run(`JSON.stringify(Array.from({length:today},(_,i)=>records(i+1)))`);
  await page.click('[data-page=you]');
  for (let mode=1;mode<=4;mode++) await page.click(`#choices label:nth-child(${mode}) input`);
  await page.click('[data-page=today]');
  await page.check(`$('#modes').textContent==='Choose modes' && !$('#today').innerText.match(/Water|Tasks|Reading|Money/)`);
  await page.click('#modes');
  await page.check(`!$('#you').hidden`);
  await page.click('#choices label:nth-child(2) input');
  await page.click('[data-page=today]');
  await page.check(`$('#today').innerText.includes('Reading') && !$('#today').innerText.match(/Water|Tasks|Money/)`);
  assert.equal(await page.run(`JSON.stringify(Array.from({length:today},(_,i)=>records(i+1)))`),history);

  await page.navigate(`${index}?today-layout=panel`);
  await page.ready();
  await page.size(390,844);
  await page.run(`document.fonts.ready.then(()=>true)`);
  for (const palette of ['zinc','warm']) for (const theme of ['light','dark']) {
    await page.set('#palette',palette);
    await page.set('#theme',theme);
    await capture(`today-${palette}-${theme}`);
    comparisonEvidence.push(await page.run(`({file:'today-${palette}-${theme}.png',width:innerWidth,height:innerHeight,palette:$('#palette').value,theme:$('#theme').value,records:JSON.stringify(Array.from({length:today},(_,i)=>records(i+1)))})`));
  }
  await page.click('[data-page=progress]');
  await page.set('#palette','warm');
  for (const style of ['Four lines','Shaded squares']) for (const theme of ['light','dark']) {
    await page.set('#style',style);
    await page.set('#theme',theme);
    await capture(`progress-${style==='Four lines'?'lines':'squares'}-${theme}`);
    comparisonEvidence.push(await page.run(`({file:'progress-${style==='Four lines'?'lines':'squares'}-${theme}.png',width:innerWidth,height:innerHeight,palette:$('#palette').value,theme:$('#theme').value,marks:$('#style').value,selected:$('#pick').value,records:JSON.stringify(Array.from({length:today},(_,i)=>records(i+1)))})`));
  }
  assert(comparisonEvidence.every(row=>row.records===comparisonEvidence[0].records),'All comparison captures use identical records');
  await writeFile(join(host.artifacts,'comparison-evidence.json'),JSON.stringify(comparisonEvidence,null,2));
  assert.deepEqual(host.errors,[]);
  assert.equal(cases,336);
  if (process.argv.includes('--snapshots')) {
    const destination = join(root,'review');
    await mkdir(destination,{recursive:true});
    for (const name of captures.filter(name=>name.startsWith('today-') || name.startsWith('progress-'))) {
      await copyFile(join(host.artifacts,`${name}.png`),join(destination,`${name}.png`));
    }
  }
  console.log(`PASS: Today/Progress ${cases} layout cases, System themes, keyboard/resize focus, capture/corrections, mode visibility and calendar navigation. Eight same-data comparison screenshots captured.`);
} catch(error) {
  if(page) {
    await writeFile(join(host.artifacts,'failure-state.json'),JSON.stringify(await page.run(`({width:innerWidth,height:innerHeight,root:getComputedStyle(document.documentElement).fontSize,theme:document.documentElement.dataset.theme,palette:document.documentElement.dataset.palette,period:$('#period').value,gridWidth:grid.clientWidth,inert:grid.inert,targets:Array.from(grid.querySelectorAll('button')).slice(0,7).map(button=>({width:button.getBoundingClientRect().width,height:button.getBoundingClientRect().height}))})`),null,2));
    await page.screenshot('failure');
  }
  throw error;
} finally {
  await host.close();
}
