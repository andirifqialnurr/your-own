'use strict';

const doc = globalThis.document;
const $ = selector => doc.querySelector(selector);
const dialog = $('dialog');
const modes = ['Focus', 'Read', 'Intake', 'Money'];
const visible = new Set(modes);
const water = [250, 200, 250];
const tasks = ['Review chapter notes', 'Return library books'];
const done = new Set();
const expenses = [];
let page = 40;
let cups = 0;
let shots = 0;
let remaining = 25 * 60;
let deadline = null;
let completed = 0;
let sessions = 0;
let started = false;
let ended = false;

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

function show(title, ...children) {
  $('form').onsubmit = event => event.preventDefault();
  $('#title').textContent = title;
  $('#content').replaceChildren(...children);
  if (!dialog.open) dialog.showModal();
  $('#close').focus();
}

function edit(title, label, value, commit, min = 1) {
  const field = element('label', label);
  const input = element('input', '');
  input.required = true;
  if (typeof value === 'number') {
    input.type = 'number';
    input.min = min;
    input.max = 999999999;
  } else {
    input.maxLength = 120;
    input.pattern = '.*\\S.*';
  }
  input.value = value;
  field.append(input);
  const save = element('button', 'Save sample');
  save.className = 'primary';
  show(title, field, save);
  $('form').onsubmit = event => {
    event.preventDefault();
    const message = commit(input.type === 'number' ? input.valueAsNumber : input.value.trim());
    dialog.close();
    render(message);
  };
  input.focus();
  input.select();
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
  dialog.close();
  for (const button of doc.querySelectorAll('[data-page]')) {
    const current = button.dataset.page === id;
    $('#' + button.dataset.page).hidden = !current;
    if (current) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  }
  if (id === 'progress') doc.dispatchEvent(new globalThis.Event('progresschange'));
  $('main').focus({ preventScroll: true });
  globalThis.scrollTo(0, 0);
}

function summary() {
  const total = water.reduce((a, b) => a + b, 0);
  return {
    Focus: `${done.size} of ${tasks.length} tasks done · ${Math.floor(completed / 60)} min ${completed % 60} s recorded`,
    Read: `The Wind in the Willows · Page ${page}`,
    Intake: `${total} mL water · Cups: ${cups} · Espresso shots: ${shots}`,
    Money: `Expenses: ${expenses.length} · Amounts hidden`,
  };
}

const sampleWeek = {
  Focus: [true, true, false, true, false, true],
  Read: [false, true, true, true, true, false],
  Intake: [true, true, false, true, true, true],
  Money: [false, false, true, false, true, false],
};

function renderWeek() {
  const active = { Focus: done.size > 0 || completed > 0, Read: page > 40, Intake: water.length > 0, Money: expenses.length > 0 };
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
  $('#total').textContent = `${water.reduce((a, b) => a + b, 0)} mL`;
  $('#latest').hidden = !water.length;
  $('#last').textContent = `Last entry: ${water.at(-1)} mL`;
  $('#position').textContent = `Page ${page}`;
  $('#coffee-count').textContent = cups || shots ? `Cups: ${cups} · Shots: ${shots}` : '';
  $('#expense-count').textContent = expenses.length ? `Expenses: ${expenses.length}` : '';
  renderWeek();
  $('#notice').textContent = message;
  timer();
}

function taskRow(title, index) {
  $('#tasks').append(checkbox(title, false, checked => {
    if (checked) done.add(index);
    else done.delete(index);
    render();
  }));
}

function timer() {
  if (deadline !== null) {
    remaining = Math.max(0, Math.ceil((deadline - globalThis.performance.now()) / 1000));
    if (!remaining) {
      deadline = null;
      ended = true;
      completed += 1500;
      sessions++;
      render();
      return;
    }
  }
  const time = [Math.floor(remaining / 60), remaining % 60].map(n => String(n).padStart(2, '0')).join(':');
  if ($('#clock').textContent !== time) $('#clock').replaceChildren(...Array.from(time, digit => element('span', digit)));
  $('#clock').setAttribute('aria-label', `${Math.floor(remaining / 60)} minutes ${remaining % 60} seconds`);
  const phase = ended ? 'Session ended' : deadline !== null ? 'Time remaining' : started ? 'Paused' : 'Pomodoro · 25 minutes';
  if ($('#phase').textContent !== phase) $('#phase').textContent = phase;
  const label = deadline !== null ? 'Pause' : ended || !started ? 'Start focus' : 'Resume';
  if ($('#toggle').textContent !== label) $('#toggle').textContent = label;
  $('#finish').hidden = ended || !started;
  $('#timer').hidden = !visible.has('Focus') && $('#finish').hidden;
}

