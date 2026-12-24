/* global $, doc, element, action, checkbox, show, dialog, navigate, render, modes, visible, firstUse, setupComplete:writable, previewPreferences, pendingChanges, circlePreview */
'use strict';

{
  const email = 'demo@example.invalid';
  const suggestedZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  let profile = { name: firstUse ? '' : 'Sample reader', username: firstUse ? '' : 'sample_reader', visibility: 'Private', bio: '', publicBio: false };
  let zone = suggestedZone;
  let draft = { ...profile, modes: new Set(), zone, unit: 'mL', currency: '' };
  let verified = false;
  let paused = null;
  let screenGeneration = 0;
  let lastProjection = '';
  const content = $('#setup-content');
  const message = $('#setup-message');
  const step = $('#setup-step');

  function field(id, title, value = '', type = 'text', required = true) {
    const input = element('input', '');
    input.id = id;
    input.type = type;
    input.value = value;
    input.required = required;
    input.maxLength = id.includes('username') ? 24 : 40;
    if (type === 'text') input.pattern = '.*\\S.*';
    element('label', title).append(input);
    return input;
  }

  function choice(id, title, values, value) {
    const select = element('select', '');
    select.id = id;
    for (const text of values) select.append(element('option', text));
    select.value = value ?? values[0];
    element('label', title).append(select);
    return select;
  }

  function readOnlyEmail() {
    const input = field('sample-email', 'Sample email', email, 'email');
    input.readOnly = true;
    input.autocomplete = 'off';
    return input;
  }

  function form(parent, fields, submit, save) {
    const inDialog = parent === $('#content');
    const form = inDialog ? $('#dialog-form') : element('form', '');
    const error = element('p', '');
    error.setAttribute('role', 'alert');
    error.hidden = true;
    const button = element('button', submit);
    button.className = 'primary';
    button.type = 'submit';
    (inDialog ? parent : form).append(...fields.map(input => input.parentElement), error, button);
    form.oninput = () => { error.hidden = true; };
    form.onsubmit = event => {
      event.preventDefault();
      const problem = save(button);
      if (typeof problem === 'string') {
        error.textContent = problem;
        error.hidden = false;
      }
    };
    if (!inDialog) parent.append(form);
    return form;
  }

  function screen(title, intro, label = 'Account flow preview') {
    screenGeneration++;
    doc.body.dataset.setup = 'true';
    navigate('setup-page');
    $('#setup-title').textContent = title;
    $('#setup-intro').textContent = intro;
    step.textContent = label;
    content.replaceChildren();
    message.textContent = '';
    $('#setup-title').focus({ preventScroll: true });
  }

  async function simulate(button, callback) {
    const generation = screenGeneration;
    button.disabled = true;
    message.textContent = 'Checking the sample result…';
    await new Promise(resolve => globalThis.requestAnimationFrame(resolve));
    if (generation !== screenGeneration) return;
    button.disabled = false;
    message.textContent = '';
    callback();
  }

  function usernameProblem(value) {
    if (!/^[a-z][a-z0-9_]{2,23}$/.test(value)) return 'Use 3–24 lowercase letters, numbers or underscores, starting with a letter.';
    if (value === 'taken_example') return 'That username is unavailable in this sample. Choose another.';
  }

  function zoneProblem(value) {
    try { new Intl.DateTimeFormat('en-GB', { timeZone: value }).format(); }
    catch { return 'Enter an IANA timezone, such as UTC or Asia/Jakarta.'; }
  }

  function visibilityConfirm(next, commit, cancel) {
    const description = next === 'Public'
      ? 'A public profile does not publish tracking records or widen earlier followers-only posters. This changes only the sample profile.'
      : 'In the social design, existing followers stay approved while public posts become restricted. This preview has no followers or public posts.';
    show(`Use a ${next.toLowerCase()} profile preview?`, element('p', description),
      action('Cancel', () => { if (cancel) cancel(); else dialog.close(); }), action(`Use ${next.toLowerCase()} preview`, () => { dialog.close(); commit(); }));
  }

  function secondary(text, click) {
    const button = action(text, click);
    button.className = 'plain';
    return button;
  }

  function welcome() {
    screen('Set up your journal', 'Try the first-use flow with an empty sample journal. No real account, email or password is needed.');
    if (paused) content.append(action('Continue setup', () => paused()));
    const create = action('Create sample account', verification);
    create.className = 'primary';
    content.append(create, action('Sign-in preview', signIn), action('Recover access', () => recovery(false)));
    const failure = element('details', '');
    failure.append(element('summary', 'Test a restore failure'), element('p', 'This runs a simulated failure, not a network request.'), action('Run restore preview', () => {
      screen('Checking the sample session…', 'Simulation only. Journal screens stay closed.');
      const retry = action('Retry restore preview', welcome);
      globalThis.requestAnimationFrame(() => {
        if (!$('#setup-title').textContent.startsWith('Checking')) return;
        $('#setup-title').textContent = 'Couldn’t restore the sample session';
        message.textContent = 'No sample records were discarded. Retry to return to the account choices.';
        content.append(retry);
      });
    }));
    content.append(failure);
  }

  function verification() {
    screen('Verify your email', 'Email verification comes before profile setup. This screen sends no email.');
    const address = readOnlyEmail();
    const result = choice('verification-result', 'Test link', ['Valid', 'Expired', 'Already used']);
    form(content, [address, result], 'Simulate verification', button => {
      simulate(button, () => {
        if (result.selectedIndex) {
          message.textContent = `The sample link is ${result.value.toLowerCase()}. Resend a sample link to continue.`;
          return;
        }
        verified = true;
        identity();
      });
    });
    content.append(action('Resend sample link', () => {
      result.selectedIndex = 0;
      message.textContent = 'A new sample link is ready. No email was sent.';
    }), secondary('Back', welcome));
  }

  function signIn() {
    screen('Sign-in preview', 'Use the fixed sample identity and choose a result. Do not enter real credentials.');
    const address = readOnlyEmail();
    const outcome = choice('sign-in-result', 'Test outcome', ['Verified account', 'Invalid credentials', 'Connection problem', 'Verification required']);
    form(content, [address, outcome], 'Simulate sign in', button => {
      simulate(button, () => {
        if (outcome.selectedIndex === 1) message.textContent = 'Email or password is incorrect (sample).';
        else if (outcome.selectedIndex === 2) message.textContent = 'Sample connection failed. Setup choices are unchanged. Retry this simulation.';
        else if (outcome.selectedIndex === 3) verification();
        else { verified = true; identity(); }
      });
    });
    content.append(secondary('Forgot password?', () => recovery(false)), secondary('Back', welcome));
  }

  function recovery(requested) {
    screen(requested ? 'Check your inbox' : 'Recover access', requested
      ? 'If this email belongs to an account, check your inbox for a reset link. No email was sent in this simulation.'
      : 'Preview the recovery flow without entering a real email or password.');
    if (!requested) {
      form(content, [readOnlyEmail()], 'Simulate reset request', button => simulate(button, () => recovery(true)));
    } else {
      const outcome = choice('reset-result', 'Test reset link', ['Valid', 'Expired', 'Already used']);
      form(content, [outcome], 'Simulate reset link', button => simulate(button, () => {
        if (outcome.selectedIndex) {
          message.textContent = 'This sample reset link cannot be used. Request a fresh sample link.';
          return;
        }
        verified = false;
        screen('Reset complete (sample)', 'No actual password was changed. Return to the sign-in preview.');
        content.append(action('Return to sign in', signIn));
      }));
      content.append(action('Request fresh sample link', () => recovery(true)));
    }
    content.append(secondary('Back', signIn));
  }

  function identity() {
    if (!verified) return verification();
    screen('Your profile', 'Choose a name and username. Raw tracking stays private in either visibility setting.', 'Setup · 1 of 3');
    const name = field('setup-name', 'Display name', draft.name);
    const username = field('setup-username', 'Username', draft.username);
    const visibility = choice('setup-visibility', 'Profile visibility', ['Private', 'Public'], draft.visibility);
    const remember = () => Object.assign(draft, { name: name.value.trim(), username: username.value.trim(), visibility: visibility.value });
    form(content, [name, username, visibility], 'Continue', () => {
      const error = usernameProblem(username.value.trim());
      if (error) return error;
      const next = () => { remember(); chooseModes(); };
      if (visibility.value === 'Public') visibilityConfirm('Public', next);
      else next();
    });
    content.append(element('p', 'In the social design, your name and username remain discoverable on a private account. Search and following are not active here.'),
      element('p', 'Availability is simulated. Try taken_example to see an unavailable username.'),
      secondary('Back', () => { remember(); welcome(); }), secondary('Pause setup in this tab', () => {
        remember(); paused = identity; welcome(); message.textContent = 'Setup paused. Reloading still clears this draft.';
      }));
  }

  function currencyChoice(id, value) {
    const select = choice(id, 'Base currency for Money', ['Choose sample currency', 'IDR'], value || 'Choose sample currency');
    return select;
  }

  function chooseModes() {
    screen('Choose your modes', 'Start with the modes you need. You can change Today later without deleting history.', 'Setup · 2 of 3');
    const group = element('fieldset', '');
    group.append(element('legend', 'Show on Today'));
    const controls = new Map();
    const descriptions = { Focus: 'Tasks and timed sessions', Read: 'Books and page updates', Intake: 'Water, cups and espresso shots', Money: 'Manual records and plans' };
    for (const mode of modes) {
      const label = checkbox(mode, draft.modes.has(mode), () => updateCurrency());
      const input = label.querySelector('input');
      input.dataset.mode = mode;
      label.append(element('small', descriptions[mode]));
      controls.set(mode, input);
      group.append(label);
    }
    const timezone = field('setup-zone', 'Timezone preference', draft.zone);
    timezone.maxLength = 80;
    const unit = choice('setup-unit', 'Water unit', ['mL', 'US fl oz'], draft.unit);
    const currency = currencyChoice('setup-currency', draft.currency);
    currency.parentElement.append(element('small', 'Only IDR is implemented in this sample. Monetary records lock it. No conversion or bank connection.'));
    const formNode = form(content, [timezone, unit, currency], 'Review choices', () => {
      if (![...controls.values()].some(input => input.checked)) return 'Choose at least one mode for this first-use study.';
      const error = zoneProblem(timezone.value.trim());
      if (error) return error;
      if (controls.get('Money').checked && currency.selectedIndex === 0) return 'Choose the sample base currency before enabling Money.';
      remember();
      review();
    });
    formNode.prepend(group);
    function updateCurrency() {
      currency.parentElement.hidden = currency.disabled = !controls.get('Money').checked;
    }
    function remember() {
      draft.modes = new Set([...controls].filter(([, input]) => input.checked).map(([mode]) => mode));
      Object.assign(draft, { zone: timezone.value.trim(), unit: unit.value, currency: currency.selectedIndex ? currency.value : '' });
    }
    updateCurrency();
    content.append(secondary('Back', () => { remember(); identity(); }), secondary('Pause setup in this tab', () => {
        remember(); paused = chooseModes; welcome(); message.textContent = 'Setup paused. Continue here to keep these choices.';
      }));
  }

  function review() {
    screen('Ready for your journal', 'No friends, goals, photo or notification permission are required.', 'Setup · 3 of 3');
    const list = element('dl', '');
    for (const [name, value] of [
      ['Display name', draft.name], ['Username', `@${draft.username}`], ['Profile', draft.visibility],
      ['Modes', [...draft.modes].join(', ')], ['Timezone', draft.zone], ['Water unit', draft.unit],
      ...(draft.modes.has('Money') ? [['Base currency', draft.currency]] : []),
    ]) list.append(element('dt', name), element('dd', value));
    content.append(list, action('Open Today', () => {
      profile = { name: draft.name, username: draft.username, visibility: draft.visibility, bio: '', publicBio: false };
      zone = draft.zone;
      previewPreferences.currency = draft.modes.has('Money') ? draft.currency : '';
      visible.clear();
      for (const mode of draft.modes) visible.add(mode);
      for (const label of $('#choices').children) label.querySelector('input').checked = visible.has(label.textContent);
      $('#volume-unit').value = draft.unit;
      $('#volume-unit').onchange();
      setupComplete = true;
      delete doc.body.dataset.setup;
      updateProfile();
      navigate('today');
      render();
    }), secondary('Back', chooseModes));
    content.querySelector('button').className = 'primary';
  }

  function editProfile(values = profile) {
    const name = field('profile-name', 'Display name', values.name);
    const username = field('profile-username', 'Username', values.username);
    const visibility = choice('profile-visibility', 'Profile visibility', ['Private', 'Public'], values.visibility);
    const bio = element('textarea', '');
    bio.id = 'profile-bio';
    bio.value = values.bio;
    bio.maxLength = 160;
    bio.rows = 3;
    element('label', 'Bio (optional)').append(bio);
    const include = checkbox('Include bio in the profile preview', values.publicBio, () => {}).querySelector('input');
    show('Edit sample profile');
    form($('#content'), [name, username, visibility, bio, include], 'Save profile', () => {
      const error = usernameProblem(username.value.trim());
      if (error) return error;
      const next = { name: name.value.trim(), username: username.value.trim(), visibility: visibility.value, bio: bio.value.trim(), publicBio: include.checked };
      const commit = () => { profile = next; dialog.close(); updateProfile(); };
      if (next.visibility !== profile.visibility) visibilityConfirm(next.visibility, commit, () => editProfile(next));
      else commit();
    });
    name.focus();
  }

  function profilePreview() {
    const title = element('h3', profile.name);
    const rows = [element('p', `${profile.visibility} profile preview · No live discovery`), title, element('p', `@${profile.username}`)];
    if (profile.publicBio && profile.bio) rows.push(element('p', profile.bio));
    rows.push(element('p', 'Only these profile fields appear here. No books, calendar, raw logs, balances or private posters.'));
    show('Profile preview', ...rows);
  }

  circlePreview.identity = () => ({ name: profile.name || 'Sample reader', username: profile.username, visibility: profile.visibility, bio: profile.publicBio ? profile.bio : '' });

  function updateProfile() {
    const projection = JSON.stringify(circlePreview.identity());
    if (lastProjection !== projection) {
      lastProjection = projection;
      doc.dispatchEvent(new globalThis.Event('circleidentity'));
    }
    $('#owner-name').textContent = profile.name || 'Profile not set up';
    $('#owner-username').textContent = profile.username ? `@${profile.username}` : '';
    $('#owner-visibility').textContent = `${profile.visibility} profile · Preview only`;
    $('#owner-bio').textContent = profile.bio;
    $('#appearance').value = $('#theme').value;
    $('#profile-unit').value = $('#volume-unit').value;
    $('#timezone-value').textContent = zone;
    $('#timezone-example').textContent = `Sample clock: ${new Intl.DateTimeFormat('en-GB', { timeZone: zone, dateStyle: 'medium', timeStyle: 'short' }).format(new Date('2026-10-12T12:00:00Z'))}. Fixed sample activity dates do not move.`;
    $('#currency-value').textContent = previewPreferences.currency ? `${previewPreferences.currency}${previewPreferences.moneyLocked ? ' · Locked by records' : ' · Sample only'}` : 'Not selected';
    const count = [...pendingChanges.values()].reduce((sum, group) => sum + group.count, 0);
    $('#pending-count').textContent = String(count);
    $('#pending-summary').textContent = count ? `${count} sample ${count === 1 ? 'change is' : 'changes are'} waiting for simulated sync.` : 'No pending sample changes.';
    $('#review-pending').hidden = !count;
  }

  function reviewPending() {
    const rows = [element('p', 'These are local simulation states. Review them before resetting this sample session.')];
    for (const [mode, group] of pendingChanges) if (group.count) {
      rows.push(action(`${mode} · ${group.count} pending`, () => {
        navigate(`${mode.toLowerCase()}-page`);
        if (mode === 'Intake') {
          $('#drink-day').value = group.day;
          $('#drink-day').onchange();
        } else doc.dispatchEvent(new globalThis.Event('reviewmoneypending'));
      }));
    }
    show('Review pending samples', ...rows);
  }

  $('#edit-profile').onclick = () => editProfile();
  $('#profile-preview').onclick = profilePreview;
  $('#appearance').onchange = () => { $('#theme').value = $('#appearance').value; $('#theme').onchange(); };
  $('#profile-unit').onchange = () => { $('#volume-unit').value = $('#profile-unit').value; $('#volume-unit').onchange(); };
  $('#timezone').onclick = () => {
    const input = field('profile-zone', 'Timezone preference', zone);
    input.maxLength = 80;
    show('Timezone preference');
    form($('#content'), [input], 'Save preference', () => {
      const error = zoneProblem(input.value.trim());
      if (error) return error;
      zone = input.value.trim();
      dialog.close();
      updateProfile();
    });
    $('#content').prepend(element('p', 'This changes the sample-clock preview. Fixed activity dates stay as entered.'));
    input.focus();
  };
  $('#currency').onclick = () => show('Money currency', element('p', previewPreferences.moneyLocked
    ? 'IDR is locked by the existing sample monetary records. It cannot be changed or relabeled.'
    : 'Only whole-rupiah IDR is implemented in this prototype. Enabling Money asks for an explicit selection; other currencies need a reviewed contract.'));
  $('#intake-settings').onclick = () => navigate('intake-page');
  $('#review-pending').onclick = reviewPending;
  $('#end-sample').onclick = () => {
    if ([...pendingChanges.values()].some(group => group.count)) {
      show('Resolve pending samples first', element('p', 'Nothing will be discarded. Review the pending entries and simulate sync, or cancel.'),
        action('Cancel', () => dialog.close()), action('Review pending samples', reviewPending));
      return;
    }
    show('Reset this sample session?', element('p', 'This reloads an empty first-use preview. Tab-only records, timer state, unsaved drafts and saved posters will be lost. Nothing happens to a real account.'));
    const accept = checkbox('I understand this resets only this sample tab.', false, () => {}).querySelector('input');
    accept.required = true;
    form($('#content'), [accept], 'Reset sample session', () => {
      const next = new globalThis.URL(globalThis.location.href);
      next.search = '?first-use=1';
      next.hash = '';
      globalThis.location.assign(next.href);
    });
  };
  function chooseMoneyCurrency(commit) {
    const currency = currencyChoice('enable-currency', '');
    show('Choose Money currency');
    form($('#content'), [currency], 'Use sample currency', () => {
      if (!currency.selectedIndex) return 'Choose the sample base currency.';
      previewPreferences.currency = currency.value;
      dialog.close();
      commit();
      render();
    });
    $('#content').prepend(element('p', 'Money uses one base currency. Monetary records lock it. IDR is the only currency implemented in this sample.'));
  }
  doc.addEventListener('modevisibilitychange', event => {
    if (event.detail.mode !== 'Money' || !event.detail.checked || previewPreferences.currency) return;
    event.preventDefault();
    chooseMoneyCurrency(() => {
      visible.add('Money');
      for (const row of $('#choices').children) row.querySelector('input').checked = visible.has(row.textContent);
    });
  });
  doc.addEventListener('moneysetuprequest', event => {
    event.preventDefault();
    chooseMoneyCurrency(() => navigate('money-page'));
  });
  doc.addEventListener('profilechange', updateProfile);
  updateProfile();
  if (firstUse) welcome();
  $('#boot-status').hidden = true;
  doc.body.removeAttribute('data-loading');
}
