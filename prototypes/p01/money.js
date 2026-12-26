/* global $, doc, element, action, show, dialog, navigate, render, retainFocus, sampleToday, sampleWeek, moneyDays, date, today, posterSources, posterId, firstUse, previewPreferences, pendingChanges */
'use strict';

{
  const currency = { code: 'IDR', precision: 0 };
  const accounts = [
    { name: 'Cash', type: 'Cash', opening: 500000n, since: '2026-01-01' },
    { name: 'Bank', type: 'Bank', opening: 1000000n, since: '2026-01-01' },
  ];
  if (firstUse) accounts.length = 0;
  const transactions = [];
  const plans = new Map();
  const goals = [];
  const types = ['Expense', 'Income', 'Transfer', 'Adjustment'];
  const categories = new Set(['Food', 'Transport', 'Books', 'Other']);
  const month = $('#money-month');
  const hidden = 'Amounts hidden';
  let masked = true;
  let selected;
  let filters = {};
  const fmt = new Intl.NumberFormat('en-US', { maximumFractionDigits: currency.precision });
  const amount = n => masked ? hidden : `${n < 0n ? '−' : ''}Rp${fmt.format(n < 0n ? -n : n)}`;
  const sum = rows => rows.reduce((total, row) => total + row.value, 0n);
  const dayLabel = key => new Date(key).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const activeAccounts = () => accounts.filter(a => !a.archived);
  const involves = (row, account) => row.from === account || row.to === account;
  const category = row => row.to ? `${row.from.name} to ${row.to.name}` : row.category || row.from.name;
  const reviews = new Set();
  const failedSave = 'Sample save failed. No balances changed. Your draft is still here.';
  const report = () => transactions.filter(row => row.day.startsWith(month.value));
  const title = () => month.selectedOptions[0].textContent;
  const history = account => transactions.filter(row => involves(row, account));
  const button = (text, click) => {
    const control = action(text, click);
    control.className = 'plain';
    return control;
  };

  // A transfer is one record. Both account views derive their side from it.
  function balance(account, omit) {
    return history(account).reduce((total, row) => {
      if (row === omit) return total;
      if (row.kind === 'Income' || row.to === account) return total + row.value;
      return total - row.value;
    }, account.opening);
  }

  function pair(parent, name, value) {
    parent.append(element('dt', name), element('dd', value));
  }

  function field(label, value = '', type = 'text', required = true) {
    const input = element('input', '');
    input.type = type;
    input.required = required;
    input.value = value;
    if (type === 'date') {
      input.min = '2026-01-01';
      input.max = sampleToday;
    } else if (type === 'text') {
      input.maxLength = 80;
      input.pattern = '.*\\S.*';
    }
    element('label', label).append(input);
    return input;
  }

  function money(label, value, optional = false, zero = false) {
    const input = field(`${label} (${currency.code})`, value == null ? '' : String(value), 'text', !optional);
    input.inputMode = 'numeric';
    input.maxLength = 18;
    input.pattern = zero ? '[0-9]{1,18}' : '0*[1-9][0-9]{0,17}';
    input.title = 'Enter whole rupiah using digits only.';
    input.read = () => BigInt(input.value || '0');
    return input;
  }

  function choice(label, options, value) {
    const control = element('select', '');
    for (const option of options) control.append(element('option', option.name ?? option));
    control.selectedIndex = Math.max(0, options.indexOf(value));
    control.read = () => options[control.selectedIndex];
    element('label', label).append(control);
    return control;
  }

  function form(heading, fields, submit, save) {
    const primary = element('button', submit);
    primary.type = 'submit';
    primary.className = 'primary';
    const warning = element('p', '');
    warning.setAttribute('role', 'alert');
    warning.hidden = true;
    show(heading, ...fields.map(input => input.parentElement), warning, primary);
    const clear = () => { warning.hidden = true; primary.textContent = primary.dataset.label || submit; };
    for (const input of fields) input.oninput = clear;
    $('#dialog-form').onsubmit = event => {
      event.preventDefault();
      const error = save(!warning.hidden && primary.textContent === 'Save expense');
      if (!error) return;
      warning.textContent = error;
      warning.hidden = false;
      primary.textContent = primary.dataset.label || submit;
      if (error === negativeWarning) primary.textContent = 'Save expense';
      if (error === failedSave) primary.textContent = 'Try again';
      warning.scrollIntoView({ block: 'nearest' });
    };
    fields[0].focus();
    return primary;
  }

  function confirmDelete(heading, description, remove) {
    show(heading, element('p', description), action('Cancel', () => dialog.close()), action('Delete', () => {
      remove();
      refresh('Deleted. Totals updated.');
    }));
  }

  function refresh(message = '') {
    const pending = transactions.filter(row => row.pending);
    pendingChanges.set('Money', { count: pending.length });
    previewPreferences.moneyLocked = !!(accounts.length || transactions.length || plans.size || goals.length);
    dialog.close();
    const restoreAccount = retainFocus('#wallets', '#add-wallet');
    const restoreGoal = retainFocus('#goals-list', '#add-goal');
    const transactionControl = doc.activeElement?.closest('#payment') ? doc.activeElement : null;
    moneyDays.clear();
    const activity = new Map();
    function mark(day, name) {
      if (!activity.has(day)) activity.set(day, new Set());
      activity.get(day).add(name);
    }
    for (const row of transactions) mark(row.day, row.kind);
    for (const goal of goals) for (const row of goal.rows) mark(row.day, 'Savings update');
    for (const day of reviews) mark(day, 'Plan review');
    for (const [day, items] of activity) moneyDays.set(day, `${[...items].join(', ')} · Amounts hidden`);
    sampleWeek.Money = Array.from({ length: 6 }, (_, i) => moneyDays.has(date(today - 6 + i).toISOString().slice(0, 10)));
    draw();
    $('#money-notice').textContent = message;
    render(message);
    restoreAccount();
    restoreGoal();
    if (transactionControl && !transactionControl.isConnected && doc.activeElement === doc.body && !dialog.open) {
      ($('#payment').hidden ? $('#add-payment') : $('#payment')).focus();
    }
  }

  function accountForm(account, afterSave) {
    const name = field('Account name', account?.name);
    const type = choice('Account type', ['Cash', 'Bank', 'E-wallet', 'Other'], account?.type);
    const opening = money('Opening balance', 0, false, true);
    const since = field('Effective date', sampleToday, 'date');
    form(account ? 'Edit account' : 'Add account', account ? [name, type] : [name, type, opening, since], 'Save account', () => {
      if (accounts.some(a => a !== account && a.name.toLowerCase() === name.value.trim().toLowerCase())) return 'Choose a different account name.';
      const target = account || { opening: opening.read(), since: since.value };
      target.name = name.value.trim();
      target.type = type.value;
      if (!account) accounts.push(target);
      refresh('Account saved.');
      if (afterSave) afterSave();
    });
    if (!account) return;
    const content = $('#content');
    content.prepend(element('p', `Opened ${dayLabel(account.since)} · ${amount(account.opening)}`));
    content.append(action('View transactions', () => {
      filters = { account };
      refresh('Showing this account for the selected month.');
      $('#filters').focus();
    }));
    if (!account.archived) content.append(action('Adjust balance', () => paymentForm(null, account)));
    if (account.archived || activeAccounts().length > 1) {
      content.append(action(account.archived ? 'Restore account' : 'Archive account', () => {
        account.archived = !account.archived;
        refresh('Account history and balance retained.');
      }));
      if (!history(account).length && !account.opening) content.append(button('Delete account', () => {
        confirmDelete('Delete account?', account.name, () => {
          accounts.splice(accounts.indexOf(account), 1);
          if (filters.account === account) filters = {};
        });
      }));
    }
  }

  const negativeWarning = 'This expense would leave a negative recorded balance. Edit the amount or save the expense. No bank transaction will occur.';
  function paymentForm(row, adjust) {
    const choices = accounts.filter(a => !a.archived || (row && involves(row, a)));
    if (!choices.length) return accountForm(undefined, () => paymentForm(row, adjust));
    const kind = choice('Type', adjust || row?.kind === 'Adjustment' ? ['Adjustment'] : types.slice(0, 3), row?.kind);
    const value = money('Amount', row?.value < 0n ? -row.value : row?.value);
    const from = choice('Account', choices, adjust || row?.from || filters.account);
    const to = choice('To', choices, row?.to || choices.find(a => a !== from.read()));
    const direction = choice('Correction', ['Increase', 'Decrease'], row?.value > 0n ? 'Decrease' : 'Increase');
    const group = field('Category', row?.category || 'Food');
    const suggestions = element('datalist', '');
    suggestions.id = 'money-categories';
    group.setAttribute('list', suggestions.id);
    group.parentElement.append(suggestions);
    const day = field('Date', row?.day || sampleToday, 'date');
    const time = field('Time', row?.time || '14:30', 'time');
    const note = field('Private note (optional)', row?.note, 'text', false);
    const fields = [kind, value, from, to, direction, group, day, time, note];
    const save = form(row ? 'Edit transaction' : adjust ? 'Adjust balance' : 'Add transaction', fields, 'Save transaction', confirmed => {
      const source = from.read();
      const destination = to.disabled ? null : to.read();
      if (source === destination) return 'Select two different accounts. Add another account first if needed.';
      if (day.value < source.since || (destination && day.value < destination.since)) return 'Choose a date after both accounts were opened, or on their opening date.';
      if (kind.value === 'Expense' && value.read() > balance(source, row) && !confirmed) return negativeWarning;
      const simulation = $('#payment-result');
      const result = simulation.selectedIndex;
      simulation.selectedIndex = 0;
      if (result === 1) return failedSave;
      const entry = row || {};
      Object.assign(entry, {
        pending: result === 2,
        kind: kind.value, from: source, to: destination, day: day.value, time: time.value,
        category: group.disabled ? '' : group.value.trim(), note: note.value.trim(),
        value: kind.value === 'Adjustment' && !direction.selectedIndex ? -value.read() : value.read(),
      });
      if (!row) transactions.push(entry);
      if (entry.kind === 'Expense') categories.add(entry.category);
      selected = entry;
      month.value = entry.day.slice(0, 7);
      refresh(entry.pending ? 'Saved in the preview. Sync not confirmed.' : `${entry.kind} saved in the preview.`);
    });
    function update() {
      const transfer = kind.value === 'Transfer';
      const correction = kind.value === 'Adjustment';
      from.parentElement.firstChild.textContent = transfer ? 'From' : 'Account';
      to.parentElement.hidden = to.disabled = !transfer;
      direction.parentElement.hidden = direction.disabled = !correction;
      group.parentElement.hidden = group.disabled = transfer || correction;
      const options = kind.value === 'Income' ? ['Salary', 'Other'] : [...categories];
      suggestions.replaceChildren(...options.map(text => element('option', text)));
      group.value = row?.kind === kind.value ? row.category : options[0];
      save.dataset.label = transfer ? 'Record transfer' : 'Save transaction';
      save.textContent = save.dataset.label;
    }
    kind.onchange = update;
    from.onchange = () => {
      if (from.read() === to.read() && choices.length > 1) to.selectedIndex = choices.findIndex(a => a !== from.read());
    };
    update();
    value.focus();
  }

  function filterForm() {
    const account = choice('Account', ['All accounts', ...accounts], filters.account);
    const kind = choice('Type', ['All types', ...types], filters.kind);
    const group = choice('Category', ['All categories', ...new Set(transactions.map(t => t.category).filter(Boolean))], filters.category);
    const day = field('Exact date (optional)', filters.day, 'date', false);
    form('Filter transactions', [account, kind, group, day], 'Apply filters', () => {
      filters = { account: account.selectedIndex && account.read(), kind: kind.selectedIndex && kind.value, category: group.selectedIndex && group.value, day: day.value };
      if (day.value) month.value = day.value.slice(0, 7);
      refresh();
    });
    $('#content').append(button('Clear filters', () => { filters = {}; refresh(); }));
  }

  function drawLedger(rows) {
    const list = $('#ledger');
    const detail = $('#payment');
    list.replaceChildren();
    detail.replaceChildren();
    const { account, kind, category: group, day } = filters;
    $('#filter-text').textContent = [account?.name, kind, group, day].filter(Boolean).join(' · ');
    const visible = rows.filter(t => (!account || involves(t, account)) && (!kind || t.kind === kind) && (!group || t.category === group) && (!day || t.day === day));
    visible.reverse().sort((a, b) => (b.day + b.time).localeCompare(a.day + a.time));
    if (!visible.includes(selected)) selected = visible[0];
    detail.hidden = !selected;
    if (!selected) {
      list.append(element('p', $('#filter-text').textContent ? 'No transactions match these filters.' : `No transactions in ${title()}.`));
      return;
    }
    let last;
    for (const row of visible) {
      if (last !== row.day) list.append(element('h3', dayLabel(row.day)));
      last = row.day;
      const control = action('', () => {
        selected = row;
        drawLedger(rows);
        detail.focus();
      });
      control.setAttribute('aria-pressed', String(selected === row));
      const text = element('span', category(row));
      text.append(element('small', `${row.time} · ${row.kind}${row.pending ? ' · Sync not confirmed' : ''}`));
      control.append(text, element('span', masked ? 'Hidden' : amount(row.kind === 'Expense' || row.kind === 'Adjustment' ? -row.value : row.value)));
      list.append(control);
    }
    const row = selected;
    const route = row.to ? `${row.from.name} to ${row.to.name}` : row.from.name;
    detail.append(element('h3', row.kind), element('p', `${dayLabel(row.day)} · ${row.time} · ${route}`), element('strong', amount(row.kind === 'Adjustment' ? -row.value : row.value)));
    if (!masked && row.note) detail.append(element('p', row.note));
    if (row.pending) detail.append(element('p', 'Sync not confirmed · Sample'), action('Simulate retry', () => {
      row.pending = false;
      refresh('Sample sync confirmed. No duplicate transaction added.');
      $('#payment').focus();
    }));
    detail.append(button(masked ? 'Show amounts to edit' : 'Edit transaction', () => {
      if (masked) reveal();
      else paymentForm(row);
    }), button('Delete transaction', () => confirmDelete(`Delete ${row.kind.toLowerCase()}?`, `${route} · ${dayLabel(row.day)}. ${row.to ? 'Both account balances will be recalculated.' : 'The balance and report will be recalculated.'}`, () => transactions.splice(transactions.indexOf(row), 1))));
  }

  function planForm(copy = false) {
    const key = month.value;
    const previous = month.options[month.selectedIndex + 1]?.value;
    const plan = plans.get(copy ? previous : key);
    if (masked && plan) {
      dialog.close();
      reveal();
      return;
    }
    const income = money('Planned income (optional)', plan?.income, true, true);
    const limits = [...categories].map(name => [name, money(name, plan?.limits.get(name), true, true)]);
    const savings = money('Planned savings', plan?.savings, true, true);
    form(`${copy ? 'Copy plan to' : 'Plan for'} ${title()}`, [income, ...limits.map(pair => pair[1]), savings], 'Save plan', () => {
      plans.set(key, {
        income: income.value ? income.read() : null, savings: savings.read(),
        limits: new Map(limits.filter(([, input]) => input.value).map(([name, input]) => [name, input.read()])),
      });
      refresh('Plan saved. Balances unchanged.');
    });
    $('#content').prepend(element('p', 'Enter category budgets in whole rupiah. Blank categories have no limit.'));
    if (!plan && plans.has(previous)) $('#content').append(button(masked ? 'Show amounts and copy previous month' : 'Copy previous month', () => {
      masked = false;
      draw();
      planForm(true);
    }));
  }

  function drawPlan(expenses) {
    const plan = plans.get(month.value);
    const container = $('#allocations');
    const lines = element('dl', '');
    container.replaceChildren(element('p', `${title()} · ${plan ? 'Spent / budget' : 'Actual spending by category'}`), lines);
    $('#edit-plan').textContent = plan ? masked ? 'Show amounts to edit' : 'Edit plan' : 'Plan month';
    let allocated = 0n;
    for (const name of categories) {
      const actual = sum(expenses.filter(t => t.category === name));
      const budget = plan?.limits.get(name);
      if (!actual && budget == null) continue;
      allocated += budget ?? 0n;
      const value = budget == null ? amount(actual) : `${amount(actual)} / ${amount(budget)}${actual > budget ? ' · Over budget' : ''}`;
      pair(lines, name, masked ? hidden : value);
    }
    if (!plan) return;
    pair(lines, 'Planned spending', amount(allocated));
    pair(lines, 'Planned savings', amount(plan.savings));
    if (plan.income != null) {
      pair(lines, 'Planned income', amount(plan.income));
      pair(lines, 'Unallocated', amount(plan.income - allocated - plan.savings));
    }
    if (plan.reviewed) container.append(element('small', `Reviewed ${dayLabel(plan.reviewed)}`));
    else container.append(action('Mark as reviewed', () => {
      plan.reviewed = sampleToday;
      reviews.add(sampleToday);
      refresh('Plan review recorded today.');
    }));
  }

  function goalForm() {
    const name = field('Goal name');
    const target = money('Target');
    const due = field('Target date (optional)', '', 'date', false);
    due.removeAttribute('max');
    form('Add savings goal', [name, target, due], 'Save goal', () => {
      goals.push({ name: name.value.trim(), target: target.read(), due: due.value, rows: [] });
      refresh('Goal added.');
    });
  }

  function contribution(goal, existing) {
    const withdrawal = existing?.value < 0n;
    const type = choice('Record', ['Contribution', 'Withdrawal'], withdrawal ? 'Withdrawal' : 'Contribution');
    const value = money('Amount', withdrawal ? -existing.value : existing?.value);
    const day = field('Date', existing?.day || sampleToday, 'date');
    function apply(next) {
      let running = 0n;
      for (const row of next.sort((a, b) => a.day.localeCompare(b.day))) {
        running += row.value;
        if (running < 0n) return 'This change would take the goal below zero.';
      }
      goal.rows = next;
      refresh('Goal updated. Account balances unchanged.');
    }
    form(goal.name, [type, value, day], 'Save entry', () => {
      const entry = { day: day.value, value: type.selectedIndex ? -value.read() : value.read() };
      return apply(existing ? goal.rows.map(row => row === existing ? entry : row) : [...goal.rows, entry]);
    });
    $('#content').prepend(element('p', 'This updates your goal. Your account balances stay the same.'));
    if (existing) $('#content').append(button('Delete entry', () => {
      const notice = element('p', 'This changes the goal history only.');
      notice.setAttribute('role', 'alert');
      show('Delete savings entry?', notice, action('Cancel', () => dialog.close()), action('Delete', () => {
        const error = apply(goal.rows.filter(row => row !== existing));
        if (error) notice.textContent = error;
      }));
    }));
  }

  function drawGoals() {
    const list = $('#goals-list');
    list.replaceChildren();
    for (const goal of goals) {
      const header = element('h3', goal.name);
      if (goal.due) header.append(element('small', `Target date: ${goal.due}`));
      list.append(header, element('strong', masked ? hidden : `${amount(sum(goal.rows))} of ${amount(goal.target)}`));
      list.append(button('Record contribution or withdrawal', () => contribution(goal)));
      for (const entry of goal.rows) {
        const row = element('div', '');
        row.className = 'row';
        const text = `${dayLabel(entry.day)} · ${entry.value < 0n ? 'Withdrawal' : 'Contribution'}`;
        row.append(element('small', `${text} · ${amount(entry.value)}`));
        if (!masked) {
          const edit = button('Edit', () => contribution(goal, entry));
          edit.setAttribute('aria-label', `Edit ${goal.name} · ${text}`);
          row.append(edit);
        }
        list.append(row);
      }
    }
  }

  function draw() {
    $('#mask').textContent = masked ? 'Show amounts' : 'Hide amounts';
    $('#balance').textContent = amount(accounts.reduce((total, account) => total + balance(account), 0n));
    const wallets = $('#wallets');
    wallets.replaceChildren();
    if (!accounts.length) wallets.append(element('p', 'No accounts yet. Add one before recording a transaction.'));
    for (const account of accounts) {
      const control = action('', () => accountForm(account));
      const name = element('span', account.name + (account.archived ? ' (archived)' : ''));
      if (history(account).some(row => row.pending)) name.append(element('small', 'Sync not confirmed'));
      control.append(name, element('span', amount(balance(account))));
      wallets.append(control);
    }
    const rows = report();
    const expenses = rows.filter(row => row.kind === 'Expense');
    const flows = $('#flows');
    flows.replaceChildren();
    pair(flows, 'Income', amount(sum(rows.filter(row => row.kind === 'Income'))));
    pair(flows, 'Expenses', amount(sum(expenses)));
    drawLedger(rows);
    drawPlan(expenses);
    drawGoals();
  }

  function reveal() {
    masked = !masked;
    draw();
    $('#mask').focus();
  }

  for (let i = 9; i >= 0; i--) {
    const start = new Date(Date.UTC(2026, i, 1));
    const option = element('option', start.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }));
    option.value = start.toISOString().slice(0, 7);
    month.append(option);
  }
  month.onchange = () => { filters = {}; refresh(); };
  $('#new-payment').onclick = $('#add-payment').onclick = () => paymentForm();
  $('#add-wallet').onclick = () => accountForm();
  $('#money-back').onclick = () => navigate('today');
  $('#mask').onclick = reveal;
  $('#filters').onclick = filterForm;
  $('#edit-plan').onclick = () => planForm();
  $('#add-goal').onclick = goalForm;
  doc.addEventListener('moneychange', () => {
    masked = true;
    $('#money-notice').textContent = '';
    draw();
  });
  doc.addEventListener('reviewmoneypending', () => {
    const pending = transactions.find(row => row.pending);
    if (!pending) return;
    month.value = pending.day.slice(0, 7);
    filters = {};
    selected = pending;
    draw();
  });
  posterSources.set('Money', ({ start, end, planId, allocations = [], basis = 'all' }) => {
    const days = [...moneyDays.keys()].filter(day => day >= start && day <= end);
    const entries = goals.filter(goal => goal.rows.length).map(goal => {
      const tenths = sum(goal.rows) * 1000n / goal.target;
      return {
        id: posterId(goal), label: goal.name, heading: 'Savings progress', day: goal.rows.at(-1).day,
        fields: [
          { id: 'percent', label: 'Of savings target', value: `${tenths / 10n}.${tenths % 10n}%`, default: true },
          { id: 'name', label: 'Goal name', value: goal.name },
        ],
      };
    });
    const catalogs = [...plans].map(([id, plan]) => ({
      id, label: `${id} · Planned allocations`,
      categories: [...plan.limits].map(([name]) => ({ id: `expense:${name}`, label: name })),
    }));
    for (const plan of catalogs) plan.categories.push({ id: 'savings', label: 'Planned savings' });
    const source = plans.get(planId);
    let plan;
    if (source) {
      const values = [...source.limits].map(([name, value]) => ({ id: `expense:${name}`, label: name, value }));
      values.push({ id: 'savings', label: 'Planned savings', value: source.savings });
      const selected = values.filter(row => allocations.includes(row.id));
      const denominator = sum(basis === 'all' ? values : selected);
      plan = {
        ready: denominator > 0n,
        fields: selected.map(row => {
          const tenths = denominator ? row.value * 1000n / denominator : 0n;
          return { id: row.id, label: row.label, value: `${tenths / 10n}.${tenths % 10n}%` };
        }),
      };
    }
    return {
      fields: [{ id: 'days', label: 'Money logging days', value: String(days.length), default: true }],
      days: days.map(day => ({ day, fields: ['days'] })), entries, plans: catalogs, plan,
    };
  });
  refresh();
}