$('#toggle').onclick = () => {
  if (deadline !== null) {
    timer();
    deadline = null;
  } else {
    if (ended) remaining = 1500;
    started = true;
    ended = false;
    deadline = globalThis.performance.now() + remaining * 1000;
  }
  timer();
};
$('#finish').onclick = () => {
  const stop = save => {
    timer();
    if (!ended && save && remaining < 1500) {
      completed += 1500 - remaining;
      sessions++;
    }
    deadline = null;
    ended = true;
    dialog.close();
    render();
  };
  show('End this session?', action('Save elapsed time', () => stop(true)), action('Discard session', () => stop(false)));
};
globalThis.setInterval(() => { if (deadline !== null) timer(); }, 1000);

function addWater(amount) {
  water.push(amount);
  return `Added ${amount} mL to this preview.`;
}
$('#water').onclick = () => render(addWater(250));
$('#custom').onclick = () => edit('Log water', 'Amount (mL)', 250, addWater);
$('#edit').onclick = () => edit('Edit last entry', 'Amount (mL)', water.at(-1), amount => {
  water[water.length - 1] = amount;
  return 'Updated the last water entry.';
});
$('#coffee').onclick = () => {
  const log = kind => {
    if (kind === 'cup') cups++;
    else shots++;
    dialog.close();
    render(`Coffee today · Cups: ${cups} · Espresso shots: ${shots}`);
  };
  show('Log coffee', action('Log 1 cup', () => log('cup')), action('Log 1 espresso shot', () => log('shot')));
};
$('#add').onclick = () => edit('Add task', 'Sample task title', '', title => {
  taskRow(title, tasks.push(title) - 1);
  return 'Added to today’s tasks.';
});
$('#update').onclick = () => edit('The Wind in the Willows', 'Current page', page, value => {
  page = value;
  return `Updated to page ${page}.`;
}, 0);
$('#expense').onclick = () => edit('Sample expense only', 'Sample amount (IDR, whole rupiah)', 10000, amount => {
  expenses.push(amount);
  return `Sample expenses: ${expenses.length}. Amounts hidden.`;
});

function overview(mode) {
  const items = [element('p', summary()[mode])];
  if (mode === 'Intake') items.push(element('p', `Water entries (mL): ${water.join(', ')}`));
  if (mode === 'Focus') tasks.forEach((text, i) => items.push(element('p', `${done.has(i) ? 'Done' : 'Open'}: ${text}`)));
  if (mode === 'Money' && expenses.length) {
    const details = element('p', '');
    details.hidden = true;
    const reveal = action('Show sample amounts', () => {
      details.hidden = !details.hidden;
      details.textContent = details.hidden ? '' : `IDR: ${expenses.join(', ')}`;
      reveal.textContent = details.hidden ? 'Show sample amounts' : 'Hide amounts';
    });
    items.push(reveal, details);
  }
  items.push(action('Back to Today', () => dialog.close()));
  show(mode, ...items);
}
$('#modes').onclick = () => {
  if (!visible.size) return navigate('you');
  const list = modes.filter(mode => visible.has(mode)).map(mode => {
    const button = action(mode, () => overview(mode));
    const icon = element('i', '');
    icon.className = mode.toLowerCase();
    button.prepend(icon);
    return button;
  });
  show('Modes', ...list, action('Manage modes', () => navigate('you')));
};
$('#close').onclick = () => dialog.close();
for (const mode of modes) {
  $('#choices').append(checkbox(mode, true, checked => {
    if (checked) visible.add(mode);
    else visible.delete(mode);
    render();
  }));
}
for (const button of doc.querySelectorAll('[data-page]')) button.onclick = () => navigate(button.dataset.page);
for (const key of ['theme', 'palette']) {
  const select = $('#' + key);
  const apply = () => { doc.documentElement.dataset[key] = select.value; };
  select.onchange = apply;
  apply();
}
tasks.forEach(taskRow);
render();
