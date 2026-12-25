/* global $, doc, modes, element, action, navigate, sampleWeek, done, completed, sessions, readingDays, intakeDays, moneyDays, firstUse */
'use strict';

const period = $('#period');
const picker = $('#pick');
const filter = $('#filter');
const grid = $('#grid');
const list = $('#days');
const dayMs = 86400000;
const date = day => new Date(Date.UTC(2026, 0, day));
const ordinal = ms => 1 + (ms - Date.UTC(2026, 0, 1)) / dayMs;
const today = ordinal(Date.parse(picker.max));
const monthOf = day => date(day).getUTCMonth();
const first = month => ordinal(Date.UTC(2026, month, 1));
const format = (day, options) => date(day).toLocaleDateString('en-GB', { timeZone: 'UTC', ...options });
const short = day => format(day, { day: 'numeric', month: 'short' });
let selected = today;
let savedYearScroll = null;

function records(day) {
  const key = date(day).toISOString().slice(0, 10);
  const activity = readingDays.get(key);
  const drinks = intakeDays.get(key);
  const reading = activity && `Pages advanced: ${activity.pages} · Books finished: ${activity.finished}`;
  if (day === today) return {
    Focus: (completed || done.size) && `${Math.floor(completed / 60)} min ${completed % 60} s · Sessions: ${sessions} · Tasks done: ${done.size}`,
    Read: reading,
    Intake: drinks,
    Money: moneyDays.get(key),
  };
  if (firstUse) return { Focus: false, Read: reading, Intake: drinks, Money: moneyDays.get(key) };
  const examples = {
    Focus: '25 min · Sessions: 1 · Tasks done: 0',
  };
  const pattern = [0, 3, 12, 5, 7, 15, 4, 6, 9, 2, 14, 0, 13, 1, 8, 11, 7];
  return Object.fromEntries(modes.map((name, index) => {
    if (name === 'Read') return [name, reading];
    if (name === 'Intake') return [name, drinks];
    if (name === 'Money') return [name, moneyDays.get(key)];
    const active = day >= today - 6 ? sampleWeek[name][day - today + 6] : pattern[day % pattern.length] & (1 << index);
    return [name, active && examples[name]];
  }));
}

function activeModes(day) {
  const values = records(day);
  return modes.filter(name => (!filter.selectedIndex || name === filter.value) && values[name]);
}

function mark(names) {
  const symbol = element('span', '');
  symbol.setAttribute('aria-hidden', 'true');
  if (filter.selectedIndex || $('#style').selectedIndex) {
    symbol.className = `square level${filter.selectedIndex && names.length ? 4 : names.length}`;
  } else {
    symbol.className = 'lines';
    for (const name of modes) {
      const line = element('span', '');
      if (names.includes(name)) line.className = 'ink';
      symbol.append(line);
    }
  }
  return symbol;
}

function legend() {
  const key = $('#key');
  key.replaceChildren();
  if (filter.selectedIndex) {
    key.append(mark([filter.value]), `${filter.value} recorded`);
  } else if ($('#style').selectedIndex) {
    for (let i = 0; i <= 4; i++) key.append(mark(modes.slice(0, i)), String(i));
    key.append('modes');
  } else {
    for (const name of modes) {
      const item = element('span', '');
      item.append(mark([name]), name);
      key.append(item);
    }
  }
}

function select(day) {
  selected = day;
  picker.value = date(day).toISOString().slice(0, 10);
  $('#selected').textContent = `${day === today ? 'Today · ' : ''}${format(day, { weekday: 'short', day: 'numeric', month: 'long' })}`;
  const details = $('#entries');
  details.replaceChildren();
  const values = records(day);
  const names = activeModes(day);
  if (!names.length) details.append(element('dt', filter.selectedIndex ? `No ${filter.value} entries` : 'No entries'));
  for (const name of names) {
    const row = element('dd', values[name]);
    details.append(element('dt', name), row);
  }
  for (const button of doc.querySelectorAll('#progress [data-day]')) {
    const current = Number(button.dataset.day) === selected;
    button.setAttribute('aria-pressed', String(current));
    if (button.parentNode === grid) button.tabIndex = current ? 0 : -1;
  }
}

function addDay(day, week) {
  const names = activeModes(day);
  const label = `${short(day)}${day === today ? ', today' : ''}`;
  const cell = action('', () => select(day));
  cell.dataset.day = day;
  cell.setAttribute('aria-label', `${label}: ${names.join(', ') || 'no entries'}`);
  cell.append(element('span', week ? short(day) : date(day).getUTCDate()), mark(names));
  grid.append(cell);
  const row = action('', () => {
    select(day);
    picker.focus({ preventScroll: true });
    $('#inspect').scrollIntoView({ block: 'center' });
  });
  row.dataset.day = day;
  row.append(element('strong', label), mark(names), element('span', `${names.length} · ${names.join(', ') || 'No entries'}`));
  list.append(row);
}

