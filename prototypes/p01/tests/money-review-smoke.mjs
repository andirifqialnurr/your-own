import assert from 'node:assert/strict';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { resolve, join } from 'node:path';
import { mkdir, readFile, writeFile, unlink, copyFile } from 'node:fs/promises';
import { browser } from './browser.mjs';

const host = await browser(process.argv[2], 'money-review');
const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const index = pathToFileURL(join(root,'index.html')).href;
const downloads = join(host.artifacts,'downloads');
const captures = [];
let page;
let cases = 0;
let lastDownload = 0;
async function button(text, scope = '#content') {
  await page.run(`{const target=Array.from(document.querySelectorAll('${scope} button')).find(button=>button.textContent===${JSON.stringify(text)});if(!target)throw new Error('Missing button '+${JSON.stringify(text)});target.dataset.testButton='current';}`);
  await page.click('[data-test-button=current]');
  await page.run(`document.querySelector('[data-test-button=current]')?.removeAttribute('data-test-button')`);
}
async function field(label,value) {
  await page.run(`{const parent=Array.from(document.querySelectorAll('#content label')).find(label=>label.firstChild.textContent.trim()===${JSON.stringify(label)});if(!parent)throw new Error('Missing field '+${JSON.stringify(label)});parent.querySelector('input,select').dataset.testField='current';}`);
  await page.set('[data-test-field=current]',value);
  await page.run(`document.querySelector('[data-test-field=current]')?.removeAttribute('data-test-field')`);
}
const save = () => page.click('#content button[type=submit]');
const close = () => page.key('Escape');
const balance = () => page.run(`$('#balance').textContent`);
async function wallets(cash,bank) {
  await page.check(`$('#wallets button:nth-child(1)').textContent.includes(${JSON.stringify(cash)}) && $('#wallets button:nth-child(2)').textContent.includes(${JSON.stringify(bank)})`);
}
async function transfer(value='200000') {
  await page.click('#add-payment');
  await field('Type','Transfer');
  await field('From','Bank');
  await field('To','Cash');
  await field('Amount (IDR)',value);
  await field('Private note (optional)','Private sample memo');
}
async function removeTransaction() {
  await button('Delete transaction','#payment');
  await button('Delete');
}
async function filterAccount(account) {
  await page.click('#filters');
  await field('Account',account);
  await save();
}
async function matrix(modal=false,masked=true) {
  for(const [width,height] of [[320,568],[390,844],[700,900],[900,800],[1250,900],[844,390]]) {
    await page.size(width,height);
    for(const size of [16,32]) for(const palette of ['warm','zinc']) for(const theme of ['light','dark']) {
      await page.run(`document.documentElement.style.fontSize='${size}px';document.documentElement.dataset.palette='${palette}';document.documentElement.dataset.theme='${theme}';new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))`);
      await page.check(`document.documentElement.scrollWidth<=innerWidth && Array.from(document.querySelectorAll('nav button')).every(button=>button.scrollWidth<=button.clientWidth && button.getBoundingClientRect().height>=48)`);
      if(modal) await page.check(`dialog.scrollWidth<=dialog.clientWidth`);
      else await page.check(`Array.from(document.querySelectorAll('#money-page button')).filter(button=>button.getClientRects().length).every(button=>button.getBoundingClientRect().width>=48 && button.getBoundingClientRect().height>=48)`);
      if(masked) await page.check(`$('#balance').textContent==='Amounts hidden' && !$('#money-page').innerText.match(/Rp[0-9−]|Private sample memo/)`);
      cases++;
    }
  }
  await page.run(`document.documentElement.style.fontSize='16px'`);
  await page.set('#palette','warm');
  await page.set('#theme','light');
  await page.size(1250,900);
}
async function screenshot(name,width,height,theme='light') {
  await page.size(width,height);
  await page.set('#palette','warm');
  await page.set('#theme',theme);
  await page.run(`(async()=>{await document.fonts.ready;const image=new Image();image.src=new URL('../../apps/mobile/test/goldens/catalog_icons_light.png',location.href);await image.decode();scrollTo(0,0);await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));})()`);
  await page.screenshot(name);
  captures.push(name);
}
async function download(selector,name) {
  await new Promise(resolve=>setTimeout(resolve,Math.max(0,1100-(Date.now()-lastDownload))));
  try { await unlink(join(downloads,name)); } catch(error) { if(error.code!=='ENOENT') throw error; }
  lastDownload=Date.now();
  await page.click(selector);
  for(let attempt=0;attempt<100;attempt++) {
    try { return await readFile(join(downloads,name)); } catch { await new Promise(resolve=>setTimeout(resolve,30)); }
  }
  throw new Error(`Download not received: ${name}`);
}
async function prepare() {
  await page.click('#prepare-poster');
  await page.until(`!$('#prepare-poster').disabled && !!$('#poster-preview img') && $('#poster-preview img').naturalWidth===1080`);
}
async function poster(kind) {
  await page.set('#poster-kind',kind);
  if(kind==='entry') {
    const key=await page.run(`Array.from($('#poster-options select').options).find(option=>option.textContent.startsWith('Money ·')).value`);
    await page.set('#poster-options select',key);
  } else if(kind==='recap') {
    await page.click('#poster-options details:nth-child(2) summary');
    await page.click('#poster-options details:nth-child(2) input');
  } else await page.set('#poster-options select','2026-10');
  await page.set('#poster-palette','warm');
  for(const variant of ['light','dark']) {
    await page.set('#poster-theme',variant);
    await prepare();
    const text=await page.run(`$('#poster-text').textContent`);
    await page.check(`$('#poster-preview img').alt===${JSON.stringify(text)}`);
    if(kind==='entry') assert(text.includes('40.0%') && !text.includes('Sample reserve'));
    if(kind==='recap') assert(text.includes('32') && text.includes('Read') && !text.match(/Intake|Focus|Money/));
    if(kind==='plan') assert(text.includes('30.0%') && text.includes('20.0%') && text.includes('50.0%') && text.includes('all planned allocations'));
    await page.click('#export-poster');
    await page.check(`$('#title').textContent==='Export privately' && $('#content').textContent.includes('cannot be recalled')`);
    const png=await download('.poster-downloads a:nth-child(1)','your-own-p07.png');
    const json=JSON.parse((await download('.poster-downloads a:nth-child(3)','your-own-p07.json')).toString());
    assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
    assert.equal(png.readUInt32BE(16),1080);
    assert.equal(png.readUInt32BE(20),1350);
    assert.equal(json.kind,kind);
    assert.equal(json.variant,variant);
    assert.equal(json.palette,'warm');
    const allowed=['schema','template','kind','width','height','heading','period','author','palette','variant','rows','sample',...(kind==='plan'?['basis']:[])];
    assert.deepEqual(Object.keys(json).sort(),allowed.sort());
    const rows={entry:[{label:'Of savings target',value:'40.0%'}],recap:[{label:'Read · Pages advanced',value:'32'}],plan:[{label:'Food',value:'30.0%'},{label:'Transport',value:'20.0%'},{label:'Planned savings',value:'50.0%'}]};
    assert.deepEqual(json.rows,rows[kind]);
    assert(!JSON.stringify(json).match(/Private sample memo|Sample reserve|Cash|Bank|200000|500000|1500000|Rp/));
    if(kind==='recap') assert(!json.graphic);
    const name=`poster-${kind}-${variant}`;
    await writeFile(join(host.artifacts,`${name}.png`),png);
    await writeFile(join(host.artifacts,`${name}.json`),JSON.stringify(json,null,2));
    captures.push(name);
    await close();
    const src=await page.run(`$('#poster-preview img').src`);
    await page.set('#theme',variant==='light'?'dark':'light');
    await page.check(`$('#poster-preview img').src===${JSON.stringify(src)} && $('#poster-text').textContent===${JSON.stringify(text)}`);
  }
}

