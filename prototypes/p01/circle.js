/* global $, doc, element, action, show, dialog, navigate, circlePreview, posterRenderer, setupComplete */
'use strict';

{
  const posts = new Map();
  const people = [
    { id: 'a', name: 'Sample profile A', username: 'sample_a', visibility: 'Public', follow: 'none' },
    { id: 'b', name: 'Sample profile B', username: 'sample_b', visibility: 'Private', follow: 'none' },
  ];
  const blocked = new Set();
  const notifications = [];
  const reports = [];
  const media = new Map();
  const view = $('#circle-view');
  const feed = $('#circle-feed');
  const discussion = $('#circle-discussion');
  let order = [];
  let limit = 2;
  let visitRevision = 0;
  let selectedPost;
  let opened = false;
  let loadPromise;
  let loading = false;
  let hasNewFixture = false;
  let publicationNumber = 0;
  let commentNumber = 0;
  let followerAllowed = true;
  let lastVisibility = circlePreview.identity().visibility;
  let activeModalPost;
  let activeModalNode;
  let candidate;
  let candidateNode;
  let candidateUrl;
  let candidateIdentity;
  let commentDraft = { text: '', reply: null, edit: null };
  const identity = () => circlePreview.identity();
  const peer = id => people.find(person => person.id === id);
  const author = post => post.owner === 'you' ? identity().name : peer(post.owner).name;
  const status = text => { $('#circle-status').textContent = text; };
  const textButton = (text, handler) => {
    const control = action(text, handler);
    control.className = 'plain';
    return control;
  };
  const fail = operation => {
    if ($('#circle-outcome').value !== operation) return false;
    $('#circle-outcome').value = 'ok';
    return true;
  };
  const frame = () => new Promise(resolve => globalThis.requestAnimationFrame(resolve));

  function canView(post) {
    if (!post || post.deleted || blocked.has(post.owner)) return false;
    const publicPost = post.audience === 'Public' && (post.owner === 'you' ? identity() : peer(post.owner)).visibility === 'Public';
    if (post.owner === 'you') return view.value === 'you' || publicPost || (view.value === 'follower' && followerAllowed);
    return view.value === 'you' && (publicPost || peer(post.owner).follow === 'following');
  }

  function eligible() {
    return [...posts.values()].filter(post => canView(post) && (post.owner === 'you' || peer(post.owner).follow === 'following')).sort((a, b) => b.rank - a.rank);
  }

  function imageUrl(post) {
    if (!canView(post)) return '';
    if (!media.has(post.id)) media.set(post.id, globalThis.URL.createObjectURL(post.blob));
    return media.get(post.id);
  }

  function picture(post) {
    const image = element('img', '');
    image.width = 1080;
    image.height = 1350;
    image.src = imageUrl(post);
    image.alt = post.text;
    return image;
  }

  function unavailable(parent) {
    const heading = element('h2', 'Post unavailable');
    if (parent === discussion) heading.id = 'discussion-title';
    parent.replaceChildren(heading, element('p', 'This sample is deleted or outside the current viewer’s access.'));
  }

  function postDialog(post, title, ...children) {
    const panel = element('div', '');
    panel.className = 'circle-modal';
    panel.append(...children);
    show(title, panel);
    activeModalPost = post.id;
    activeModalNode = panel;
  }

  function stopCandidate() {
    if (candidateNode?.isConnected) candidateNode.replaceChildren();
    if (candidateUrl) globalThis.URL.revokeObjectURL(candidateUrl);
    candidateUrl = null;
    candidateNode = null;
    candidate = null;
  }

  function syncAccess() {
    for (const [id, url] of media) if (!canView(posts.get(id))) {
      globalThis.URL.revokeObjectURL(url);
      media.delete(id);
    }
    if (selectedPost && !canView(posts.get(selectedPost))) commentDraft = { text: '', reply: null, edit: null };
    if (activeModalPost && activeModalNode?.isConnected && !canView(posts.get(activeModalPost))) {
      unavailable($('#content'));
      $('#title').textContent = 'Post unavailable';
    }
    drawFeed();
    drawDiscussion();
    updateNew();
  }

  function updateNew() {
    const count = eligible().filter(post => !order.includes(post.id)).length;
    $('#circle-new').hidden = !count;
    $('#circle-compose').hidden = !!count;
    $('#circle-new').textContent = 'Show new posts';
    $('#circle-new').setAttribute('aria-label', `Show new posts (${count})`);
    $('#approve-sample-follow').disabled = peer('b').follow !== 'requested' || blocked.has('b');
    $('#revoke-sample-follow').disabled = peer('b').follow !== 'following';
    $('#new-sample-post').disabled = hasNewFixture || !loadPromise;
    for (const id of ['find-people', 'circle-compose', 'seed-circle', 'circle-followers', 'circle-blocked']) $('#'+id).disabled = view.value !== 'you';
  }

  function refreshOrder() {
    visitRevision++;
    order = eligible().map(post => post.id);
    limit = 2;
    drawFeed();
    updateNew();
  }

  function reactionText(post) {
    for (const button of doc.querySelectorAll('[data-like]')) if (button.dataset.like === post.id) {
      button.textContent = `${post.liked ? 'Unlike' : 'Like'} · ${Number(post.liked)}`;
      button.setAttribute('aria-pressed', String(post.liked));
    }
    for (const button of doc.querySelectorAll('[data-discuss]')) if (button.dataset.discuss === post.id) button.textContent = `Comment · ${post.comments.length}`;
  }

  async function like(post, button) {
    if (!canView(post) || view.value !== 'you') return;
    const previous = post.liked;
    post.liked = !previous;
    reactionText(post);
    button.disabled = true;
    await frame();
    if (!canView(post) || view.value !== 'you' || fail('like')) {
      post.liked = previous;
      status('Sample like not saved. The previous state was restored.');
    } else status('Sample reaction saved. The feed order has not changed.');
    button.disabled = false;
    reactionText(post);
  }

  function drawFeed() {
    const scroll = globalThis.scrollY;
    const allowed = post => canView(post) && (post.owner === 'you' || peer(post.owner).follow === 'following');
    const visible = order.slice(0, limit).map(id => posts.get(id)).filter(allowed);
    const more = order.slice(limit).map(id => posts.get(id)).some(allowed);
    feed.replaceChildren();
    for (const post of visible) {
      const article = element('article', '');
      article.dataset.post = post.id;
      const header = element('div', '');
      header.className = 'row';
      header.append(textButton(author(post), () => showPerson(post.owner)), element('small', `${post.published} · ${post.audience} · Sample`));
      const details = element('details', '');
      details.append(element('summary', 'Poster text'), element('p', post.text));
      const image = picture(post);
      image.loading = feed.children.length ? 'lazy' : 'eager';
      if (!feed.children.length) image.fetchPriority = 'high';
      article.append(header, image, details);
      if (post.owner === 'you' && view.value === 'you' && !post.sourceCurrent()) {
        article.append(element('p', 'The original preview changed or was closed. This post stays a snapshot. Delete it or prepare a new version.'));
      }
      if (view.value === 'you') {
        const actions = element('div', '');
        actions.className = 'actions';
        const likeButton = textButton('', () => like(post, likeButton));
        likeButton.dataset.like = post.id;
        const commentButton = textButton('', () => {
          if (selectedPost !== post.id) commentDraft = { text: '', reply: null, edit: null };
          selectedPost = post.id;
          drawDiscussion();
          discussion.focus({ preventScroll: true });
          discussion.scrollIntoView({ block: 'nearest' });
        });
        commentButton.dataset.discuss = post.id;
        actions.append(likeButton, commentButton, textButton('Share sample', () => share(post)), textButton('Report', () => report(post)));
        if (post.owner === 'you') actions.append(textButton('Delete post', () => {
          activeModalPost = post.id;
          postDialog(post, 'Delete sample post?', element('p', 'This removes it from the local feed and its discussions. It does not delete the private source records or recall downloads.'),
            action('Cancel', () => dialog.close()), action('Delete sample post', () => {
              post.deleted = true;
              post.blob = null;
              post.text = '';
              post.comments = [];
              post.sourceCurrent = null;
              dialog.close();
              syncAccess();
              status('Sample post deleted. Personal records are unchanged.');
            }));
        }));
        article.append(actions);
      }
      feed.append(article);
      reactionText(post);
    }
    if (!feed.children.length) feed.append(element('h2', more ? 'No accessible posts in this batch' : 'No accessible posts yet'), element('p', view.value === 'you'
      ? 'Choose a poster or intentionally follow a sample profile. No recommendations are inserted.'
      : 'This viewer preview has no accessible posts. No private poster or reaction details are shown.'));
    const end = $('#circle-end');
    end.replaceChildren();
    if (more) {
      const older = action('Load older posts', async () => {
        if (loading) return;
        loading = true;
        const revision = visitRevision;
        older.disabled = true;
        status('Loading the next sample batch…');
        await frame();
        loading = false;
        if (revision !== visitRevision) return;
        if (fail('page')) {
          status('Sample page failed. The current posts and reading position stay in place.');
          older.textContent = 'Retry older posts';
          older.disabled = false;
          return;
        }
        limit += 2;
        drawFeed();
        status('Older sample posts added.');
      });
      end.append(older);
    }
    else if (visible.length) end.append(element('p', eligible().some(post => !order.includes(post.id)) ? 'New posts are waiting above.' : 'You’re caught up with this sample visit.'));
    end.append(textButton('Back to Today', () => navigate('today')));
    globalThis.scrollTo(0, scroll);
  }

  function drawDiscussion() {
    const post = posts.get(selectedPost);
    discussion.hidden = !selectedPost;
    if (!selectedPost) { discussion.replaceChildren(); return; }
    if (!canView(post)) { unavailable(discussion); return; }
    const heading = element('h2', 'Discussion');
    heading.id = 'discussion-title';
    discussion.replaceChildren(heading, element('p', `${author(post)} · ${post.published} · Sample`), textButton('Close discussion', () => {
      selectedPost = null;
      commentDraft = { text: '', reply: null, edit: null };
      drawDiscussion();
      const card = feed.querySelector(`[data-post="${post.id}"]`);
      card?.querySelector('[data-discuss]')?.focus({ preventScroll: true });
    }));
    if (view.value !== 'you') { discussion.append(element('p', 'Responses are disabled in the viewer preview.')); return; }
    for (const comment of post.comments) {
      const row = element('div', '');
      row.className = comment.parent ? 'circle-comment reply' : 'circle-comment';
      row.dataset.comment = comment.id;
      row.append(element('strong', 'You · Sample comment'), element('p', comment.text));
      if (!comment.parent) row.append(textButton('Reply', () => {
        commentDraft = { ...commentDraft, reply: comment.id, edit: null };
        drawDiscussion();
        $('#circle-comment').focus();
      }));
      row.append(textButton('Edit', () => {
        commentDraft = { text: comment.text, edit: comment.id, reply: null };
        drawDiscussion();
        $('#circle-comment').focus();
      }), textButton('Delete', () => {
        activeModalPost = post.id;
        postDialog(post, 'Delete sample comment?', element('p', 'This also removes its sample replies.'), action('Cancel', () => dialog.close()), action('Delete comment', () => {
          post.comments = post.comments.filter(row => row.id !== comment.id && row.parent !== comment.id);
          commentDraft = { text: '', reply: null, edit: null };
          dialog.close();
          drawDiscussion();
          reactionText(post);
        }));
      }), textButton('Report comment', () => report(post, comment)));
      discussion.append(row);
    }
    const form = element('form', '');
    const input = element('textarea', '');
    input.id = 'circle-comment';
    input.rows = 3;
    input.required = true;
    input.maxLength = 240;
    input.value = commentDraft.text;
    input.oninput = () => { commentDraft.text = input.value; };
    const label = element('label', commentDraft.edit ? 'Edit your comment' : commentDraft.reply ? 'Reply (one level)' : 'Comment');
    label.append(input);
    const error = element('p', '');
    error.setAttribute('role', 'alert');
    const submit = element('button', commentDraft.edit ? 'Save comment' : 'Add comment (sample)');
    submit.type = 'submit';
    submit.className = 'primary';
    form.append(label, error, submit);
    form.onsubmit = async event => {
      event.preventDefault();
      if (!input.value.trim()) { error.textContent = 'Enter a comment.'; return; }
      const submitted = { ...commentDraft, text: input.value.trim() };
      submit.disabled = true;
      input.disabled = true;
      await frame();
      if (!canView(post) || view.value !== 'you') { syncAccess(); return; }
      if (selectedPost !== post.id) return;
      if (fail('comment')) {
        error.textContent = 'Sample comment failed. Your draft is still here. Retry Add comment.';
        submit.disabled = false;
        input.disabled = false;
        return;
      }
      if (submitted.edit) {
        const original = post.comments.find(row => row.id === submitted.edit);
        if (original) original.text = submitted.text;
      } else post.comments.push({ id: `comment-${++commentNumber}`, text: submitted.text, parent: submitted.reply });
      if (commentDraft.text === submitted.text) commentDraft = { text: '', reply: null, edit: null };
      notifications.push({ post: post.id });
      drawDiscussion();
      reactionText(post);
      $('#circle-comment').focus();
    };
    discussion.append(form);
    if (commentDraft.reply || commentDraft.edit) discussion.append(textButton('Cancel reply or edit', () => {
      commentDraft = { text: '', reply: null, edit: null };
      drawDiscussion();
    }));
  }

  async function fixtures() {
    if (loadPromise) return loadPromise;
    loadPromise = (async () => {
      const rows = [
        ['sample-a1', 'a', 100, '10:00', '8'], ['sample-a2', 'a', 90, '09:00', '12'],
        ['sample-a3', 'a', 80, '08:00', '6'], ['sample-b1', 'b', 95, '09:30', '4'],
      ];
      const prepared = [];
      for (const [id, owner, rank, time, value] of rows) {
        const snapshot = {
          schema: 'your-own.p07.snapshot.v1', kind: 'entry', template: 'p07-entry-v1', width: 1080, height: 1350,
          heading: 'Reading update', period: '6 October 2026', author: peer(owner).name, palette: 'warm', variant: owner === 'b' ? 'dark' : 'light',
          rows: [{ label: 'Pages advanced', value }], sample: true,
        };
        prepared.push({ id, owner, rank, published: `12 Oct · ${time}`, audience: owner === 'a' ? 'Public' : 'Followers', blob: await posterRenderer.image(snapshot), text: posterRenderer.text(snapshot), liked: false, comments: [] });
      }
      for (const post of prepared) posts.set(post.id, post);
    })();
    try { await loadPromise; } catch (error) { loadPromise = null; throw error; }
  }

  function showPerson(id) {
    activeModalPost = null;
    const person = id === 'you' ? identity() : peer(id);
    const items = [element('h3', person.name), element('p', `@${person.username} · ${person.visibility} · Sample profile`)];
    if (person.bio) items.push(element('p', person.bio));
    items.push(element('p', 'Discovery fields only. This view has no private tracking or restricted thumbnails.'));
    if (id !== 'you' && view.value === 'you') items.push(action(blocked.has(id) ? 'Unblock sample' : 'Block sample', () => block(id)));
    show('Sample profile', ...items);
  }

  function findPeople(query = '') {
    activeModalPost = null;
    const input = element('input', '');
    input.id = 'circle-search';
    input.type = 'search';
    input.value = query;
    input.maxLength = 40;
    const label = element('label', 'Search sample username or display name');
    label.append(input);
    const list = element('div', '');
    list.id = 'circle-people';
    function filter() {
      list.replaceChildren();
      const matches = people.filter(person => !blocked.has(person.id) && `${person.name} ${person.username}`.toLowerCase().includes(input.value.toLowerCase()));
      if (!matches.length) list.append(element('p', 'No matching sample profiles.'));
      for (const person of matches) {
        const row = element('section', '');
        row.append(textButton(person.name, () => showPerson(person.id)), element('p', `@${person.username} · ${person.visibility} · Sample`));
        const label = person.follow === 'following' ? 'Unfollow' : person.follow === 'requested' ? 'Cancel request' : person.visibility === 'Private' ? 'Request to follow' : 'Follow';
        const control = action(label, async () => {
          const revision = (person.revision || 0) + 1;
          person.revision = revision;
          control.disabled = true;
          if (person.follow !== 'none') {
            person.follow = 'none';
            syncAccess();
          } else if (person.visibility === 'Private') person.follow = 'requested';
          else {
            try {
              await fixtures();
              if (blocked.has(person.id) || person.revision !== revision) return;
              person.follow = 'following'; refreshOrder();
            }
            catch { control.disabled = false; control.textContent = 'Retry follow'; return; }
          }
          if (list.isConnected) filter();
          updateNew();
        });
        row.append(control);
        list.append(row);
      }
    }
    input.oninput = filter;
    show('Find sample people', label, list, element('p', 'These two profiles are fixtures, not real people or recommendations. Private requests do not reveal posts.'));
    filter();
    input.focus();
  }

  function block(id) {
    const person = peer(id);
    const wasBlocked = blocked.has(id);
    show(wasBlocked ? 'Unblock sample?' : 'Block sample?', element('p', wasBlocked
      ? 'This does not restore following or follower approval. Follow again intentionally.'
      : 'This removes the sample follow relationship and makes its content unavailable in this tab. It does not submit a report.'),
      action('Cancel', () => dialog.close()), action(wasBlocked ? 'Unblock' : 'Block', () => {
        person.revision = (person.revision || 0) + 1;
        if (wasBlocked) blocked.delete(id);
        else { blocked.add(id); person.follow = 'none'; }
        dialog.close();
        syncAccess();
        status(wasBlocked ? 'Sample unblocked. Following was not restored.' : 'Sample blocked. Following and content access were removed.');
      }));
  }

  function share(post) {
    if (!canView(post)) return;
    activeModalPost = post.id;
    const link = element('a', 'Open local reference');
    link.href = `#circle-post=${post.id}`;
    link.onclick = () => { dialog.close(); if (globalThis.location.hash === link.hash) openReference(); };
    const input = element('input', '');
    input.readOnly = true;
    input.value = `#circle-post=${post.id}`;
    const label = element('label', 'Local reference (this tab only)');
    label.append(input);
    const feedback = element('p', '');
    feedback.setAttribute('role', 'status');
    const copy = action('Copy local reference', async () => {
      try {
        if (!globalThis.navigator.clipboard) throw new Error('Clipboard unavailable');
        await globalThis.navigator.clipboard.writeText(input.value);
        feedback.textContent = 'Local reference copied. It does not grant access and stops working after reload.';
      } catch {
        input.focus(); input.select();
        feedback.textContent = 'Clipboard unavailable here. Copy the selected reference manually. It does not grant access.';
      }
    });
    const items = [element('p', 'This local reference keeps the source audience. It is not a public URL and will not open this tab’s data on another device.'), label, copy, feedback, link];
    if (post.owner === 'you' && view.value === 'you') {
      const download = element('a', 'Download my sample PNG');
      download.href = imageUrl(post);
      download.download = 'your-own-circle-sample.png';
      items.push(element('p', 'External copies cannot be recalled. This exports only your selected snapshot.'), download);
    }
    postDialog(post, 'Share sample reference', ...items);
  }

  function report(post, comment) {
    if (!canView(post)) return;
    activeModalPost = post.id;
    const reason = element('select', '');
    reason.id = 'circle-report-reason';
    for (const value of ['Choose reason', 'Harassment', 'Spam', 'Privacy concern', 'Other']) reason.append(element('option', value));
    const label = element('label', 'Reason');
    label.append(reason);
    const evidence = element('p', comment ? comment.text : post.text);
    const error = element('p', '');
    error.setAttribute('role', 'alert');
    const submit = action('Store sample report', async () => {
      if (!reason.selectedIndex) { error.textContent = 'Choose a reason.'; return; }
      submit.disabled = true;
      await frame();
      if (!canView(post)) { unavailable($('#content')); return; }
      if (fail('report')) { error.textContent = 'Sample report failed. Your reason is still selected. Retry.'; submit.disabled = false; return; }
      reports.push({ target: comment ? 'Comment' : 'Post', id: comment?.id || post.id, reason: reason.value, evidence: comment ? comment.text : post.text });
      show('Sample report stored', element('p', 'Only the selected item was included in this local report. No moderator or operator received it.'), action('View local receipts', showReports));
    });
    postDialog(post, comment ? 'Report sample comment' : 'Report sample post', element('p', 'Selected evidence only. Nothing is submitted outside this tab.'), evidence, label, error, submit);
  }

  function showReports() {
    activeModalPost = null;
    const rows = reports.length ? reports.map((report, i) => element('p', `Sample receipt ${i + 1} · ${report.target} · ${report.reason}`)) : [element('p', 'No sample reports stored.')];
    show('Local report receipts', ...rows, element('p', 'These are not moderation case IDs. No operator is connected.'));
  }

  function openReference() {
    if (!setupComplete) return;
    const id = globalThis.location.hash.slice('#circle-post='.length);
    if (!/^[a-z0-9-]{1,40}$/.test(id)) return;
    navigate('circle');
    const post = posts.get(id);
    activeModalPost = id;
    if (!canView(post)) { show('Post unavailable'); unavailable($('#content')); return; }
    postDialog(post, 'Local sample post', picture(post), element('p', post.text), action('Close post', () => dialog.close()));
  }

  function invalidateCandidate() {
    if (!candidateNode?.isConnected) return;
    if (!candidate?.current() || candidateIdentity !== JSON.stringify(identity())) {
      candidateNode.replaceChildren(element('p', 'The source or profile changed. Prepare and review a fresh poster before publication.'), action('Back to poster', () => { stopCandidate(); navigate('poster-page'); }));
      if (candidateUrl) globalThis.URL.revokeObjectURL(candidateUrl);
      candidateUrl = null;
    }
  }

  function compose(source) {
    stopCandidate();
    candidate = source;
    candidateIdentity = JSON.stringify(identity());
    activeModalPost = null;
    navigate('circle');
    const panel = element('div', '');
    candidateNode = panel;
    const image = element('img', '');
    candidateUrl = globalThis.URL.createObjectURL(source.blob);
    image.src = candidateUrl;
    image.width = 1080; image.height = 1350; image.alt = source.text;
    const audience = element('select', '');
    audience.id = 'circle-audience';
    for (const value of ['Followers', 'Public']) {
      const option = element('option', value);
      option.disabled = value === 'Public' && identity().visibility !== 'Public';
      audience.append(option);
    }
    const label = element('label', 'Audience for this sample post');
    label.append(audience);
    const feedback = element('p', '');
    feedback.setAttribute('role', 'alert');
    let accepted = false;
    const publish = action('Publish to this tab (sample)', async () => {
      if (accepted) return;
      if (!source.current() || candidateIdentity !== JSON.stringify(identity())) { invalidateCandidate(); return; }
      const pending = source.pending();
      if (pending.length) { feedback.textContent = `Resolve pending sample changes in ${pending.join(', ')} before this simulation. No post was created.`; return; }
      if (audience.value === 'Public' && identity().visibility !== 'Public') { feedback.textContent = 'A private sample profile can publish only to followers.'; return; }
      if ([...posts.values()].filter(post => post.owner === 'you' && !post.deleted).length >= 6) { feedback.textContent = 'This tab holds six sample publications. Delete one before publishing another.'; return; }
      const chosenAudience = audience.value;
      publish.disabled = true;
      audience.disabled = true;
      await frame();
      if (!source.current() || candidateIdentity !== JSON.stringify(identity())) { invalidateCandidate(); return; }
      if (source.pending().length) { feedback.textContent = 'Selected modes have pending sample changes. Resolve them before retrying.'; publish.disabled = audience.disabled = false; return; }
      if (fail('publish')) { feedback.textContent = 'Sample publication failed. The same preview and audience are still here. Retry.'; publish.disabled = audience.disabled = false; return; }
      accepted = true;
      const n = ++publicationNumber;
      const id = `own-${n}`;
      const publishedAt = new Date(Date.UTC(2026, 9, 12, 14, n));
      const published = `${publishedAt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })} · ${publishedAt.toISOString().slice(11,16)}`;
      posts.set(id, { id, owner: 'you', rank: 600 + n, published, audience: chosenAudience, sourceCurrent: source.current, blob: source.blob, text: source.text, liked: false, comments: [] });
      dialog.close();
      stopCandidate();
      view.value = 'you';
      refreshOrder();
      notifications.push({ post: id });
      status('Sample post created in this tab only. No network publication occurred.');
    });
    publish.className = 'primary';
    panel.append(element('p', 'Review the exact selected image, accessible text and audience. Nothing will leave this tab. Private saves and exports do not publish.'), image, element('p', source.text), label,
      element('p', identity().visibility === 'Private' ? 'Private sample profile: Public is unavailable.' : 'Public is an explicit choice; followers remain the default.'), feedback, publish);
    show('Review sample publication', panel);
  }

  $('#find-people').onclick = () => findPeople();
  $('#circle-compose').onclick = () => navigate('poster-page');
  $('#circle-view').onchange = () => {
    selectedPost = null;
    commentDraft = { text: '', reply: null, edit: null };
    if (dialog.open) dialog.close();
    stopCandidate();
    refreshOrder();
    syncAccess();
  };
  $('#circle-new').onclick = () => { refreshOrder(); status('New sample posts shown by request.'); };
  $('#circle-notifications').onclick = () => {
    activeModalPost = null;
    const rows = notifications.length ? notifications.map(item => action('Open sample activity on a post', () => {
      activeModalPost = item.post;
      const post = posts.get(item.post);
      if (!canView(post)) { show('Post unavailable'); unavailable($('#content')); return; }
      postDialog(post, 'Sample activity', picture(post), element('p', post.text));
    })) : [element('p', 'No sample notifications yet.')];
    show('Sample notifications', ...rows, element('p', 'Previews are generic. Opening rechecks the current simulated access.'));
  };
  $('#circle-followers').onclick = () => {
    show('Sample follower access', element('p', followerAllowed ? 'The follower viewer is approved in this simulation.' : 'The follower viewer has no approval.'), action(followerAllowed ? 'Remove sample follower' : 'Approve sample follower', () => {
      followerAllowed = !followerAllowed;
      view.querySelector('[value=follower]').textContent = followerAllowed ? 'Approved follower' : 'Removed follower';
      dialog.close();
      syncAccess();
      status('Sample follower access changed. Public posts still follow their own audience.');
    }));
  };
  $('#circle-blocked').onclick = () => {
    activeModalPost = null;
    show('Blocked samples', ...(blocked.size ? people.filter(person => blocked.has(person.id)).map(person => action(`Unblock ${person.name}`, () => block(person.id))) : [element('p', 'No blocked sample profiles.')]));
  };
  $('#circle-reports').onclick = showReports;
  $('#seed-circle').onclick = async () => {
    if (loading) return;
    loading = true;
    status('Preparing the explicitly requested sample feed…');
    $('#seed-circle').disabled = true;
    try {
      await fixtures();
      if (blocked.has('a')) { status('Sample A is blocked. Unblock and follow intentionally.'); }
      else {
        peer('a').follow = 'following';
        refreshOrder();
        status('Sample following feed loaded.');
      }
    } catch { status('Sample posters could not load. Retry Load a sample following feed.'); }
    loading = false;
    updateNew();
  };
  $('#new-sample-post').onclick = async () => {
    if (hasNewFixture || !loadPromise) return;
    const original = posts.get('sample-a1');
    hasNewFixture = true;
    posts.set('sample-a-new', { ...original, id: 'sample-a-new', rank: 110, published: '12 Oct · 11:00', liked: false, comments: [] });
    notifications.push({ post: 'sample-a-new' });
    updateNew();
    $('#circle-scene-status').textContent = 'One new sample post is waiting above. The current feed has not moved.';
  };
  $('#approve-sample-follow').onclick = async () => {
    if (peer('b').follow !== 'requested' || blocked.has('b')) return;
    await fixtures();
    if (peer('b').follow !== 'requested' || blocked.has('b')) return;
    peer('b').follow = 'following';
    notifications.push({ post: 'sample-b1' });
    updateNew();
    status('Sample B approved the request. Use Show new posts to inspect it.');
  };
  $('#revoke-sample-follow').onclick = () => {
    peer('b').follow = 'none';
    syncAccess();
    status('Sample B’s approval was revoked. Its poster and discussion are no longer available.');
  };
  doc.addEventListener('circlecompose', event => compose(event.detail));
  doc.addEventListener('circleopen', () => {
    if (!opened) { opened = true; refreshOrder(); }
    else updateNew();
  });
  doc.addEventListener('circleidentity', () => {
    if (lastVisibility === 'Public' && identity().visibility === 'Private') {
      for (const post of posts.values()) if (post.owner === 'you') post.audience = 'Followers';
    }
    lastVisibility = identity().visibility;
    invalidateCandidate();
    if (opened) syncAccess();
  });
  doc.addEventListener('posterchange', () => {
    invalidateCandidate();
    if (opened) drawFeed();
  });
  globalThis.addEventListener('hashchange', () => {
    if (globalThis.location.hash.startsWith('#circle-post=')) openReference();
  });
  globalThis.addEventListener('pagehide', () => {
    for (const url of media.values()) globalThis.URL.revokeObjectURL(url);
    if (candidateUrl) globalThis.URL.revokeObjectURL(candidateUrl);
  });
  updateNew();
  if (globalThis.location.hash.startsWith('#circle-post=')) openReference();
}