function yearView(active) {
  for (let month = 0; month <= monthOf(today); month++) {
    const count = active.filter(day => monthOf(day) === month).length;
    const button = action('', () => {
      savedYearScroll = globalThis.scrollY;
      period.value = 'Month';
      if (monthOf(selected) !== month) selected = first(month);
      renderCalendar();
      $('#back-year').focus();
    });
    button.append(element('strong', format(first(month), { month: 'long' })), element('span', `${count} active ${count === 1 ? 'day' : 'days'}`));
    grid.append(button);
  }
}

function renderCalendar() {
  const month = monthOf(selected);
  const year = period.value === 'Year';
  const week = period.value === 'Week';
  const start = year ? 1 : week ? Math.max(1, today - 6 - 7 * Math.floor((today - selected) / 7)) : first(month);
  const end = year ? today : week ? Math.min(today, start === 1 ? today % 7 || 7 : start + 6) : Math.min(today, first(month + 1) - 1);
  const days = Array.from({ length: end - start + 1 }, (_, i) => start + i);
  const active = days.filter(day => activeModes(day).length);
  $('#range').textContent = year ? '2026 to date' : week ? `${short(start)} – ${short(end)}` : format(start, { month: 'long', year: 'numeric' });
  $('#count').textContent = `${active.length} of ${days.length} days with entries${filter.selectedIndex ? ` in ${filter.value}` : ''}`;
  $('#step').hidden = year;
  $('#previous').disabled = start === 1;
  $('#next').disabled = end === today;
  $('#previous').onclick = () => { selected = start - 1; renderCalendar(); };
  $('#next').onclick = () => { selected = end + 1; renderCalendar(); };
  $('#visual').hidden = !!filter.selectedIndex || year;
  $('#key').hidden = year;
  $('#dates').hidden = year;
  $('#back-year').hidden = savedYearScroll === null || year;
  grid.className = year ? 'year' : 'calendar';
  grid.replaceChildren();
  list.replaceChildren();
  if (year) yearView(active);
  else {
    if (!week) {
      for (const label of ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']) grid.append(element('span', label));
      for (let i = 0; i < (date(start).getUTCDay() + 6) % 7; i++) grid.append(element('span', ''));
    }
    for (const day of days) addDay(day, week);
    legend();
  }
  select(selected);
  fitGrid();
}

function fitGrid() {
  const compact = grid.className === 'calendar' && grid.clientWidth < Math.max(384, 25 * parseFloat(globalThis.getComputedStyle(doc.documentElement).fontSize));
  $('#hint').hidden = !compact;
  const moveFocus = compact && grid.contains(doc.activeElement);
  if (moveFocus) picker.focus({ preventScroll: true });
  grid.inert = compact;
  grid.toggleAttribute('data-compact', compact);
  if (moveFocus) picker.scrollIntoView({ block: 'center' });
}
new globalThis.ResizeObserver(fitGrid).observe(grid);
grid.onkeydown = event => {
  const offset = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key];
  if (!offset || !event.target.dataset.day) return;
  event.preventDefault();
  const next = grid.querySelector(`[data-day="${selected + offset}"]`);
  if (next) { select(selected + offset); next.focus(); }
};
$('#hint').onclick = () => {
  $('#dates').open = true;
  const row = list.querySelector('[aria-pressed=true]');
  row.focus({ preventScroll: true });
  row.scrollIntoView({ block: 'center' });
};
$('#open-week').onclick = () => {
  selected = today;
  savedYearScroll = null;
  period.value = 'Week';
  filter.selectedIndex = 0;
  navigate('progress');
};
$('#back-year').onclick = () => {
  const scroll = savedYearScroll;
  savedYearScroll = null;
  period.value = 'Year';
  renderCalendar();
  grid.children[monthOf(selected)].focus({ preventScroll: true });
  globalThis.scrollTo(0, scroll);
};
picker.onchange = () => {
  if (!picker.value || !picker.reportValidity()) {
    picker.value = date(selected).toISOString().slice(0, 10);
    return;
  }
  selected = ordinal(picker.valueAsNumber);
  renderCalendar();
};
period.onchange = () => { savedYearScroll = null; renderCalendar(); };
filter.onchange = $('#style').onchange = renderCalendar;
doc.addEventListener('progresschange', renderCalendar);
