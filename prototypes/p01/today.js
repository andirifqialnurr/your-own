'use strict';

const doc = globalThis.document;
const $ = selector => doc.querySelector(selector);
const dialog = $('dialog');
const modes = ['Focus', 'Read', 'Intake', 'Money'];
const firstUse = new globalThis.URL(globalThis.location.href).searchParams.has('first-use');
doc.documentElement.dataset.todayLayout = new globalThis.URL(globalThis.location.href).searchParams.get('today-layout') === 'panel' ? 'panel' : 'quiet';
let setupComplete = !firstUse;
const previewPreferences = { currency: firstUse ? '' : 'IDR', moneyLocked: !firstUse };
const pendingChanges = new Map();
const visible = new Set(firstUse ? [] : modes);
const intakeDays = new Map();
const tasks = [
  { title: 'Review chapter notes', label: 'Study', due: '2026-10-13', today: true },
  { title: 'Return library books', label: 'Personal', due: '2026-10-11', today: true },
];
if (firstUse) tasks.length = 0;
const done = new Set();
const moneyDays = new Map();
const posterSources = new Map();
const circlePreview = { identity: () => ({ name: 'Sample reader', username: 'sample_reader', visibility: 'Private', bio: '' }) };
const posterIds = new WeakMap();
let nextPosterId = 0;
function posterId(record) {
  if (!posterIds.has(record)) posterIds.set(record, String(++nextPosterId));
  return posterIds.get(record);
}
const readingDays = new Map();
const sampleToday = '2026-10-12';
let completed = 0;
let sessions = 0;

function element(tag, text) {
  const el = doc.createElement(tag);
  el.textContent = text;
  return el;
}

function action(text, click) {
  const button = element('button', text);
  button.type = 'button';
  button.onclick = click;
  return button;
}

function retainFocus(selector, fallback) {
  const source = doc.activeElement;
  const container = source?.closest(selector);
  if (!container) return () => {};
  const controls = () => [...container.querySelectorAll('button,input,select,a[href]')].filter(control => !control.disabled && control.getClientRects().length);
  const index = controls().indexOf(source);
  return () => {
    if (source.isConnected || doc.activeElement !== doc.body || dialog.open) return;
    const candidates = controls();
    const target = candidates[Math.min(Math.max(0, index), candidates.length - 1)] || $(fallback);
    if (!target?.getClientRects().length) return;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'nearest' });
  };
}

function show(title, ...children) {
  $('#dialog-form').onsubmit = event => event.preventDefault();
  $('#title').textContent = title;
  $('#content').replaceChildren(...children);
  if (!dialog.open) dialog.showModal();
  $('#close').focus();
}

function checkbox(text, checked, change) {
  const label = element('label', '');
  const input = element('input', '');
  input.type = 'checkbox';
  input.checked = checked;
  input.onchange = () => change(input.checked);
  label.append(input, text);
  return label;
}

function navigate(id) {
  if (!setupComplete && id !== 'setup-page') return;
  if (id === 'money-page' && !previewPreferences.currency) {
    const request = new globalThis.CustomEvent('moneysetuprequest', { cancelable: true });
    if (!doc.dispatchEvent(request)) return;
  }
  dialog.close();
  const focusPage = id === 'focus-page';
  const moneyChanged = id === 'money-page' || !$('#money-page').hidden;
  for (const view of doc.querySelectorAll('main > section')) view.hidden = view.id !== id;
  (focusPage ? $('#workspace') : $('#today .stack')).prepend($('#timer'));
  for (const button of doc.querySelectorAll('[data-page]')) {
    const current = button.dataset.page === id;
    const parent = id === 'poster-page' ? 'progress' : 'today';
    if (current || (id.endsWith('-page') && button.dataset.page === parent)) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  }
  if (moneyChanged) doc.dispatchEvent(new globalThis.Event('moneychange'));
  if (id === 'progress') doc.dispatchEvent(new globalThis.Event('progresschange'));
  if (id === 'poster-page') doc.dispatchEvent(new globalThis.Event('posteropen'));
  if (id === 'you') doc.dispatchEvent(new globalThis.Event('profilechange'));
  if (id === 'circle') doc.dispatchEvent(new globalThis.Event('circleopen'));
  $('main').focus({ preventScroll: true });
  globalThis.scrollTo(0, 0);
}

const sampleWeek = {
  Focus: firstUse ? Array(6).fill(false) : [true, true, false, true, false, true],
  Read: Array(6).fill(false),
  Intake: Array(6).fill(false),
  Money: Array(6).fill(false),
};

function renderWeek() {
  const active = { Focus: done.size > 0 || completed > 0, Read: readingDays.has(sampleToday), Intake: intakeDays.has(sampleToday), Money: moneyDays.has(sampleToday) };
  const chart = $('#marks');
  chart.replaceChildren(element('span', ''));
  for (let day = 6; day <= 12; day++) chart.append(element('span', day));
  for (const mode of modes.filter(name => visible.has(name))) {
    chart.append(element('span', mode));
    [...sampleWeek[mode], active[mode]].forEach((recorded, index) => {
      const mark = element('span', '');
      mark.className = recorded ? 'recorded' : 'empty';
      mark.setAttribute('role', 'img');
      mark.setAttribute('aria-label', `${mode}, October ${index + 6}: ${recorded ? 'recorded' : 'no entries'}`);
      chart.append(mark);
    });
  }
  $('#week').hidden = !visible.size;
}

function render(message = '') {
  if (!$('#progress').hidden) doc.dispatchEvent(new globalThis.Event('progresschange'));
  for (const section of doc.querySelectorAll('[data-mode]')) section.hidden = !visible.has(section.dataset.mode);
  $('#modes').textContent = visible.size ? 'Modes' : 'Choose modes';
  $('#money-status').textContent = moneyDays.get(sampleToday) || '';
  renderWeek();
  $('#notice').textContent = message;
  doc.dispatchEvent(new globalThis.Event('focuschange'));
  doc.dispatchEvent(new globalThis.Event('posterchange'));
  doc.dispatchEvent(new globalThis.Event('profilechange'));
}

$('#modes').onclick = () => {
  if (!visible.size) return navigate('you');
  const list = modes.filter(mode => visible.has(mode)).map(mode => {
    const button = action(mode, () => navigate(`${mode.toLowerCase()}-page`));
    const icon = element('i', '');
    icon.className = mode.toLowerCase();
    button.prepend(icon);
    return button;
  });
  show('Modes', ...list, action('Manage modes', () => navigate('you')));
};
$('#close').onclick = () => dialog.close();
for (const mode of modes) {
  const row = checkbox(mode, visible.has(mode), checked => {
    const request = new globalThis.CustomEvent('modevisibilitychange', { cancelable: true, detail: { mode, checked } });
    if (!doc.dispatchEvent(request)) {
      row.querySelector('input').checked = visible.has(mode);
      return;
    }
    if (checked) visible.add(mode);
    else visible.delete(mode);
    render();
  });
  $('#choices').append(row);
}
for (const button of doc.querySelectorAll('[data-page]')) button.onclick = () => navigate(button.dataset.page);
for (const key of ['theme', 'palette']) {
  const select = $('#' + key);
  const apply = () => {
    doc.documentElement.dataset[key] = select.value;
    doc.dispatchEvent(new globalThis.Event('profilechange'));
  };
  select.onchange = apply;
  apply();
}
render();
