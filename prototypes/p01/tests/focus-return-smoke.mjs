import assert from 'node:assert/strict';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { resolve, join } from 'node:path';
import { writeFile } from 'node:fs/promises';
import { browser } from './browser.mjs';
const host=await browser(process.argv[2],'focus-return');
const index=pathToFileURL(resolve(fileURLToPath(new URL('..',import.meta.url)),'index.html')).href;
let page;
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
try {
  page=await host.open(index);await page.size(1250,900);
  await mode('Focus');
  await page.click('[aria-label="Edit Review chapter notes"]');
  await field('Title','Renamed sample task');await save();
  await page.check(`document.activeElement.getAttribute('aria-label')==='Edit Renamed sample task'`);
  await page.set('#task-filter','Upcoming');
  await page.click('[aria-label="Edit Renamed sample task"]');
  await field('Due date (optional)','2026-10-10');await save();
  await page.check(`document.activeElement.getAttribute('aria-label')==='Edit Renamed sample task' && $('#task-filter').value==='All tasks'`);
  await page.click('#new-task');await field('Title','Sample third task');await save();
  await page.click('#toggle');await field('Timer','Stopwatch');await save();
  await page.click('[aria-label="Edit Return library books"]');await field('Label (optional)','Sample correction');await save();
  await page.check(`document.activeElement.getAttribute('aria-label')==='Edit Return library books'`);
  for(const title of ['Renamed sample task','Return library books','Sample third task']) {
    await page.click(`[aria-label="Edit ${title}"]`);await button('Delete task');await button('Delete task');
  }
  await page.check(`document.activeElement.id==='task-filter' && tasks.length===0`);
  await new Promise(resolve=>setTimeout(resolve,1200));
  await page.click('#finish');await button('Save session');
  await page.click('#session-list summary');await page.click('#history button');
  await field('Private note (optional)','Sample session correction');await save();
  await page.check(`document.activeElement.closest('#history')!==null && document.activeElement.textContent==='Edit session'`);
  await page.click('#history button');await button('Delete session');await button('Delete session');
  await page.check(`document.activeElement.id==='toggle' && completed===0 && sessions===0`);

  await mode('Money');await page.click('#wallets button');
  await field('Account name','Sample cash');await save();
  await page.check(`document.activeElement.closest('#wallets')!==null && document.activeElement.textContent.includes('Sample cash')`);
  await page.click('#add-payment');await field('Amount (IDR)','100');await save();
  await button('Show amounts to edit','#payment');
  await button('Edit transaction','#payment');await field('Amount (IDR)','150');await save();
  await page.check(`document.activeElement.id==='payment' && $('#payment').textContent.includes('Rp150')`);
  await page.key('Tab');await page.key('Enter');
  await page.check(`dialog.open && $('#title').textContent==='Edit transaction'`);
  await page.key('Escape');
  await button('Delete transaction','#payment');await button('Delete');
  await page.check(`document.activeElement.id==='add-payment' && $('#payment').hidden`);
  await page.click('#add-goal');await field('Goal name','Sample goal');await field('Target (IDR)','1000');await save();
  await button('Record contribution or withdrawal','#goals-list');await field('Amount (IDR)','100');await save();
  await page.check(`document.activeElement.closest('#goals-list')!==null && document.activeElement.textContent==='Record contribution or withdrawal'`);
  await page.click('#goals-list .row button');await field('Amount (IDR)','200');await save();
  await page.check(`document.activeElement.getAttribute('aria-label').startsWith('Edit Sample goal')`);
  await page.click('#goals-list .row button');await button('Delete entry');await button('Delete');
  await page.check(`document.activeElement.closest('#goals-list')!==null`);
  for(const [width,height] of [[320,568],[1250,900]]) for(const theme of ['light','dark']) {
    await page.size(width,height);await page.set('#theme',theme);
    await page.click('#wallets button');await field('Account name',`Sample cash ${width} ${theme}`);await save();
    await page.check(`document.activeElement.closest('#wallets')!==null && document.documentElement.scrollWidth<=innerWidth`);
  }
  assert.deepEqual(host.errors,[]);
  console.log('PASS: Focus task/session and Money account/transaction/goal mutation focus returns; keyboard continuation and narrow/wide themes.');
} catch(error) {
  if(page){await writeFile(join(host.artifacts,'failure-state.json'),JSON.stringify(await page.run(`({active:document.activeElement===doc.body?'<body>':document.activeElement.outerHTML,title:$('#title').textContent})`),null,2));await page.screenshot('failure');}
  throw error;
} finally {await host.close();}
