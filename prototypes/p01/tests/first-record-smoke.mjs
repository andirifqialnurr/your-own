import assert from 'node:assert/strict';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { resolve, join } from 'node:path';
import { writeFile } from 'node:fs/promises';
import { browser } from './browser.mjs';
const host=await browser(process.argv[2],'first-record');
const index=pathToFileURL(resolve(fileURLToPath(new URL('..',import.meta.url)),'index.html')).href;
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
async function mode(name) {
  await page.click('[data-page=today]');await page.click('#modes');await button(name);
}
async function matrix(modal=false) {
  for(const [width,height] of [[320,568],[390,844],[700,900],[900,800],[1250,900],[844,390]]) {
    await page.size(width,height);
    for(const root of [16,32]) for(const palette of ['warm','zinc']) for(const theme of ['light','dark']) {
      await page.run(`document.documentElement.style.fontSize='${root}px';document.documentElement.dataset.palette='${palette}';document.documentElement.dataset.theme='${theme}';new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))`);
      await page.check(`document.documentElement.scrollWidth<=innerWidth`);
      if(modal) await page.check(`dialog.open && dialog.scrollWidth<=dialog.clientWidth`);
      else await page.check(`Array.from(document.querySelectorAll('main > section:not([hidden]) button,nav button')).filter(button=>button.getClientRects().length && !button.closest('[inert]')).every(button=>button.getBoundingClientRect().width>=48 && button.getBoundingClientRect().height>=48)`);
      cases++;
    }
  }
  await page.run(`document.documentElement.style.fontSize='16px'`);
  await page.set('#palette','warm');await page.set('#theme','light');await page.size(390,844);
  await page.run(`new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))`);
}
async function screenshot(name) {
  await page.movePointer(0,0);
  await page.run(`(async()=>{await document.fonts.ready;const image=new Image();image.src=new URL('../../apps/mobile/test/goldens/catalog_icons_light.png',location.href);await image.decode();scrollTo(0,0);await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));})()`);
  await page.screenshot(name);
}
const existingState=`JSON.stringify({tasks:tasks.map(task=>task.title),read:[...readingDays],intake:[...intakeDays],money:[...moneyDays],name:$('#owner-name').textContent})`;
try {
  const existing=await host.open(index);
  const before=await existing.run(existingState);
  page=await host.open(`${index}?first-use=1`);
  await page.size(390,844);
  await page.check(`firstUse && !setupComplete && window.opener===null && !visible.size && !tasks.length && !readingDays.size && !intakeDays.size && !moneyDays.size`);
  await page.check(`modes.every(mode=>posterSources.get(mode)({start:'2026-01-01',end:sampleToday}).days.every(day=>!day.fields.length)) && [...pendingChanges.values()].every(group=>!group.count)`);
  await button('Create sample account','#setup-content');
  await page.click('#setup-content button[type=submit]');await page.until(`!!$('#setup-name')`);
  await page.set('#setup-name','Sample first journal');await page.set('#setup-username','sample_first');
  await page.check(`$('#setup-visibility').value==='Private' && !document.querySelector('input[type=password]')`);
  await page.click('#setup-content button[type=submit]');
  await page.click('#setup-content button[type=submit]');
  await page.check(`$('#setup-title').textContent==='Choose your modes' && $('#setup-content [role=alert]').textContent.includes('at least one mode')`);
  for(const name of ['Focus','Read','Intake','Money']) await page.click(`#setup-content input[data-mode=${name}]`);
  await page.click('#setup-content button[type=submit]');
  await page.check(`$('#setup-title').textContent==='Choose your modes' && !previewPreferences.currency && $('#setup-currency').selectedIndex===0 && $('#setup-content [role=alert]').textContent.includes('base currency')`);
  await page.set('#setup-currency','IDR');await page.click('#setup-content button[type=submit]');
  await page.check(`$('#setup-title').textContent==='Ready for your journal' && $('#setup-content').textContent.includes('Base currency')`);
  await button('Open Today','#setup-content');
  await page.check(`setupComplete && visible.size===4 && previewPreferences.currency==='IDR' && !previewPreferences.moneyLocked && document.documentElement.dataset.todayLayout==='quiet'`);
  await page.check(`completed===0 && sessions===0 && !done.size && $('#total').textContent==='0 mL' && $('#water').textContent==='Log water' && !$('#today-target').textContent && !$('#reminder-times').textContent.includes('09:')`);
  await matrix();await screenshot('empty-today');
  await page.click('[data-page=progress]');
  await page.check(`$('#count').textContent.startsWith('0 of') && !activeModes(today).length && !activeModes(today-1).length`);
  await matrix();
  await page.check(`!$('#hint').hidden && $('#grid').inert && !$('#pick').disabled`);
  await mode('Focus');await page.check(`$('#task-list').textContent.includes('No tasks') && $('#session-list').hidden`);await matrix();
  await mode('Read');await page.check(`$('#books').textContent.includes('Add your first book') && $('#book').hidden`);await matrix();
  await mode('Intake');await page.check(`!$('#drinks .drink-row') && $('#drinks').textContent.includes('No drinks logged') && $('#water-volume').textContent==='0 mL' && !$('#water-target').textContent && $('#reminder-times').textContent==='Off'`);await matrix();
  await mode('Money');await page.check(`!$('#wallets button') && $('#wallets').textContent.includes('No accounts yet') && $('#ledger').textContent.includes('No transactions') && !$('#goals-list').children.length`);await matrix();

  await page.click('[data-page=today]');await page.click('#new-payment');
  await page.check(`$('#title').textContent==='Add account' && !previewPreferences.moneyLocked && !moneyDays.size`);
  await field('Account name','Sample first cash');await field('Opening balance (IDR)','1000');
  await matrix(true);
  await page.check(`$('#content input').value==='Sample first cash'`);await save();
  await page.check(`$('#title').textContent==='Add transaction' && previewPreferences.moneyLocked && !moneyDays.size`);
  await field('Amount (IDR)','100');await save();
  await page.check(`moneyDays.size===1 && !$('#money-status').textContent.includes('100') && !$('#today').innerText.includes('Rp900')`);
  await mode('Money');await page.click('#mask');
  await page.check(`$('#balance').textContent==='Rp900' && $('#wallets button').textContent.includes('Sample first cash') && !$('#wallets').textContent.includes('Bank')`);

  await page.click('[data-page=today]');await page.click('#reading-now button');
  await field('Title','Sample first book');await save();
  await page.check(`!readingDays.size && $('#reading-now').textContent.includes('Page 0') && !$('#reading-now').textContent.includes('%')`);
  await page.click('#update');await field('Current page','12');await save();
  await page.check(`readingDays.get(sampleToday).pages===12 && readingDays.get(sampleToday).finished===0 && $('#reading-now').textContent.includes('Page 12')`);
  await page.click('#water');await field('Amount (mL)','0');await save();
  await page.check(`dialog.open && !intakeDays.size && $('#total').textContent==='0 mL'`);
  await field('Amount (mL)','200');await save();
  await page.check(`$('#total').textContent==='200 mL' && intakeDays.size===1 && !$('#today-target').textContent && !dialog.open`);

  await mode('Focus');await page.click('#new-task');await field('Title','Sample first task');await save();
  await page.check(`tasks.length===1 && !done.size && !activeModes(today).includes('Focus')`);
  await page.click('#task-list .task-start');await field('Timer','Stopwatch');await save();
  await new Promise(resolve=>setTimeout(resolve,1200));await page.click('#finish');await button('Save session');
  await page.check(`completed>0 && sessions===1 && !done.size`);
  await page.click('#task-list input');await page.check(`done.size===1 && tasks.length===1 && !dialog.open`);
  await page.click('[data-page=today]');
  await page.check(`doc.querySelectorAll('#marks .recorded').length===4 && !$('#circle-feed article') && !$('#poster-snapshots').children.length`);
  await matrix();await screenshot('first-records-today');
  await page.click('[data-page=progress]');
  await page.check(`$('#count').textContent.startsWith('1 of') && activeModes(today).length===4 && !activeModes(today-1).length`);
  for(const name of ['Focus','Read','Intake','Money']) {
    await page.set('#filter',name);await page.check(`$('#count').textContent.startsWith('1 of') && activeModes(today).length===1`);
  }
  await page.set('#filter','All modes');await matrix();
  await page.click('[data-page=you]');await page.check(`$('#owner-name').textContent==='Sample first journal' && $('#owner-visibility').textContent.startsWith('Private') && $('#pending-count').textContent==='0'`);
  assert.equal(await existing.run(existingState),before,'Normal sample tab remains unchanged');
  assert.equal(cases,432);
  assert.deepEqual(host.errors,[]);
  console.log('PASS: isolated all-mode setup, empty views, first account/book/water/task/session, exact totals and four-mode first-day Progress; 432 layouts.');
} catch(error) {
  if(page){await writeFile(join(host.artifacts,'failure-state.json'),JSON.stringify(await page.run(`({small:Array.from(document.querySelectorAll('main > section:not([hidden]) button,nav button')).filter(button=>button.getClientRects().length && !button.closest('[inert]')).map(button=>({text:button.textContent,width:button.getBoundingClientRect().width,height:button.getBoundingClientRect().height})).filter(button=>button.width<48 || button.height<48),title:$('#title').textContent,setup:$('#setup-title').textContent,visible:[...visible],total:$('#total').textContent,read:[...readingDays],intake:[...intakeDays],money:[...moneyDays]})`),null,2));await page.screenshot('failure');}
  throw error;
} finally {await host.close();}
