/* global $, doc, element, action, show, dialog, navigate, render, readingDays, sampleToday, sampleWeek, date, today, posterSources, posterId, firstUse */
'use strict';

{
  const shelf = $('#shelf');
  const books = [
    {
      title: 'The Wind in the Willows', author: 'Kenneth Grahame', shelf: 'Reading',
      entries: [5, 7, 8, 9, 10].map((day, i) => ({ day: `2026-10-${String(day).padStart(2, '0')}`, page: (i + 1) * 8 })),
    },
    {
      title: 'The Adventures of Sherlock Holmes', author: 'Arthur Conan Doyle', shelf: 'Reading',
      total: 320, entries: [{ day: '2026-09-30', page: 32 }],
    },
    { title: 'A Room with a View', author: 'E. M. Forster', shelf: 'Want to Read', entries: [] },
  ];
  if (firstUse) books.length = 0;
  let book = books[0];
  let weekly = 0;
  let yearly = 0;
  const position = item => item.entries.at(-1)?.page ?? 0;
  const pageText = item => `Page ${position(item)}${item.total ? ` of ${item.total}` : ''}`;
  const displayDate = day => new Date(day).toLocaleDateString('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short' });

  function recalculate() {
    readingDays.clear();
    function add(day, pages, finished) {
      const totals = readingDays.get(day) || { pages: 0, finished: 0 };
      totals.pages += pages;
      totals.finished += finished;
      readingDays.set(day, totals);
    }
    for (const item of books) {
      let prior = 0;
      for (const entry of item.entries) {
        if (entry.page > prior) add(entry.day, entry.page - prior, 0);
        prior = entry.page;
      }
      if (item.finished) add(item.finished, 0, 1);
    }
    const week = Array.from({ length: 7 }, (_, i) => date(today - 6 + i).toISOString().slice(0, 10));
    sampleWeek.Read = week.slice(0, 6).map(day => readingDays.has(day));
    const days = week.filter(day => readingDays.has(day));
    const pages = days.reduce((sum, day) => sum + readingDays.get(day).pages, 0);
    const count = books.filter(item => item.finished).length;
    const stats = $('#reading-stats');
    stats.replaceChildren();
    for (const [label, value] of [
      ['Books in progress', books.filter(item => item.shelf === 'Reading').length],
      ['Pages advanced · 6–12 Oct', pages],
      ['Reading days · 6–12 Oct', weekly ? `${days.length} of ${weekly}` : days.length],
      ['Books finished · 2026', yearly ? `${count} of ${yearly}` : count],
    ]) stats.append(element('dt', label), element('dd', value));
  }

  function field(label, type, value, min, max) {
    const parent = element('label', label);
    const input = element('input', '');
    input.type = type;
    input.value = value ?? '';
    if (type === 'text') input.maxLength = 240;
    if (min != null) input.min = min;
    if (max != null) input.max = max;
    parent.append(input);
    return input;
  }

  function editor(title, fields, submit, save) {
    const button = element('button', submit);
    button.type = 'submit';
    button.className = 'primary';
    show(title, ...fields.map(input => input.parentElement), button);
    $('#dialog-form').onsubmit = event => {
      event.preventDefault();
      save();
    };
    fields[0].focus();
  }

  function confirm(title, description, accept, commit, cancel = 'Cancel') {
    show(title, element('p', description), action(cancel, () => dialog.close()), action(accept, commit));
  }

  function refresh(message = '') {
    dialog.close();
    const source = doc.activeElement;
    const origin = source.closest('#book, #reading-now, #books');
    recalculate();
    drawToday();
    drawShelf();
    $('#read-notice').textContent = message;
    render(message);
    if (origin && !source.isConnected) {
      const name = source.getAttribute('aria-label');
      const replacement = name && Array.from(origin.querySelectorAll('button')).find(button => button.getAttribute('aria-label') === name);
      const fallback = origin.id === 'reading-now' ? $('#open-read') : book ? $('#book') : shelf;
      (replacement || fallback).focus({ preventScroll: true });
    }
  }

  function selectBook(item) {
    book = item;
    if (item) shelf.value = item.shelf;
  }

  function finish(item, day) {
    confirm('Mark as finished?', `${item.title} · ${displayDate(day)}. This stays private.`, 'Mark as finished', () => {
      item.finished = day;
      item.shelf = 'Finished';
      selectBook(item);
      refresh(`${item.title} moved to Finished.`);
    }, 'Keep reading');
  }

  function bookForm(item) {
    const title = field('Title', 'text', item?.title);
    title.pattern = '.*\\S.*';
    title.required = true;
    const status = shelf.cloneNode(true);
    status.removeAttribute('id');
    status.value = item?.shelf || ($('#read-page').hidden ? 'Reading' : shelf.value);
    element('label', 'Shelf').append(status);
    const author = field('Author (optional)', 'text', item?.author);
    const total = field('Total pages (optional)', 'number', item?.total, Math.max(1, item ? position(item) : 0), 999999);
    const start = field('Started (optional)', 'date', item?.start, '2026-01-01', item?.entries[0]?.day || sampleToday);
    const end = field('Finished on', 'date', item?.finished || sampleToday, '2026-01-01', sampleToday);
    const note = field('Private note (optional)', 'text', item?.note);
    const update = () => {
      end.parentElement.hidden = end.disabled = status.value !== 'Finished';
      end.min = item?.entries.at(-1)?.day || start.value || '2026-01-01';
    };
    status.onchange = start.oninput = update;
    update();
    editor(item ? 'Edit book' : 'Add book', [title, status, author, total, start, end, note], 'Save book', () => {
      const commit = () => {
        const target = item || { entries: [] };
        Object.assign(target, {
          title: title.value.trim(), author: author.value.trim(), total: total.valueAsNumber || null,
          start: start.value, note: note.value.trim(), shelf: status.value, finished: end.disabled ? null : end.value || sampleToday,
        });
        if (!item) books.push(target);
        selectBook(target);
        refresh(`${target.title} saved.`);
      };
      if (!end.disabled && !item?.finished) {
        confirm('Mark as finished?', `${title.value} will count once on ${displayDate(end.value || sampleToday)}. Nothing will be published.`, 'Mark as finished', commit);
      } else commit();
    });
  }

  function pageForm(item, existing) {
    const input = field('Current page', 'number', existing?.page ?? position(item), 0, item.total || 999999);
    const day = field('Reading date', 'date', existing?.day || sampleToday, item.start || '2026-01-01', item.finished || sampleToday);
    input.required = day.required = true;
    input.oninput = day.oninput = () => input.setCustomValidity('');
    editor(item.title, [input, day], existing ? 'Save correction' : 'Save page', () => {
      const entry = { page: input.valueAsNumber, day: day.value };
      const ordered = item.entries.map(value => value === existing ? entry : value);
      if (!existing) ordered.push(entry);
      ordered.sort((a, b) => a.day.localeCompare(b.day));
      const i = ordered.indexOf(entry);
      const lower = ordered[i - 1]?.page ?? 0;
      const upper = ordered[i + 1]?.page ?? item.total;
      if (entry.page < lower || (upper != null && entry.page > upper)) {
        input.setCustomValidity(`For this date enter ${upper != null ? `${lower} to ${upper}` : `at least ${lower}`}. To correct a past update, edit its history entry.`);
        input.reportValidity();
        return;
      }
      item.entries = ordered;
      selectBook(item);
      refresh(`Saved page ${entry.page} for ${displayDate(entry.day)}.`);
      if (item.shelf === 'Reading' && item.total === entry.page && i === ordered.length - 1) finish(item, entry.day);
    });
    $('#content').prepend(element('p', `Last position: ${pageText(item)}`));
    input.select();
    if (existing) $('#content').append(action('Delete entry', () => {
      confirm('Delete entry?', `Page ${existing.page} on ${displayDate(existing.day)}. Reading totals will be recalculated.`, 'Delete entry', () => {
        item.entries.splice(item.entries.indexOf(existing), 1);
        refresh('Page history updated.');
      });
    }));
  }

  function updateButton(item) {
    const button = action('Update page', () => pageForm(item));
    button.setAttribute('aria-label', `Update page for ${item.title}`);
    return button;
  }

  function drawToday() {
    const list = $('#reading-now');
    list.replaceChildren();
    for (const item of books.filter(value => value.shelf === 'Reading')) {
      const block = element('div', '');
      block.append(element('h3', item.title));
      if (item.author) block.append(element('p', item.author));
      const row = element('div', '');
      row.className = 'row';
      const button = updateButton(item);
      if (!list.children.length) button.id = 'update';
      row.append(element('span', pageText(item)), button);
      block.append(row);
      list.append(block);
    }
    if (!list.children.length) list.append(element('p', 'No books in progress.'), action('Add book', () => bookForm()));
  }

  function drawShelf() {
    const list = $('#books');
    const items = books.filter(item => item.shelf === shelf.value);
    if (!items.includes(book)) book = items[0];
    list.replaceChildren();
    items.forEach((item, index) => {
      const button = action('', () => {
        book = item;
        drawShelf();
        $('#book').focus({ preventScroll: true });
        $('#book').scrollIntoView({ block: 'start' });
      });
      button.setAttribute('aria-pressed', item === book);
      const text = element('span', '');
      text.append(element('strong', item.title));
      if (item.author) text.append(element('small', item.author));
      button.append(element('span', String(index + 1).padStart(2, '0')), text);
      if (item.shelf !== 'Want to Read') button.append(element('span', pageText(item)));
      list.append(button);
    });
    if (!items.length) list.append(element('p', books.length ? 'No books on this shelf. Choose another shelf or add a book.' : 'Add your first book to begin.'));
    const view = $('#book');
    view.replaceChildren();
    view.hidden = !book;
    if (!book) return;
    const title = element('h2', book.title);
    title.id = 'book-title';
    view.append(title);
    if (book.author) view.append(element('p', book.author));
    if (book.shelf !== 'Want to Read') view.append(element('strong', pageText(book)));
    if (book.finished) view.append(element('p', `Finished ${displayDate(book.finished)}`));
    const controls = element('div', '');
    controls.className = 'actions';
    if (book.shelf === 'Reading') {
      controls.append(updateButton(book), action('Mark as finished', () => finish(book, sampleToday)));
    } else if (book.shelf === 'Want to Read') {
      controls.append(action('Start reading', () => {
        book.shelf = 'Reading';
        shelf.value = book.shelf;
        refresh('Moved to Reading.');
      }));
    }
    controls.append(action('Edit book', () => bookForm(book)));
    view.append(controls);
    if (book.note) view.append(element('h3', 'Private note'), element('p', book.note));
    if (book.entries.length) view.append(element('h3', 'Page history'));
    book.entries.forEach((entry, i) => {
      const row = element('div', '');
      row.className = 'row history-entry';
      const delta = entry.page - (book.entries[i - 1]?.page ?? 0);
      const edit = action('Edit', () => pageForm(book, entry));
      edit.className = 'plain';
      edit.setAttribute('aria-label', `Edit page ${entry.page} on ${displayDate(entry.day)}`);
      row.append(element('span', displayDate(entry.day)), element('span', `Page ${entry.page} (+${delta})`), edit);
      view.append(row);
    });
    const remove = action('Remove book', () => {
      confirm('Remove book?', `Removing ${book.title} deletes its history and recalculates reading totals. This does not recall saved snapshots, posts or downloaded copies.`, 'Remove book', () => {
        books.splice(books.indexOf(book), 1);
        refresh('Book removed.');
      });
    });
    remove.className = 'plain';
    view.append(remove);
  }

  $('#goals').onclick = () => {
    const days = field('Reading days per week', 'number', weekly || '', 1, 7);
    const count = field('Books to finish in 2026', 'number', yearly || '', 1, 9999);
    editor('Reading goals', [days, count], 'Save goals', () => {
      weekly = days.valueAsNumber || 0;
      yearly = count.valueAsNumber || 0;
      refresh('Reading goals updated.');
    });
    $('#content').prepend(element('p', 'Leave a field empty to remove that goal.'));
  };
  $('#open-read').onclick = () => navigate('read-page');
  $('#read-back').onclick = () => navigate('today');
  $('#add-book').onclick = () => bookForm();
  shelf.onchange = drawShelf;
  posterSources.set('Read', ({ start, end }) => {
    const days = new Map();
    const entries = [];
    const include = (day, id) => {
      if (day < start || day > end) return;
      if (!days.has(day)) days.set(day, new Set());
      days.get(day).add(id);
    };
    let pages = 0;
    let finished = 0;
    for (const item of books) {
      let prior = 0;
      for (const entry of item.entries) {
        const delta = entry.page - prior;
        prior = entry.page;
        if (delta <= 0) continue;
        include(entry.day, 'pages');
        if (entry.day >= start && entry.day <= end) pages += delta;
        entries.push({
          id: posterId(entry), label: `${item.title} · ${displayDate(entry.day)} · +${delta} pages`,
          day: entry.day, heading: 'Reading update',
          fields: [
            { id: 'pages', label: 'Pages advanced', value: String(delta), default: true },
            { id: 'book', label: 'Book title', value: item.title, default: true },
            { id: 'position', label: 'Current page', value: String(entry.page) },
          ],
        });
      }
      if (item.finished) {
        include(item.finished, 'finished');
        if (item.finished >= start && item.finished <= end) finished++;
        entries.push({
          id: `finish-${posterId(item)}`, label: `${item.title} · Finished`, day: item.finished, heading: 'Book finished',
          fields: [
            { id: 'finished', label: 'Books finished', value: '1', default: true },
            { id: 'book', label: 'Book title', value: item.title, default: true },
          ],
        });
      }
    }
    return {
      fields: [
        { id: 'pages', label: 'Pages advanced', value: String(pages), default: true },
        { id: 'finished', label: 'Books finished', value: String(finished) },
        { id: 'days', label: 'Reading days', value: String(days.size) },
      ],
      days: [...days].map(([day, ids]) => ({ day, fields: [...ids, 'days'] })), entries,
    };
  });
  refresh();
}
