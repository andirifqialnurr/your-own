/* global $, doc, element, action, checkbox, show, dialog, navigate, posterSources, posterRenderer, sampleToday, date, ordinal, selected, pendingChanges */
'use strict';

{
  const kind = $('#poster-kind');
  const period = $('#poster-period');
  const day = $('#poster-date');
  const options = $('#poster-options');
  const selections = new Set();
  const entryFields = new Map();
  const planFields = new Map();
  const urls = new Set();
  let entryKey = '';
  let planKey = '';
  let structure = '';
  let ready = null;
  let serial = 0;
  let exportUrls = [];
  let exportDraft = false;
  let exportPanel;
  let progressScroll = 0;
  let opened = false;
  const saved = [];
  const labelDate = key => new Date(key).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const url = blob => {
    const value = globalThis.URL.createObjectURL(blob);
    urls.add(value);
    return value;
  };
  const revoke = value => { globalThis.URL.revokeObjectURL(value); urls.delete(value); };

  function range() {
    const end = period.value === 'month' ? `${day.value}-01` : day.value;
    const n = ordinal(Date.parse(end));
    const start = period.value === 'week' ? date(Math.max(1, n - 6)).toISOString().slice(0, 10) : end;
    const last = period.value === 'month' ? new Date(Date.UTC(2026, Number(day.value.slice(5, 7)), 0)).toISOString().slice(0, 10) : end;
    return { start, end: last > sampleToday ? sampleToday : last };
  }

  function data() {
    const request = { ...range(), planId: planKey, allocations: [...(planFields.get(planKey) || [])], basis: $('#poster-basis').value };
    return new Map([...posterSources].map(([mode, provider]) => [mode, provider(request)]));
  }

  function entries(catalog) {
    return [...catalog].flatMap(([mode, value]) => value.entries.map(entry => ({ ...entry, mode, key: `${mode}:${entry.id}` })));
  }

  function clearPreview(message = 'Selection changed. Prepare a preview to review it.') {
    serial++;
    if (exportDraft) {
      if (exportPanel?.isConnected) {
        if (dialog.open) dialog.close();
        $('#content').replaceChildren();
      }
      for (const value of exportUrls) revoke(value);
      exportUrls = [];
    }
    exportDraft = false;
    if (ready) revoke(ready.src);
    ready = null;
    $('#poster-preview').replaceChildren();
    $('#poster-review').hidden = true;
    $('#poster-text').textContent = '';
    $('#poster-status').textContent = message;
    $('#poster-preview').removeAttribute('aria-busy');
    $('#prepare-poster').disabled = false;
  }

  function pick(label, values, current, change) {
    const select = element('select', '');
    for (const item of values) {
      const option = element('option', item.label);
      option.value = item.key || item.id;
      select.append(option);
    }
    select.value = current;
    element('label', label).append(select);
    select.onchange = () => { change(select.value); structure = ''; refreshOptions(); clearPreview(); };
    options.append(select.parentElement);
  }

  function fields(rows, picked, prefix = '') {
    const group = element('div', '');
    for (const field of rows) {
      const key = prefix + field.id;
      group.append(checkbox(field.label, picked.has(key), checked => {
        if (checked) picked.add(key);
        else picked.delete(key);
        clearPreview();
        const detail = group.closest('details');
        if (detail) detail.querySelector('summary').textContent = `${detail.dataset.mode} · ${group.querySelectorAll(':checked').length} selected`;
      }));
    }
    return group;
  }

  function refreshOptions() {
    const catalog = data();
    const candidates = entries(catalog);
    const plans = catalog.get('Money').plans;
    if (!candidates.some(entry => entry.key === entryKey)) entryKey = candidates[0]?.key || '';
    if (!plans.some(plan => plan.id === planKey)) planKey = plans[0]?.id || '';
    const entry = candidates.find(value => value.key === entryKey);
    const plan = plans.find(value => value.id === planKey);
    if (entry && !entryFields.has(entryKey)) entryFields.set(entryKey, new Set(entry.fields.filter(field => field.default).map(field => field.id)));
    if (plan && !planFields.has(planKey)) planFields.set(planKey, new Set(plan.categories.map(field => field.id)));
    const next = JSON.stringify({
      kind: kind.value, entryKey, planKey,
      modes: [...catalog].map(([mode, value]) => [mode, value.fields.map(field => [field.id, field.label])]),
      entries: candidates.map(value => [value.key, value.label, value.fields.map(field => [field.id, field.label])]),
      plans,
    });
    if (next === structure) return;
    structure = next;
    options.replaceChildren();
    if (kind.value === 'recap') {
      for (const [mode, value] of catalog) {
        const detail = element('details', '');
        detail.dataset.mode = mode;
        const group = element('fieldset', '');
        const legend = element('legend', mode);
        legend.className = 'sr-only';
        const count = value.fields.filter(field => selections.has(`${mode}:${field.id}`)).length;
        group.append(legend, fields(value.fields, selections, `${mode}:`));
        detail.append(element('summary', `${mode} · ${count} selected`), group);
        options.append(detail);
      }
    } else if (kind.value === 'entry') {
      if (!entry) {
        options.append(element('p', 'No eligible entries. Save a Focus session, update a book, or record savings progress first.'));
      } else {
        pick('Entry', candidates.map(value => ({ ...value, label: `${value.mode} · ${value.label}` })), entryKey, value => { entryKey = value; });
        options.append(fields(entry.fields, entryFields.get(entryKey)));
        options.append(element('p', `Activity date: ${labelDate(entry.day)}`));
      }
    } else if (!plan) {
      options.append(element('p', 'No monthly plan yet. Save a plan in Money to create this poster.'), action('Open Money', () => navigate('money-page')));
    } else {
      pick('Saved plan', plans, planKey, value => { planKey = value; });
      options.append(fields(plan.categories, planFields.get(planKey)));
    }
  }

  function snapshot() {
    const catalog = data();
    const limits = range();
    let rows = [];
    let heading;
    let periodLabel;
    let graphic;
    let basis;
    if (kind.value === 'entry') {
      const entry = entries(catalog).find(value => value.key === entryKey);
      if (!entry) throw new Error('Choose an eligible entry first.');
      rows = entry.fields.filter(field => entryFields.get(entryKey)?.has(field.id)).map(field => ({ label: field.label, value: field.value }));
      if (!rows.length) throw new Error('Choose at least one field from this entry.');
      heading = entry.heading;
      periodLabel = labelDate(entry.day);
    } else if (kind.value === 'plan') {
      const value = catalog.get('Money');
      const plan = value.plans.find(plan => plan.id === planKey);
      if (!plan || !value.plan?.ready) throw new Error('Save a plan with positive allocations, then choose categories for this poster.');
      rows = value.plan.fields.map(field => ({ label: field.label, value: field.value }));
      if (!rows.length) throw new Error('Choose at least one allocation.');
      heading = 'Planned allocations';
      periodLabel = new Date(`${plan.id}-01`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
      basis = `Percent of ${$('#poster-basis').value === 'all' ? 'all planned allocations (including omitted categories)' : 'selected allocations only'}. Rounded down to 0.1%.`;
    } else {
      let eligible = false;
      const dates = [];
      const graphRows = [];
      for (let n = ordinal(Date.parse(limits.start)); n <= ordinal(Date.parse(limits.end)); n++) dates.push(date(n).toISOString().slice(0, 10));
      for (const [mode, value] of catalog) {
        const selected = value.fields.filter(field => selections.has(`${mode}:${field.id}`));
        if (!selected.length) continue;
        rows.push(...selected.map(field => ({ label: `${mode} · ${field.label}`, value: field.value })));
        const active = dates.map(day => value.days.some(entry => entry.day === day && entry.fields.some(id => selected.some(field => field.id === id))));
        if (active.some(Boolean)) eligible = true;
        graphRows.push({ label: mode, active });
      }
      if (!rows.length) throw new Error('Choose the fields you want to include.');
      if (!eligible) throw new Error('No entries support the selected fields in this period. Choose another date or record an activity first.');
      if ($('#poster-graphic').checked && period.value === 'week') graphic = { dates, rows: graphRows };
      heading = { day: 'Daily recap', week: 'Weekly recap', month: 'Monthly recap' }[period.value];
      periodLabel = limits.start === limits.end ? labelDate(limits.start) : `${labelDate(limits.start)} – ${labelDate(limits.end)}`;
    }
    if (rows.length > 6) throw new Error('Choose up to six fields for this composition.');
    const clean = {
      schema: 'your-own.p07.snapshot.v1', template: `p07-${kind.value}-v1`, kind: kind.value,
      width: 1080, height: 1350, heading, period: periodLabel,
      author: $('#poster-author').value.trim(), palette: $('#poster-palette').value, variant: $('#poster-theme').value,
      rows, sample: true,
    };
    if (!clean.author) throw new Error('Enter an author label.');
    if (graphic) clean.graphic = graphic;
    if (basis) clean.basis = basis;
    const reflection = $('#poster-reflection').value.trim();
    if (reflection) clean.reflection = reflection;
    return clean;
  }

  function configurePeriod() {
    const month = period.value === 'month';
    const previous = day.value;
    day.type = month ? 'month' : 'date';
    day.min = month ? '2026-01' : '2026-01-01';
    day.max = month ? '2026-10' : sampleToday;
    day.value = month ? previous.slice(0, 7) : previous.length === 7 ? `${previous}-01` : previous;
    $('#poster-date-label').firstChild.textContent = month ? 'Month' : period.value === 'week' ? 'Week ending' : 'Date';
    const recap = kind.value === 'recap';
    $('.poster-period').hidden = !recap;
    $('#poster-graphic-label').hidden = !recap || period.value !== 'week';
    $('#poster-basis-label').hidden = kind.value !== 'plan';
    day.disabled = !recap;
  }

  async function prepare(event) {
    event.preventDefault();
    clearPreview();
    $('#prepare-poster').disabled = true;
    $('#poster-preview').setAttribute('aria-busy', 'true');
    $('#poster-status').textContent = 'Preparing selected fields…';
    const ticket = serial;
    let src;
    try {
      const chosen = snapshot();
      const text = posterRenderer.text(chosen);
      if ($('#poster-fail').checked) {
        $('#poster-fail').checked = false;
        throw new Error('Sample preview failure. Your selection is still here. Retry preview.');
      }
      const blob = await posterRenderer.image(chosen);
      if (ticket !== serial) return;
      if (JSON.stringify(snapshot()) !== JSON.stringify(chosen)) {
        clearPreview('Selected source data changed. Prepare a new preview.');
        return;
      }
      src = url(blob);
      const image = element('img', '');
      image.width = chosen.width;
      image.height = chosen.height;
      image.src = src;
      image.alt = text;
      await image.decode();
      if (ticket !== serial) { revoke(src); return; }
      if (JSON.stringify(snapshot()) !== JSON.stringify(chosen)) {
        revoke(src);
        clearPreview('Selected source data changed. Prepare a new preview.');
        return;
      }
      ready = { snapshot: JSON.parse(JSON.stringify(chosen)), text, blob, src };
      $('#poster-preview').replaceChildren(image);
      $('#poster-text').textContent = text;
      $('#poster-review').hidden = false;
      $('#poster-status').textContent = 'Ready. Review the image and text before exporting.';
      $('#prepare-poster').textContent = 'Prepare preview';
      if (!$('#poster-page').hidden) {
        $('#poster-preview-heading').focus({ preventScroll: true });
        $('#poster-preview-heading').scrollIntoView({ block: 'start' });
      }
    } catch (error) {
      if (src) revoke(src);
      if (ticket !== serial) return;
      $('#poster-status').textContent = error.message;
      $('#prepare-poster').textContent = 'Retry preview';
    } finally {
      if (ticket === serial) {
        $('#poster-preview').removeAttribute('aria-busy');
        $('#prepare-poster').disabled = false;
      }
    }
  }

  function exportFiles(item) {
    exportDraft = item === ready;
    for (const value of exportUrls) revoke(value);
    const image = url(item.blob);
    const text = url(new Blob([item.text], { type: 'text/plain;charset=utf-8' }));
    const json = url(new Blob([JSON.stringify(item.snapshot, null, 2)], { type: 'application/json' }));
    exportUrls = [image, text, json];
    const files = element('div', '');
    files.className = 'poster-downloads';
    exportPanel = files;
    for (const [index, extension, label] of [[0, 'png', 'Download PNG'], [1, 'txt', 'Download text'], [2, 'json', 'Download selected snapshot']]) {
      const link = element('a', label);
      link.href = exportUrls[index];
      link.download = `your-own-p07.${extension}`;
      files.append(link);
    }
    show('Export privately', element('p', 'Downloaded copies and screenshots cannot be recalled. Nothing is published to Circle.'), element('p', item.text), files);
  }

  function savedView() {
    const list = $('#poster-snapshots');
    list.replaceChildren();
    $('#poster-saved').hidden = !saved.length;
    for (const item of saved) {
      const row = element('div', '');
      row.className = 'saved-poster';
      row.append(element('h3', item.snapshot.heading), element('p', item.snapshot.period), action('View snapshot', () => {
        const image = element('img', '');
        image.src = item.src;
        image.width = 1080;
        image.height = 1350;
        image.alt = item.text;
        show('Saved snapshot', image, element('p', item.text), action('Export files', () => exportFiles(item)));
      }), action('Remove from tab', () => {
        saved.splice(saved.indexOf(item), 1);
        revoke(item.src);
        savedView();
        $('#poster-preview-heading').focus();
      }));
      list.append(row);
    }
  }

  function open() {
    if (!opened) {
      day.value = date(selected).toISOString().slice(0, 10);
      opened = true;
    }
    configurePeriod();
    refreshOptions();
  }
  $('#create-poster').onclick = () => {
    progressScroll = globalThis.scrollY;
    navigate('poster-page');
  };
  $('#poster-back').onclick = () => {
    navigate('progress');
    $('#create-poster').focus({ preventScroll: true });
    globalThis.scrollTo(0, progressScroll);
  };
  for (const input of doc.querySelectorAll('#poster-form input, #poster-form select, #poster-form textarea')) {
    input.addEventListener('input', () => {
      if (input === kind || input === period) configurePeriod();
      refreshOptions();
      clearPreview();
    });
  }
  $('#poster-form').onsubmit = prepare;
  $('#save-poster').onclick = () => {
    if (!ready) return;
    if (saved.length >= 6) {
      $('#poster-status').textContent = 'This tab holds six snapshots. Remove one before saving another.';
      return;
    }
    saved.push({ ...ready, src: url(ready.blob) });
    savedView();
    $('#poster-status').textContent = 'Snapshot saved in this tab only. Reloading clears it.';
  };
  $('#export-poster').onclick = () => { if (ready) exportFiles(ready); };
  $('#review-circle').onclick = () => {
    if (!ready) return;
    const candidate = ready;
    const catalog = data();
    const selectedModes = kind.value === 'plan' ? ['Money'] : kind.value === 'entry'
      ? [entries(catalog).find(entry => entry.key === entryKey)?.mode]
      : [...catalog.keys()].filter(mode => [...selections].some(id => id.startsWith(`${mode}:`)));
    doc.dispatchEvent(new globalThis.CustomEvent('circlecompose', { detail: {
      snapshot: JSON.parse(JSON.stringify(candidate.snapshot)), text: candidate.text, blob: candidate.blob,
      current: () => {
        try { return ready === candidate && JSON.stringify(snapshot()) === JSON.stringify(candidate.snapshot); }
        catch { return false; }
      },
      pending: () => selectedModes.filter(mode => pendingChanges.get(mode)?.count),
    } }));
  };
  doc.addEventListener('posteropen', open);
  doc.addEventListener('posterchange', () => {
    if (!opened) return;
    refreshOptions();
    if (ready) {
      try { if (JSON.stringify(snapshot()) !== JSON.stringify(ready.snapshot)) clearPreview('Selected source data changed. Prepare a new preview. Saved snapshots stay unchanged.'); }
      catch { clearPreview('Selected source data is no longer available. Choose fields and prepare again.'); }
    }
  });
  globalThis.addEventListener('pagehide', () => { for (const value of urls) globalThis.URL.revokeObjectURL(value); });
}
