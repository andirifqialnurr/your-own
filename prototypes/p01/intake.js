/* global $, doc, element, action, show, dialog, navigate, render, intakeDays, sampleToday, sampleWeek, date, today, ordinal, posterSources, firstUse, pendingChanges */
'use strict';

{
  const day = $('#drink-day');
  const unit = $('#volume-unit');
  const outcome = $('#save-result');
  const iso = n => date(n).toISOString().slice(0, 10);
  const label = (key, options = { day: 'numeric', month: 'short' }) => new Date(key).toLocaleDateString('en-GB', { timeZone: 'UTC', ...options });
  const entries = [];
  const targets = new Map();
  let preset = firstUse ? 0 : 250000;
  let latest;

  // Store sample volumes in whole microlitres. Changing units never rewrites an entry.
  const scale = () => unit.selectedIndex ? 29573.5295625 : 1000;
  const display = amount => Number((amount / scale()).toFixed(3));
  const volume = amount => `${display(amount)} ${unit.value}`;
  const count = (kind, n) => `${n} ${kind === 'cups' ? 'cup' : 'espresso shot'}${n === 1 ? '' : 's'}`;
  const describe = entry => entry.kind === 'water' ? volume(entry.amount) : count(entry.kind, entry.amount);
  const coffee = totals => `Cups: ${totals.cups} · Espresso shots: ${totals.shots}`;
  const status = entry => entry.pending ? ` · ${entry.pending} (sample)` : '';

  function seed(key, time, kind, amount, pending) {
    entries.push({ key, time, kind, amount, pending });
  }
  for (const n of [6, 7, 9, 10, 11]) {
    const key = `2026-10-${String(n).padStart(2, '0')}`;
    seed(key, '09:00', 'cups', 1);
    seed(key, '11:30', 'water', 250000);
    seed(key, '13:15', 'water', 500000, n === 11 ? 'Waiting to sync' : '');
  }
  seed(sampleToday, '08:00', 'water', 250000);
  seed(sampleToday, '10:30', 'water', 200000);
  seed(sampleToday, '12:15', 'water', 250000);

  if (firstUse) entries.length = 0;

  function totalsFor(key) {
    const rows = entries.filter(entry => entry.key === key).reverse().sort((a, b) => b.time.localeCompare(a.time));
    const totals = { rows, water: 0, cups: 0, shots: 0 };
    for (const entry of rows) totals[entry.kind] += entry.amount;
    const effective = [...targets.keys()].filter(start => start <= key).sort().at(-1);
    totals.target = targets.get(effective) || 0;
    return totals;
  }

  function drawGoal(container, totals) {
    container.replaceChildren();
    if (!totals.target) return;
    const bar = element('progress', '');
    bar.max = totals.target;
    bar.value = Math.min(totals.water, totals.target);
    bar.setAttribute('aria-label', 'Water target');
    bar.setAttribute('aria-valuetext', `${volume(totals.water)} of ${volume(totals.target)}`);
    container.append(bar, element('small', `Target: ${volume(totals.target)}${totals.water >= totals.target ? ' · Met' : ''}`));
  }

  function refresh(message = '') {
    const pending = entries.filter(entry => entry.pending);
    pendingChanges.set('Intake', { count: pending.length, day: pending[0]?.key });
    intakeDays.clear();
    for (const key of new Set(entries.map(entry => entry.key))) {
      const totals = totalsFor(key);
      const pending = totals.rows.find(entry => entry.pending);
      intakeDays.set(key, `${volume(totals.water)} · ${coffee(totals)}${pending ? status(pending) : ''}`);
    }
    sampleWeek.Intake = Array.from({ length: 6 }, (_, i) => intakeDays.has(iso(today - 6 + i)));
    const totals = totalsFor(sampleToday);
    latest = entries.findLast(entry => entry.key === sampleToday && entry.kind === 'water');
    $('#total').textContent = volume(totals.water);
    drawGoal($('#today-target'), totals);
    const quick = preset ? `Log ${volume(preset)}` : 'Log water';
    $('#water span').textContent = $('#quick-water').textContent = quick;
    $('#custom').hidden = $('#more-water').hidden = !preset;
    $('#latest').hidden = !latest;
    $('#last').textContent = latest ? `Last added: ${describe(latest)} at ${latest.time}${status(latest)}` : '';
    $('#coffee-count').textContent = totals.cups || totals.shots ? coffee(totals) : '';
    drawDay();
    $('#intake-notice').textContent = message;
    render(message);
  }

  function drawDay() {
    const key = day.value;
    const totals = totalsFor(key);
    $('#intake-date').textContent = label(key, { weekday: 'long', day: 'numeric', month: 'long' });
    $('#water-volume').textContent = volume(totals.water);
    drawGoal($('#water-target'), totals);
    $('#coffee-summary').textContent = coffee(totals);
    const list = $('#drinks');
    list.replaceChildren();
    if (!totals.rows.length) list.append(element('p', 'No drinks logged for this date.'));
    for (const entry of totals.rows) {
      const row = element('div', '');
      row.className = 'row drink-row';
      const text = element('div', '');
      text.append(element('strong', describe(entry)), element('small', `${entry.time}${status(entry)}`));
      if (entry.note) text.append(element('p', entry.note));
      const edit = action('Edit', () => editor(key, entry.kind, entry));
      edit.setAttribute('aria-label', `Edit ${describe(entry)} at ${entry.time}`);
      edit.className = 'plain';
      row.append(text, edit);
      if (entry.pending) row.append(action('Simulate sync', () => {
        entry.pending = '';
        refresh('Sample sync confirmed.');
        day.focus({ preventScroll: true });
      }));
      list.append(row);
    }
    drawWeek();
  }

  function drawWeek() {
    const end = today - Math.floor((today - ordinal(day.valueAsNumber)) / 7) * 7;
    const start = Math.max(1, end - 6);
    const week = $('#drink-week');
    week.replaceChildren();
    const sums = { water: 0, cups: 0, shots: 0 };
    let goals = 0;
    let met = 0;
    for (let i = start; i <= end; i++) {
      const key = iso(i);
      const totals = totalsFor(key);
      for (const kind of Object.keys(sums)) sums[kind] += totals[kind];
      if (totals.target) goals++;
      const reached = totals.target && totals.water >= totals.target;
      if (reached) met++;
      const row = action('', () => {
        day.value = key;
        day.onchange();
        day.focus();
      });
      row.setAttribute('aria-pressed', String(key === day.value));
      const info = element('span', totals.rows.length ? volume(totals.water) : 'No entries');
      if (totals.rows.length) info.append(element('small', coffee(totals)));
      if (reached) info.append(element('small', 'Target met'));
      row.append(element('strong', label(key)), info);
      week.append(row);
    }
    $('#drink-period').textContent = `${label(iso(start))} – ${label(iso(end))}`;
    $('#drink-summary').textContent = `${volume(sums.water)} · ${coffee(sums)}`;
    $('#target-days').textContent = goals ? `Water target met on ${met} of ${goals} days with a target.` : '';
  }

  function field(text, type, value, min, max) {
    const input = element('input', '');
    input.type = type;
    input.value = value;
    if (min != null) input.min = min;
    if (max != null) input.max = max;
    element('label', text).append(input);
    return input;
  }

  function amountField(text, amount) {
    const input = field(`${text} (${unit.value})`, 'number', amount ? display(amount) : '', 0.001, 999999);
    input.step = '0.001';
    const original = input.value;
    input.volume = () => input.value === original ? amount : Math.round(input.valueAsNumber * scale()) || 0;
    return input;
  }

  function form(title, fields, submit, save) {
    const button = element('button', submit);
    button.className = 'primary';
    show(title, ...fields.map(input => input.parentElement), button);
    $('#dialog-form').onsubmit = event => {
      event.preventDefault();
      save();
    };
    fields[0].focus();
    return button;
  }

  function saveEntry(draft, existing) {
    const result = outcome.selectedIndex;
    outcome.selectedIndex = 0;
    if (result === 1) {
      const error = element('p', 'Sample save failed. The previous total has not changed.');
      error.setAttribute('role', 'alert');
      if (!dialog.open || !$('#content .primary')) {
        show('Couldn’t save in this preview', error, action('Try again', () => saveEntry(draft, existing)));
      } else {
        $('#content').prepend(error);
        $('#content .primary').textContent = 'Try again';
      }
      return;
    }
    draft.pending = result === 2 ? 'Waiting to sync' : result === 3 ? 'Sync not confirmed' : '';
    if (existing) Object.assign(existing, draft);
    else entries.push(draft);
    dialog.close();
    refresh(`${existing ? 'Updated' : 'Logged'} ${describe(draft)} on ${label(draft.key)} at ${draft.time}${status(draft)}.`);
    if (!$('#intake-page').hidden && existing) day.focus({ preventScroll: true });
  }

  function editor(key, kind, existing) {
    const water = kind === 'water';
    const amount = water ? amountField('Amount', existing?.amount || preset) : field('Count', 'number', existing?.amount || 1, 1, 9999);
    const when = field('Date', 'date', key, day.min, day.max);
    const time = field('Time', 'time', existing?.time || '14:30');
    amount.required = when.required = time.required = true;
    const type = element('select', '');
    type.append(element('option', 'Cups'), element('option', 'Espresso shots'));
    type.selectedIndex = kind === 'shots' ? 1 : 0;
    element('label', 'Coffee unit').append(type);
    const note = field('Private note (optional)', 'text', existing?.note || '');
    note.maxLength = 160;
    const fields = water ? [amount, when, time] : [amount, type, when, time, note];
    const title = existing ? `Edit ${describe(existing)} at ${existing.time}` : water ? 'Log water' : 'Log coffee';
    form(title, fields, existing ? 'Save changes' : 'Save entry', () => saveEntry({
      kind: water ? 'water' : type.selectedIndex ? 'shots' : 'cups',
      key: when.value, time: time.value, amount: water ? amount.volume() : amount.valueAsNumber, note: note.value.trim(),
    }, existing));
    amount.select();
    if (existing) $('#content').append(action('Delete entry', () => {
      show('Delete entry?', element('p', `${describe(existing)} on ${label(key)} at ${existing.time}`),
        action('Cancel', () => editor(key, kind, existing)), action('Delete entry', () => {
          entries.splice(entries.indexOf(existing), 1);
          dialog.close();
          refresh('Entry deleted.');
          ($('#intake-page').hidden ? $('#water') : day).focus({ preventScroll: true });
        }));
    }));
  }

  function coffeeMenu(key) {
    const log = kind => saveEntry({ key, time: '14:30', kind, amount: 1 });
    show('Log coffee', action('Log 1 cup', () => log('cups')), action('Log 1 espresso shot', () => log('shots')), action('Other amount', () => editor(key, 'cups')));
  }

  function quickWater(key) {
    if (!preset) return editor(key, 'water');
    saveEntry({ key, time: '14:30', kind: 'water', amount: preset });
  }

  $('#water-settings').onclick = () => {
    const quick = amountField('Quick add', preset);
    const goal = amountField('Daily water target', totalsFor(day.value).target);
    const start = field('Target effective from', 'date', day.value, day.min, day.max);
    start.required = true;
    form('Water preferences', [quick, goal, start], 'Save preferences', () => {
      preset = quick.volume();
      if (goal.volume() !== totalsFor(start.value).target) targets.set(start.value, goal.volume());
      dialog.close();
      refresh('Water preferences updated.');
    });
    $('#content').prepend(element('p', 'Clear Quick add to enter each amount. Clear the target to turn it off from the chosen date.'));
  };
  let schedule;
  function previewSchedule() {
    const times = [];
    if (schedule) {
      for (let minute = schedule.start; minute < schedule.end; minute += schedule.interval) {
        times.push([Math.floor(minute / 60), minute % 60].map(n => String(n).padStart(2, '0')).join(':'));
      }
    }
    $('#schedule').textContent = schedule ? 'Edit hours' : 'Set hours';
    $('#reminder-times').textContent = schedule ? `${schedule.paused ? 'Paused' : 'Daily'}: ${times.join(', ')}` : 'Off';
    $('#pause-schedule').textContent = schedule?.paused ? 'Resume' : 'Pause';
    $('#schedule-actions').hidden = !schedule;
  }
  $('#schedule').onclick = () => {
    const begin = field('First reminder', 'time', schedule?.first || '09:00');
    const stop = field('Stop before', 'time', schedule?.stop || '17:00');
    const interval = field('Minutes between reminders', 'number', schedule?.interval ?? 120, 15, 1440);
    begin.required = stop.required = interval.required = true;
    begin.oninput = stop.oninput = () => stop.setCustomValidity('');
    form('Daily water reminders', [begin, stop, interval], 'Preview schedule', () => {
      const start = begin.valueAsNumber / 60000;
      const end = stop.valueAsNumber / 60000;
      if (end <= start) {
        stop.setCustomValidity('Choose a later time on the same day.');
        stop.reportValidity();
        return;
      }
      schedule = { start, end, first: begin.value, stop: stop.value, interval: interval.valueAsNumber, paused: schedule?.paused };
      dialog.close();
      previewSchedule();
    });
    $('#content').prepend(element('p', 'Preview only. No notifications will be sent.'));
  };
  $('#pause-schedule').onclick = () => {
    schedule.paused = !schedule.paused;
    previewSchedule();
  };
  $('#clear-schedule').onclick = () => {
    schedule = null;
    previewSchedule();
    $('#schedule').focus();
  };
  previewSchedule();
  $('#water').onclick = () => quickWater(sampleToday);
  $('#custom').onclick = () => editor(sampleToday, 'water');
  $('#edit').onclick = () => editor(sampleToday, 'water', latest);
  $('#coffee').onclick = () => coffeeMenu(sampleToday);
  $('#quick-water').onclick = () => quickWater(day.value);
  $('#more-water').onclick = () => editor(day.value, 'water');
  $('#add-coffee').onclick = () => coffeeMenu(day.value);
  $('#open-intake').onclick = () => navigate('intake-page');
  $('#intake-back').onclick = () => navigate('today');
  day.onchange = () => {
    if (!day.value || !day.reportValidity()) day.value = sampleToday;
    $('#intake-notice').textContent = '';
    drawDay();
  };
  unit.onchange = () => refresh();
  posterSources.set('Intake', ({ start, end }) => {
    const rows = entries.filter(entry => entry.key >= start && entry.key <= end);
    const totals = { water: 0, cups: 0, shots: 0 };
    const days = new Map();
    for (const entry of rows) {
      totals[entry.kind] += entry.amount;
      if (!days.has(entry.key)) days.set(entry.key, new Set());
      days.get(entry.key).add(entry.kind);
    }
    return {
      fields: [
        { id: 'water', label: 'Water recorded', value: volume(totals.water), default: true },
        { id: 'cups', label: 'Coffee cups', value: String(totals.cups) },
        { id: 'shots', label: 'Espresso shots', value: String(totals.shots) },
      ],
      days: [...days].map(([day, ids]) => ({ day, fields: [...ids] })), entries: [],
    };
  });
  refresh();
}
