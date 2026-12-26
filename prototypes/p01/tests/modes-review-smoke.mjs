import assert from 'node:assert/strict';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { resolve, join } from 'node:path';
import { mkdir, writeFile, copyFile } from 'node:fs/promises';
import { browser } from './browser.mjs';

const host=await browser(process.argv[2],'modes-review');
const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
const index=pathToFileURL(join(root,'index.html')).href;
const captures=[];
let page;
let cases=0;
async function button(text,scope='#content') {
  await page.run(`{const target=Array.from(document.querySelectorAll('${scope} button')).find(button=>button.textContent===${JSON.stringify(text)});if(!target)throw new Error('Missing button '+${JSON.stringify(text)});target.dataset.testButton='current';}`);
  await page.click('[data-test-button=current]');
  await page.run(`document.querySelector('[data-test-button=current]')?.removeAttribute('data-test-button')`);
}
async function field(label,value) {
  await page.run(`{const parent=Array.from(document.querySelectorAll('#content label')).find(label=>label.firstChild.textContent.trim()===${JSON.stringify(label)});if(!parent)throw new Error('Missing field '+${JSON.stringify(label)});parent.querySelector('input,select').dataset.testField='current';}`);
  await page.set('[data-test-field=current]',value);
  await page.run(`document.querySelector('[data-test-field=current]')?.removeAttribute('data-test-field')`);
}
const save=()=>page.click('#content .primary');
const close=()=>page.key('Escape');
const advance=ms=>page.run(`testClockOffset+=${ms}`);
const clockSeconds=()=>page.run(`$('#clock').textContent.split(':').reduce((minutes,part)=>minutes*60+Number(part),0)`);
async function openMode(name) {
  await page.click('[data-page=today]');
  await page.click('#modes');
  await button(name);
}
async function discard() {
  await page.click('#finish');
  await button('Discard session');
  await button('Discard session');
}
async function matrix(modal=false) {
  for(const [width,height] of [[320,568],[390,844],[700,900],[900,800],[1250,900],[844,390]]) {
    await page.size(width,height);
    for(const size of [16,32]) for(const palette of ['warm','zinc']) for(const theme of ['light','dark']) {
      await page.run(`document.documentElement.style.fontSize='${size}px';document.documentElement.dataset.palette='${palette}';document.documentElement.dataset.theme='${theme}';new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))`);
      await page.check(`document.documentElement.scrollWidth<=innerWidth && Array.from(document.querySelectorAll('nav button')).every(button=>button.scrollWidth<=button.clientWidth && button.getBoundingClientRect().height>=48)`);
      if(modal) await page.check(`dialog.scrollWidth<=dialog.clientWidth`);
      else await page.check(`Array.from(document.querySelectorAll('main > section:not([hidden]) button')).filter(button=>button.getClientRects().length).every(button=>button.getBoundingClientRect().width>=48 && button.getBoundingClientRect().height>=48)`);
      cases++;
    }
  }
  await page.run(`document.documentElement.style.fontSize='16px'`);
  await page.set('#palette','warm');
  await page.set('#theme','light');
  await page.size(1250,900);
}
async function screenshot(name,width=390,height=844,theme='light') {
  await page.size(width,height);
  await page.set('#palette','warm');
  await page.set('#theme',theme);
  await page.movePointer(0,0);
  await page.run(`(async()=>{await document.fonts.ready;const image=new Image();image.src=new URL('../../apps/mobile/test/goldens/catalog_icons_light.png',location.href);await image.decode();scrollTo(0,0);await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));})()`);
  await page.screenshot(name);
  captures.push(name);
}
async function reload(layout='quiet') {
  await page.navigate(`${index}?today-layout=${layout}`);
  await page.ready();
  await page.size(1250,900);
}

