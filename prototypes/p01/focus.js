/* global $, doc, element, checkbox, action, show, dialog, render, retainFocus, navigate, visible, tasks, done, completed:writable, sessions:writable, posterSources, posterId, sampleToday */
'use strict';

{
  const sampleDate = '2026-10-12';
  const history = [];
  const lengths = [25, 5, 15];
  const now = () => globalThis.performance.now();
  const toggle = $('#toggle');
  const finish = $('#finish');
  const rest = $('#rest');
  const filter = $('#task-filter');
  let current = null;
  let offer = 0;
  let message = '';
  let endPrompt = null;

  function field(title, value = '', type = 'text') {
    const label = element('label', title);
    const input = element('input', '');
    input.type = type;
    input.value = value;
    input.maxLength = 120;
    label.append(input);
    return input;
  }

  function choice(title, options, index) {
    const label = element('label', title);
    const select = element('select', '');
    for (const text of options) select.append(element('option', text));
    select.selectedIndex = Math.max(0, index);
    label.append(select);
    return select;
  }

  function form(title, inputs, submit, save) {
    const button = element('button', submit);
    button.className = 'primary';
    show(title, ...inputs.map(input => input.parentElement), button);
    $('#dialog-form').onsubmit = event => {
      event.preventDefault();
      dialog.close();
      save();
    };
    inputs[0].focus();
  }

  function metadata(item) {
    const task = choice('Task (optional)', ['No task', ...tasks.map(t => t.title)], tasks.indexOf(item.task) + 1);
    const label = field('Label (optional)', item.label);
    task.onchange = () => { label.value = tasks[task.selectedIndex - 1]?.label || ''; };
    return {
      inputs: [task, label],
      read: () => ({ task: tasks[task.selectedIndex - 1], label: label.value.trim() }),
    };
  }

  function removeButton(title, remove) {
    $('#content').append(action(title, () => {
      show(`${title}?`, action('Cancel', () => dialog.close()), action(title, () => {
        dialog.close();
        remove();
        refresh();
      }));
    }));
  }

  function taskForm(item) {
    const title = field('Title', item?.title);
    title.required = true;
    title.pattern = '.*\\S.*';
    const due = field('Due date (optional)', item?.due, 'date');
    const label = field('Label (optional)', item?.label);
    const suggestions = element('datalist', '');
    suggestions.id = 'labels';
    for (const name of new Set(['Work', 'Study', 'Personal', ...tasks.map(t => t.label).filter(Boolean)])) {
      suggestions.append(element('option', name));
    }
    label.setAttribute('list', 'labels');
    label.parentElement.append(suggestions);
    const note = field('Private note (optional)', item?.note);
    const pin = checkbox('Show on Today', item?.today ?? true, () => {}).querySelector('input');
    form(item ? 'Edit task' : 'Add task', [title, pin, due, label, note], 'Save task', () => {
      const task = item || {};
      Object.assign(task, { title: title.value.trim(), due: due.value, label: label.value.trim(), note: note.value.trim(), today: pin.checked });
      if (!item) tasks.push(task);
      if (!matches(task)) filter.value = 'All tasks';
      refresh();
    });
    if (item) removeButton('Delete task', () => {
      tasks.splice(tasks.indexOf(item), 1);
      done.delete(item);
      for (const record of [...history, current]) if (record?.task === item) record.task = undefined;
    });
  }

  function matches(task) {
    switch (filter.value) {
      case 'Today': return task.today;
      case 'Upcoming': return !done.has(task) && task.due > sampleDate;
      case 'Overdue': return !done.has(task) && task.due && task.due < sampleDate;
      case 'Completed': return done.has(task);
      default: return true;
    }
  }

  function drawTasks() {
    for (const list of [$('#tasks'), $('#task-list')]) {
      list.replaceChildren();
      for (const task of tasks.filter(t => list.id === 'tasks' ? t.today : matches(t))) {
        const row = element('div', '');
        const label = checkbox(task.title, done.has(task), checked => {
          if (checked) done.add(task);
          else done.delete(task);
          refresh();
          const index = tasks.filter(t => list.id === 'tasks' ? t.today : matches(t)).indexOf(task);
          (list.children[index]?.querySelector('input') || filter).focus({ preventScroll: true });
        });
        row.append(label);
        if (list.id !== 'tasks') {
          const info = [task.label, task.due && `Due ${task.due}`, task.note].filter(Boolean);
          if (info.length) row.append(element('small', info.join(' · ')));
          const edit = action('Edit', () => taskForm(task));
          edit.className = 'plain';
          edit.setAttribute('aria-label', `Edit ${task.title}`);
          const start = action('Start focus', () => setup(task));
          start.className = 'plain task-start';
          start.setAttribute('aria-label', `Start focus on ${task.title}`);
          start.hidden = !!current;
          row.append(edit, start);
        }
        list.append(row);
      }
      if (!list.children.length) list.append(element('p', 'No tasks in this list.'));
    }
  }

  function setup(task) {
    if (current) return;
    const mode = choice('Timer', ['Pomodoro', 'Stopwatch'], 0);
    const minutes = ['Focus', 'Short break', 'Long break'].map((name, i) => {
      const input = field(`${name} (minutes)`, lengths[i], 'number');
      input.required = true;
      input.min = 1;
      input.max = 180;
      return input;
    });
    mode.onchange = () => {
      for (const input of minutes) input.parentElement.hidden = input.disabled = !!mode.selectedIndex;
    };
    const meta = metadata({ task, label: task?.label });
    form('Start focus', [mode, ...minutes, ...meta.inputs], 'Start', () => {
      if (!mode.selectedIndex) minutes.forEach((input, i) => { lengths[i] = input.valueAsNumber; });
      begin({ kind: mode.value, limit: mode.selectedIndex ? Infinity : lengths[0] * 60000, ...meta.read() });
    });
  }

  function begin(options) {
    current = { ...options, elapsed: 0, since: now() };
    offer = 0;
    refresh();
    toggle.focus();
    $('#timer').scrollIntoView({ block: 'nearest' });
  }

  function duration(seconds) {
    return `${Math.floor(seconds / 60)} min ${seconds % 60} s`;
  }

  function historyView() {
    completed = history.reduce((sum, entry) => sum + entry.seconds, 0);
    sessions = history.filter(entry => entry.status === 'Completed').length;
    $('#focus-summary').textContent = `${duration(completed)} focused · Completed sessions: ${sessions} · Tasks done: ${done.size}`;
    $('#session-list').hidden = !history.length;
    const list = $('#history');
    list.replaceChildren();
    for (const entry of history) {
      const row = element('div', '');
      row.append(element('strong', `${entry.kind} · ${duration(entry.seconds)}`));
      row.append(element('small', [entry.status, entry.task?.title, entry.label, entry.note].filter(Boolean).join(' · ')));
      const edit = action('Edit session', () => {
        const meta = metadata(entry);
        const note = field('Private note (optional)', entry.note);
        form(duration(entry.seconds), [...meta.inputs, note], 'Save changes', () => {
          Object.assign(entry, meta.read(), { note: note.value.trim() });
          refresh();
        });
        removeButton('Delete session', () => {
          history.splice(history.indexOf(entry), 1);
          offer = 0;
          message = 'Session deleted';
        });
      });
      edit.className = 'plain';
      row.append(edit);
      list.append(row);
    }
  }

  function refresh() {
    const restoreTask = retainFocus('#tasks,#task-list', '#task-filter');
    const restoreSession = retainFocus('#history', '#toggle');
    drawTasks();
    historyView();
    render();
    restoreTask();
    restoreSession();
  }

  function elapsed() {
    return current.elapsed + (current.since === null ? 0 : now() - current.since);
  }

  function end(status) {
    const session = current;
    const seconds = Math.floor(Math.min(session.limit, elapsed()) / 1000);
    current = null;
    if (session.break) message = status ? 'Break finished' : 'Break ended';
    else if (!status || !seconds) message = status ? 'Under one second. No time recorded.' : 'Session discarded';
    else {
      history.unshift({ ...session, status, seconds });
      message = `${status} · ${duration(seconds)}`;
      if (status === 'Completed' && session.kind === 'Pomodoro') {
        const intervals = history.filter(entry => entry.kind === 'Pomodoro' && entry.status === 'Completed').length;
        offer = intervals % 4 ? 1 : 2;
      }
    }
    if (endPrompt?.isConnected && dialog.open) dialog.close();
    endPrompt = null;
    refresh();
  }

  function tick() {
    if (!current) return;
    const ms = elapsed();
    if (ms >= current.limit) return end('Completed');
    const seconds = current.limit === Infinity ? Math.floor(ms / 1000) : Math.ceil((current.limit - ms) / 1000);
    const text = [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':');
    const clock = $('#clock');
    if (clock.textContent !== text) {
      clock.replaceChildren(...Array.from(text, digit => element('span', digit)));
      clock.setAttribute('aria-label', duration(seconds));
    }
  }

  function drawTimer() {
    const paused = current?.since === null;
    const stopwatch = current?.kind === 'Stopwatch';
    $('#timer').hidden = !visible.has('Focus') && !current;
    $('#attached').textContent = visible.has('Focus') ? [current?.task?.title, current?.label].filter(Boolean).join(' · ') : '';
    $('#phase').textContent = current ? `${current.kind} · ${paused ? 'Paused' : stopwatch ? 'Elapsed' : 'Remaining'}` : message || 'Pomodoro or stopwatch';
    toggle.textContent = !current ? 'Start focus' : paused ? 'Resume' : 'Pause';
    finish.hidden = !current;
    finish.textContent = current?.break ? 'End break' : stopwatch ? 'Finish' : 'Finish early';
    rest.hidden = !offer;
    if (offer) rest.textContent = `Start ${offer === 1 ? 'short' : 'long'} break · ${lengths[offer]} min`;
    tick();
  }

  rest.onclick = () => begin({ kind: offer === 1 ? 'Short break' : 'Long break', limit: lengths[offer] * 60000, break: true });
  toggle.onclick = () => {
    if (!current) return setup();
    tick();
    if (!current) return;
    if (current.since === null) current.since = now();
    else {
      current.elapsed = elapsed();
      current.since = null;
    }
    drawTimer();
  };
  finish.onclick = () => {
    tick();
    if (!current) return;
    if (current.break) return end(null);
    const watch = current.kind === 'Stopwatch';
    const save = action(watch ? 'Save session' : 'Save interrupted session', () => {
      tick();
      if (current) end(watch ? 'Completed' : 'Interrupted');
    });
    save.className = 'primary';
    endPrompt = element('p', current.since === null ? 'Timer paused.' : 'The timer runs until you save or discard.');
    show('End this session?', save, action('Discard session', () => {
      endPrompt.textContent = 'No focus time will be recorded.';
      show('Discard this session?', endPrompt, action('Keep session', () => dialog.close()), action('Discard session', () => {
        tick();
        if (current) end(null);
      }));
    }), endPrompt);
  };
  filter.onchange = drawTasks;
  $('#add').onclick = $('#new-task').onclick = () => taskForm();
  $('#open-focus').onclick = () => navigate('focus-page');
  $('#back-today').onclick = () => navigate('today');
  doc.addEventListener('focuschange', drawTimer);
  globalThis.setInterval(() => { if (current && current.since !== null) tick(); }, 200);
  posterSources.set('Focus', ({ start, end }) => {
    const inPeriod = start <= sampleToday && sampleToday <= end;
    const fields = [
      { id: 'time', label: 'Focused time', value: duration(completed), default: true },
      { id: 'sessions', label: 'Completed sessions', value: String(sessions) },
      { id: 'tasks', label: 'Completed tasks', value: String(done.size) },
    ];
    const entries = history.map(entry => ({
      id: posterId(entry), label: `${entry.kind} · ${duration(entry.seconds)} · ${entry.status}`,
      day: sampleToday, heading: 'Focus session',
      fields: [
        { id: 'time', label: 'Focused time', value: duration(entry.seconds), default: true },
        { id: 'status', label: 'Session', value: entry.status, default: true },
        ...(entry.task ? [{ id: 'title', label: 'Task title', value: entry.task.title }] : []),
      ],
    }));
    for (const task of done) entries.push({
      id: `task-${posterId(task)}`, label: 'Completed task', day: sampleToday, heading: 'Task completed',
      fields: [
        { id: 'tasks', label: 'Completed tasks', value: '1', default: true },
        { id: 'title', label: 'Task title', value: task.title },
      ],
    });
    return {
      fields: fields.map(field => ({ ...field, value: inPeriod ? field.value : field.id === 'time' ? '0 min 0 s' : '0' })),
      days: inPeriod ? [{ day: sampleToday, fields: [...(completed ? ['time'] : []), ...(sessions ? ['sessions'] : []), ...(done.size ? ['tasks'] : [])] }] : [],
      entries,
    };
  });
  refresh();
}
