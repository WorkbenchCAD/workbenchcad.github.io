'use strict';
// Store only a consent preference, never read learner records.
(() => {
  const key = 'workbench-analytics-preference-v4';
  const legacyKey = 'workbench-analytics-preference-v3';
  const canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) return;
  let path;
  try {
    const url = new URL(canonical.href);
    if (url.origin !== 'https://workbenchcad.github.io') return;
    path = url.pathname;
    if (!/^\/(?:learn\/(?:c(?:0[1-9]|[1-3][0-9]|40)\/)?)?$/.test(path)) return;
  } catch (_) { return; }
  // Explicit diagnostic switch only; never forward arbitrary URL parameters.
  const debug = new URLSearchParams(document.location?.search || '').get('wb_analytics_debug') === '1';
  let choice = null, frame = null, started = false;
  try {
    const saved = localStorage.getItem(key);
    if (saved === 'yes' || saved === 'no') choice = saved;
    else if (localStorage.getItem(legacyKey) === 'no') choice = 'no';
  } catch (_) {}
  const panel = document.createElement('section');
  panel.className = 'wb-analytics-panel';
  panel.id = 'wb-analytics-preferences';
  panel.setAttribute('aria-label', 'Cookie and privacy preferences');
  const title = document.createElement('h2');
  title.textContent = 'Cookie & privacy preferences';
  const notice = document.createElement('p');
  notice.textContent = 'We use optional Google Analytics to understand which public pages are visited. We do not sell your data or share it for advertising. If you allow analytics, you consent to Google measuring this visit using a temporary page identifier and limited technical information. Analytics cookies cannot persist in the isolated frame; CAD answers and saved learning progress stay on your device. Analytics runs separately from your learning data. You can decline and still use the entire course.';
  const actions = document.createElement('div');
  actions.className = 'wb-analytics-actions';
  const reject = document.createElement('button');
  reject.type = 'button'; reject.textContent = 'Decline analytics';
  const accept = document.createElement('button');
  accept.type = 'button'; accept.textContent = 'Allow analytics';
  actions.append(reject, accept);
  panel.append(title, notice, actions);
  const preferences = document.createElement('button');
  preferences.type = 'button'; preferences.className = 'wb-analytics-settings';
  preferences.textContent = 'Privacy settings';
  preferences.setAttribute('aria-controls', panel.id);
  document.body.append(panel, preferences);
  const status = debug ? document.createElement('output') : null;
  if (status) {
    status.setAttribute('aria-live', 'polite');
    document.body.append(status);
    const messages = {
      'tag-loaded':'Tag loaded. Waiting for page view processing.',
      'processed':'Page view processed by the tag. Check Network for delivery.',
      'runtime-error':'Analytics frame reported a runtime error.',
      'collection-observed':'Matching collection resource observed. Check Network for HTTP status.',
      'collection-error':'Matching collection resource returned an HTTP error.',
      'collection-2xx':'Collection returned HTTP success. Confirm the event in GA4 Realtime.',
      'blocked':'Analytics request blocked by content security policy.',
      'tag-error':'Google tag failed to load.'
    };
    // A late script load or callback must never overwrite a stronger signal.
    const priority = {'tag-loaded':1, processed:2, 'collection-observed':3, 'collection-2xx':4};
    let highest = 0;
    window.addEventListener('message', event => {
      if (!frame || event.source !== frame.contentWindow || event.origin !== 'null') return;
      if (event.data?.type !== 'workbench:analytics:status' || !Object.hasOwn(messages,event.data.status)) return;
      const rank = priority[event.data.status] || 5;
      if (rank <= highest) return;
      highest = rank;
      status.textContent = 'Analytics diagnostic: ' + messages[event.data.status];
    });
  }
  function show(open) {
    panel.hidden = !open;
    preferences.hidden = open;
    preferences.setAttribute('aria-expanded', String(open));
  }
  function renderFrame() {
    if (choice === 'yes' && !frame && !started) {
      started = true;
      frame = document.createElement('iframe');
      frame.title = 'Optional page-visit analytics';
      frame.setAttribute('sandbox', 'allow-scripts');
      frame.referrerPolicy = 'no-referrer';
      frame.hidden = true;
      const current = frame;
      current.addEventListener('load', () => {
        if (frame === current && choice === 'yes')
          current.contentWindow.postMessage({type:'workbench:analytics:init',path,debug}, '*');
      });
      current.src = '/analytics-frame.html?v=10';
      if (status) status.textContent = 'Analytics diagnostic: initializing.';
      document.body.append(current);
    } else if (choice !== 'yes') {
      frame?.remove();
      frame = null;
      if (status && started) status.textContent = 'Analytics diagnostic: consent withdrawn.';
      else if (status) status.textContent = choice === 'no' ? 'Analytics diagnostic: declined.' : 'Analytics diagnostic: awaiting consent.';
    } else if (!frame && status) {
      status.textContent = 'Analytics diagnostic: allowed for the next page.';
    }
  }
  function choose(value) {
    choice = value;
    try {
      localStorage.setItem(key, value);
      if (value === 'no') localStorage.setItem(legacyKey, 'no');
    } catch {
      // A full store can reject replacement of a saved opt-in.
      if (value === 'no') {
        try { localStorage.removeItem(key); localStorage.removeItem(legacyKey); } catch { /* In-memory decline still applies. */ }
      }
    }
    renderFrame();
    show(false);
    if (typeof preferences.focus === 'function') preferences.focus();
  }
  accept.addEventListener('click', () => choose('yes'));
  reject.addEventListener('click', () => choose('no'));
  preferences.addEventListener('click', () => {
    show(true);
    if (typeof reject.focus === 'function') reject.focus();
  });
  panel.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); choose(choice === 'yes' ? 'yes' : 'no'); }
  });
  // A withdrawal in another open learning page also stops this frame.
  window.addEventListener('storage', event => {
    if (event.key !== key && event.key !== legacyKey && event.key !== null) return;
    if (event.key === legacyKey && event.newValue !== 'no') return;
    if (event.key === legacyKey) {
      try { localStorage.setItem(key, 'no'); } catch { /* In-memory decline still applies. */ }
    }
    if (event.newValue === 'yes') return;
    choice = event.newValue === 'no' ? 'no' : null;
    renderFrame();
    show(choice === null);
  });
  renderFrame();
  show(choice === null);
})();