try {
  page=await host.open(index);
  await page.check(`document.documentElement.dataset.todayLayout==='quiet'`);
  await page.navigate(`${index}?today-layout=panel`);
  await page.ready();
  await page.check(`document.documentElement.dataset.todayLayout==='panel'`);
  await page.navigate(`${index}?today-layout=quiet`);
  await page.ready();
  await page.check(`document.documentElement.dataset.todayLayout==='quiet'`);
  await page.size(1250,900);
  await page.run(`globalThis.testClockOffset=0;const original=performance.now.bind(performance);Object.defineProperty(performance,'now',{value:()=>original()+testClockOffset,configurable:true})`);
  await openMode('Focus');
  await page.click('#task-list .task-start');
  await field('Timer','Stopwatch');
  await save();
  await advance(2500);
  await page.click('#toggle');
  const paused=await page.run(`$('#clock').textContent`);
  await advance(10000);
  await page.check(`$('#clock').textContent===${JSON.stringify(paused)} && $('#toggle').textContent==='Resume'`);
  const beforeResume=await clockSeconds();
  await page.click('#toggle');
  await advance(1100);
  await page.click('#toggle');
  assert(await clockSeconds()>beforeResume,'Resume continues the same stopwatch');
  await page.click('[data-page=you]');
  await page.click('#choices label:first-child input');
  await page.click('[data-page=today]');
  await page.check(`!$('#timer').hidden && $('#toggle').textContent==='Resume' && !$('#attached').textContent && !$('#today').innerText.includes('Review chapter notes') && !$('#today').innerText.includes('Study')`);
  await page.click('[data-page=you]');
  await page.click('#choices label:first-child input');
  await page.click('[data-page=today]');
  await page.check(`$('#attached').textContent.includes('Review chapter notes')`);
  await matrix();
  await openMode('Focus');
  await matrix();
  await page.click('#new-task');
  await field('Title','Draft task');
  await field('Private note (optional)','Draft task note');
  await matrix(true);
  await page.check(`Array.from(document.querySelectorAll('#content input')).some(input=>input.value==='Draft task note')`);
  await close();
  await discard();
  await page.check(`completed===0 && sessions===0`);
  for(let interval=1;interval<=4;interval++) {
    await page.click('#toggle');
    if(interval===1) {
      await page.check(`Array.from(document.querySelectorAll('#content input[type=number]')).map(input=>input.value).join(',')==='25,5,15'`);
      await field('Focus (minutes)','1');
    }
    await save();
    if(interval===1) {
      await page.click('[data-page=today]');
      await page.click('#update');
      await field('Current page','57');
      await advance(60001);
      await page.until(`sessions===1`);
      await page.check(`dialog.open && document.activeElement===document.querySelector('#content input[type=number]') && $('#content input[type=number]').value==='57' && $('#toggle').textContent==='Start focus'`);
      await close();
    } else {
      await advance(60001);
      await page.until(`sessions===${interval}`);
    }
    await page.check(`completed===${interval*60} && !$('#rest').hidden && $('#toggle').textContent==='Start focus'`);
    if(interval===1 || interval===4) {
      await page.check(`$('#rest').textContent.includes('${interval===1?'short':'long'}')`);
      await page.click('#rest');
      await advance(10000);
      await page.click('#finish');
      await page.check(`completed===${interval*60} && sessions===${interval} && $('#phase').textContent==='Break ended'`);
    }
  }
  await openMode('Focus');
  await page.click('#toggle');
  await field('Timer','Stopwatch');
  await save();
  await advance(3500);
  await page.click('#toggle');
  const stopwatchSeconds=await clockSeconds();
  await advance(10000);
  await page.click('#finish');
  await button('Save session');
  await page.check(`sessions===5 && completed===${240+stopwatchSeconds}`);
  await page.click('#session-list summary');
  await page.click('#history > div:first-child button');
  await page.check(`!document.querySelector('#content input[type=number]')`);
  await field('Private note (optional)','Private focus memo');
  await save();
  await page.check(`$('#history').textContent.includes('Private focus memo') && !records(today).Focus.includes('Private focus memo')`);
  await page.click('#history > div:first-child button');
  await button('Delete session');
  await button('Delete session');
  await page.check(`sessions===4 && completed===240`);
  await page.click('#toggle');
  await save();
  await advance(5500);
  await page.click('#toggle');
  const interruptedSeconds=60-await clockSeconds();
  await page.click('#finish');
  await button('Save interrupted session');
  await page.check(`sessions===4 && completed===${240+interruptedSeconds} && $('#history > div:first-child').textContent.includes('Interrupted')`);
  await page.click('#history > div:first-child button');
  await button('Delete session');
  await button('Delete session');
  await page.check(`completed===240`);
  await page.click('#new-task');
  await field('Title','Sample task');
  await field('Due date (optional)','2026-10-13');
  await field('Private note (optional)','Private task memo');
  await page.click('#content input[type=checkbox]');
  await save();
  await page.set('#task-filter','Upcoming');
  await page.check(`$('#task-list').textContent.includes('Sample task') && !$('#tasks').textContent.includes('Sample task')`);
  await page.set('#task-filter','All tasks');
  await page.click('[aria-label="Edit Sample task"]');
  await page.click('#content input[type=checkbox]');
  await save();
  await page.check(`$('#tasks').textContent.includes('Sample task') && !$('#tasks').textContent.includes('Private task memo')`);
  await page.click('[aria-label="Start focus on Sample task"]');
  await field('Timer','Stopwatch');
  await save();
  await page.run(`Array.from(document.querySelectorAll('#task-list label')).find(label=>label.textContent==='Sample task').querySelector('input').dataset.taskCheck='current'`);
  await page.click('[data-task-check=current]');
  await page.check(`done.size===1 && $('#toggle').textContent==='Pause'`);
  await page.run(`Array.from(document.querySelectorAll('#task-list label')).find(label=>label.textContent==='Sample task').querySelector('input').dataset.taskCheck='current'`);
  await page.click('[data-task-check=current]');
  await page.click('[aria-label="Edit Sample task"]');
  await button('Delete task');
  await button('Delete task');
  await page.check(`done.size===0 && $('#toggle').textContent==='Pause' && !$('#attached').textContent.includes('Sample task')`);
  await discard();

  await openMode('Read');
  await matrix();
  await button('Update page','#book');
  await field('Current page','58');
  await matrix(true);
  await page.check(`$('#content input[type=number]').value==='58'`);
  await save();
  await page.check(`readingDays.get(sampleToday).pages===18`);
  await page.click('#book .history-entry:last-of-type button');
  await field('Current page','55');
  await save();
  await page.check(`readingDays.get(sampleToday).pages===15`);
  await page.click('#books button:nth-child(2)');
  await button('Update page','#book');
  await field('Current page','321');
  await save();
  await page.check(`dialog.open && !$('#content input[type=number]').checkValidity()`);
  await field('Current page','320');
  await save();
  await page.check(`$('#title').textContent==='Mark as finished?'`);
  await button('Keep reading');
  await page.check(`$('#shelf').value==='Reading'`);
  await button('Mark as finished','#book');
  await button('Mark as finished');
  await page.check(`$('#shelf').value==='Finished' && readingDays.get(sampleToday).finished===1`);
  await page.click('#add-book');
  await field('Title','Sample unknown-length book');
  await field('Shelf','Reading');
  await field('Private note (optional)','Private read memo');
  await save();
  await page.check(`!$('#book').textContent.includes('%') && !$('#today').textContent.includes('Private read memo')`);
  for(const [day,position] of [['2026-10-07','10'],['2026-10-09','20'],['2026-10-08','15']]) {
    await button('Update page','#book');
    await field('Current page',position);
    await field('Reading date',day);
    await save();
  }
  await page.check(`readingDays.get('2026-10-09').pages===13`);
  await page.click('[aria-label="Edit page 15 on 8 Oct"]');
  await field('Current page','16');
  await save();
  await page.check(`readingDays.get('2026-10-09').pages===12`);
  await page.click('[aria-label="Edit page 16 on 8 Oct"]');
  await button('Delete entry');
  await button('Delete entry');
  await page.check(`readingDays.get('2026-10-09').pages===18`);
  await button('Remove book','#book');
  await page.check(`$('#content').textContent.includes('does not recall saved snapshots, posts or downloaded copies')`);
  await button('Remove book');
  await page.check(`readingDays.get('2026-10-09').pages===8`);

  await openMode('Intake');
  await matrix();
  await page.click('#more-water');
  await field('Amount (mL)','123');
  await matrix(true);
  await page.check(`$('#content input[type=number]').value==='123'`);
  await close();
  await page.click('#simulation summary');
  await page.set('#save-result','Fail once');
  await page.click('#quick-water');
  await page.check(`dialog.open && $('#total').textContent==='700 mL'`);
  await button('Try again');
  await page.check(`$('#total').textContent==='950 mL'`);
  await page.click('#drinks .drink-row:first-child button');
  await field('Amount (mL)','200');
  await field('Date','2026-10-08');
  await save();
  await page.check(`$('#total').textContent==='700 mL' && intakeDays.get('2026-10-08').startsWith('200 mL')`);
  await page.set('#drink-day','2026-10-08');
  await page.click('#drinks .drink-row:first-child button');
  await button('Delete entry');
  await button('Delete entry');
  await page.check(`!intakeDays.has('2026-10-08')`);
  await page.set('#drink-day','2026-10-12');
  await page.set('#save-result','No sync reply');
  await page.click('#quick-water');
  const rows=await page.run(`document.querySelectorAll('#drinks .drink-row').length`);
  await button('Simulate sync','#drinks');
  assert.equal(await page.run(`document.querySelectorAll('#drinks .drink-row').length`),rows);
  await page.click('#add-coffee');
  await button('Log 1 cup');
  await page.click('#add-coffee');
  await button('Log 1 espresso shot');
  await page.check(`$('#total').textContent==='950 mL' && $('#coffee-summary').textContent==='Cups: 1 · Espresso shots: 1'`);
  for(let turn=0;turn<10;turn++) {
    await page.set('#volume-unit','US fl oz');
    await page.set('#volume-unit','mL');
  }
  await page.check(`$('#total').textContent==='950 mL'`);
  await page.click('#water-settings');
  await field('Daily water target (mL)','800');
  await save();
  await page.check(`$('#water-target progress').value===800000 && $('#water-target progress').max===800000 && $('#water-volume').textContent==='950 mL'`);
  await page.set('#drink-day','2026-10-11');
  await page.check(`!$('#water-target progress')`);
  await page.set('#drink-day','2026-10-12');
  await page.click('#schedule');
  await save();
  await page.check(`$('#reminder-times').textContent==='Daily: 09:00, 11:00, 13:00, 15:00'`);
  await page.click('#pause-schedule');
  await page.check(`$('#reminder-times').textContent.startsWith('Paused:')`);
  await page.click('#clear-schedule');
  await page.check(`$('#reminder-times').textContent==='Off'`);

  const hierarchy=[];
  for(const layout of ['panel','quiet']) {
    await reload(layout);
    if(layout==='quiet') await matrix();
    await page.size(390,844);
    hierarchy.push(await page.run(`({layout:'${layout}',height:$('#timer').getBoundingClientRect().height,records:JSON.stringify({tasks,read:[...readingDays],intake:[...intakeDays],money:[...moneyDays]})})`));
    for(const theme of ['light','dark']) await screenshot(`today-${layout}-idle-${theme}`,390,844,theme);
  }
  assert.equal(hierarchy[0].records,hierarchy[1].records);
  assert(hierarchy[1].height<hierarchy[0].height-30);
  await page.click('#toggle');
  await save();
  await page.click('#toggle');
  await page.check(`$('#phase').textContent.includes('Paused') && getComputedStyle($('#timer')).borderTopStyle!=='none'`);
  for(const theme of ['light','dark']) await screenshot(`today-quiet-paused-${theme}`,390,844,theme);
  await openMode('Focus');
  await screenshot('focus-overview-wide',1250,900);
  await reload();
  await openMode('Read');
  for(const theme of ['light','dark']) await screenshot(`read-shelf-${theme}`,390,844,theme);
  await screenshot('read-shelf-wide',1250,900);
  await openMode('Intake');
  for(const theme of ['light','dark']) await screenshot(`intake-history-${theme}`,390,844,theme);
  await screenshot('intake-history-wide',1250,900);
  await writeFile(join(host.artifacts,'hierarchy-evidence.json'),JSON.stringify(hierarchy,null,2));
  assert.equal(cases,384);
  assert.equal(captures.length,13);
  assert.deepEqual(host.errors,[]);
  if(process.argv.includes('--snapshots')) {
    const destination=join(root,'review');
    await mkdir(destination,{recursive:true});
    for(const name of captures) await copyFile(join(host.artifacts,`${name}.png`),join(destination,`${name}.png`));
  }
  console.log('PASS: Focus timing/privacy/tasks, Read corrections/finish, Intake retry/units/targets, 384 layouts and same-data Today hierarchy captures.');
} catch(error) {
  if(page) {
    await writeFile(join(host.artifacts,'failure-state.json'),JSON.stringify(await page.run(`({title:$('#title').textContent,content:$('#content').innerText,phase:$('#phase').textContent,attached:$('#attached').textContent,completed,sessions,smallButtons:Array.from(document.querySelectorAll('main > section:not([hidden]) button')).filter(button=>button.getClientRects().length).map(button=>({text:button.textContent,width:button.getBoundingClientRect().width,height:button.getBoundingClientRect().height})).filter(button=>button.width<48||button.height<48)})`),null,2));
    await page.screenshot('failure');
  }
  throw error;
} finally { await host.close(); }