try {
  await mkdir(downloads);
  await host.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:downloads});
  page=await host.open(index);
  await page.size(1250,900);
  await page.click('#modes');
  await button('Money');
  await page.check(`$('#balance').textContent==='Amounts hidden' && $('#ledger').textContent.includes('No transactions')`);
  await page.click('#mask');
  assert.equal(await balance(),'Rp1,500,000');
  await wallets('Rp500,000','Rp1,000,000');
  await page.click('#money-simulation summary');
  await page.set('#payment-result','Fail once');
  await transfer();
  await field('To','Bank');
  await save();
  await page.check(`$('#content [role=alert]').textContent.includes('different accounts')`);
  await field('To','Cash');
  await save();
  await page.check(`$('#content [role=alert]').textContent.includes('No balances changed') && $('#content input[inputmode=numeric]').value==='200000'`);
  assert.equal(await balance(),'Rp1,500,000');
  await wallets('Rp500,000','Rp1,000,000');
  await save();
  await wallets('Rp700,000','Rp800,000');
  await page.check(`document.querySelectorAll('#ledger button').length===1 && Array.from($('#flows').querySelectorAll('dd')).every(node=>node.textContent==='Rp0')`);
  await button('Edit transaction','#payment');
  await field('Amount (IDR)','150000');
  await save();
  await wallets('Rp650,000','Rp850,000');
  await removeTransaction();
  await wallets('Rp500,000','Rp1,000,000');
  await page.set('#payment-result','No sync reply');
  await transfer();
  await save();
  await page.check(`document.querySelectorAll('#wallets small').length===2 && $('#payment').textContent.includes('Sync not confirmed')`);
  await button('Simulate retry','#payment');
  await page.check(`document.querySelectorAll('#ledger button').length===1 && !$('#payment').textContent.includes('Sync not confirmed') && !document.querySelector('#wallets small')`);
  await filterAccount('Bank');
  await button('Edit transaction','#payment');
  await field('Amount (IDR)','250000');
  await save();
  await wallets('Rp750,000','Rp750,000');
  await filterAccount('Cash');
  await page.check(`document.querySelectorAll('#ledger button').length===1`);
  await button('Edit transaction','#payment');
  await field('Amount (IDR)','200000');
  await save();
  await page.click('#filters');
  await button('Clear filters');
  assert.equal(await balance(),'Rp1,500,000');

  await page.click('#add-payment');
  await field('Amount (IDR)','700001');
  await save();
  await page.check(`$('#content [role=alert]').textContent.includes('negative recorded balance')`);
  assert.equal(await balance(),'Rp1,500,000');
  await save();
  await wallets('−Rp1','Rp800,000');
  await removeTransaction();
  const huge='9007199254740993';
  await page.click('#add-payment');
  await field('Type','Income');
  await field('Amount (IDR)',huge);
  await save();
  assert.equal(await balance(),`Rp${new Intl.NumberFormat('en-US').format(1500000n+BigInt(huge))}`);
  await removeTransaction();
  assert.equal(await balance(),'Rp1,500,000');
  await page.click('#add-wallet');
  await field('Account name','Sample wallet');
  await save();
  assert.equal(await balance(),'Rp1,500,000');
  await page.click('#wallets button:nth-child(3)');
  await button('Adjust balance');
  await field('Amount (IDR)','100');
  await save();
  assert.equal(await balance(),'Rp1,500,100');
  await page.check(`Array.from($('#flows').querySelectorAll('dd')).every(node=>node.textContent==='Rp0')`);
  await removeTransaction();
  await page.click('#wallets button:nth-child(3)');
  await button('Archive account');
  await page.check(`$('#wallets button:nth-child(3)').textContent.includes('archived')`);
  await page.click('#wallets button:nth-child(3)');
  await button('Restore account');
  await page.click('#wallets button:nth-child(3)');
  await button('Delete account');
  await button('Delete');
  await page.check(`document.querySelectorAll('#wallets button').length===2`);

  await page.set('#money-month','2026-09');
  await page.click('#edit-plan');
  await field('Planned income (optional) (IDR)','1500000');
  await field('Food (IDR)','300000');
  await field('Transport (IDR)','200000');
  await field('Planned savings (IDR)','500000');
  await save();
  assert.equal(await balance(),'Rp1,500,000');
  await page.set('#money-month','2026-10');
  await page.click('#edit-plan');
  await button('Copy previous month');
  await page.check(`$('#content input').value==='1500000'`);
  await close();
  await page.check(`$('#edit-plan').textContent==='Plan month'`);
  await page.click('#edit-plan');
  await button('Copy previous month');
  await save();
  await page.check(`!moneyDays.get(sampleToday).includes('Plan review')`);
  await button('Mark as reviewed','#allocations');
  await page.check(`moneyDays.get(sampleToday).includes('Plan review')`);
  assert.equal(await balance(),'Rp1,500,000');
  await page.click('#add-goal');
  await field('Goal name','Sample reserve');
  await field('Target (IDR)','500000');
  await save();
  await button('Record contribution or withdrawal','#goals-list');
  await field('Amount (IDR)','200000');
  await save();
  assert.equal(await balance(),'Rp1,500,000');
  await button('Record contribution or withdrawal','#goals-list');
  await field('Record','Withdrawal');
  await field('Amount (IDR)','300000');
  await save();
  await page.check(`$('#content [role=alert]').textContent.includes('below zero')`);
  await field('Amount (IDR)','100000');
  await save();
  await page.check(`$('#goals-list > strong').textContent==='Rp100,000 of Rp500,000'`);
  await page.click('#goals-list .row:last-child button');
  await button('Delete entry');
  await button('Delete');
  await page.check(`$('#goals-list > strong').textContent==='Rp200,000 of Rp500,000'`);
  assert.equal(await balance(),'Rp1,500,000');

  await page.click('#mask');
  await matrix();
  await page.click('#add-payment');
  await field('Amount (IDR)','123456');
  await field('Private note (optional)','Draft survives width and theme');
  await matrix(true);
  await page.check(`$('#content input[inputmode=numeric]').value==='123456' && Array.from(document.querySelectorAll('#content input')).some(input=>input.value==='Draft survives width and theme')`);
  await screenshot('money-draft-phone',390,844);
  await close();
  await page.click('#mask');
  await matrix(false,false);
  assert.equal(await balance(),'Rp1,500,000');
  await screenshot('money-revealed-wide',1250,900);
  await page.click('#mask');
  for(const theme of ['light','dark']) {
    await screenshot(`money-masked-wide-${theme}`,1250,900,theme);
    await screenshot(`money-masked-phone-${theme}`,390,844,theme);
  }
  await page.click('#money-back');
  await page.check(`!$('#today').innerText.includes('Rp')`);
  await page.click('#new-payment');
  await page.check(`$('#title').textContent==='Add transaction' && $('#balance').textContent==='Amounts hidden'`);
  await close();
  await page.click('#modes');
  await button('Money');
  await page.check(`$('#balance').textContent==='Amounts hidden'`);
  await page.click('[data-page=progress]');
  await page.click('#create-poster');
  await poster('entry');
  await poster('recap');
  await poster('plan');
  await page.click('[data-page=circle]');
  await page.check(`!$('#circle-feed article') && $('#circle-feed').textContent.includes('No accessible posts')`);
  assert.equal(cases,144);
  assert.equal(captures.length,12);
  assert.deepEqual(host.errors,[]);
  if(process.argv.includes('--snapshots')) {
    const destination=join(root,'review');
    await mkdir(destination,{recursive:true});
    for(const name of captures) await copyFile(join(host.artifacts,`${name}.png`),join(destination,`${name}.png`));
  }
  console.log('PASS: Money exact transfer/edit/delete/retry, large integers, accounts, plans/savings, masking/drafts, 144 layouts and six selected-only poster PNG/JSON exports.');
} catch(error) {
  if(page) {
    await writeFile(join(host.artifacts,'failure-state.json'),JSON.stringify(await page.run(`({title:$('#title').textContent,content:$('#content').innerText,balance:$('#balance').textContent,wallets:$('#wallets').innerText,ledger:$('#ledger').innerText,goals:$('#goals-list').innerText,smallButtons:Array.from(document.querySelectorAll('#money-page button')).filter(button=>button.getClientRects().length).map(button=>({text:button.textContent,width:button.getBoundingClientRect().width,height:button.getBoundingClientRect().height})).filter(button=>button.width<48||button.height<48)})`),null,2));
    await page.screenshot('failure');
  }
  throw error;
} finally {
  await host.close();
}
