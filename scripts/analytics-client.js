'use strict';
// Store only a consent preference, never read learner records.
(() => {
  const key = 'workbench-analytics-preference-v3';
  const canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) return;
  let path;
  try {
    const url = new URL(canonical.href);
    if (url.origin !== 'https://workbenchcad.github.io') return;
    path = url.pathname;
    if (!/^\/(?:learn\/(?:[a-z0-9-]+\/)?|feedback\/)?$/.test(path)) return;
  } catch (_) { return; }
  // Explicit diagnostic switch only; never forward arbitrary URL parameters.
  const debug = new URLSearchParams(document.location?.search || '').get('wb_analytics_debug') === '1';
  let choice = null, frame = null;
  try {
    const saved = localStorage.getItem(key);
    if (saved === 'yes' || saved === 'no') choice = saved;
  } catch (_) {}
  const panel = document.createElement('section');
  panel.className = 'wb-analytics-panel';
  panel.id = 'wb-analytics-preferences';
  panel.setAttribute('aria-label', 'Cookie and privacy preferences');
  const title = document.createElement('h2');
  title.textContent = 'Cookie & privacy preferences';
  const notice = document.createElement('p');
  notice.textContent = 'We use optional Google Analytics to understand which public pages are visited. We do not sell your data or share it for advertising. Google receives limited page-visit and technical information only if you allow analytics; CAD answers and saved learning progress stay on your device. Analytics runs separately from your learning data. You can decline and still use the entire course.';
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
  function show(open) {
    panel.hidden = !open;
    preferences.hidden = open;
    preferences.setAttribute('aria-expanded', String(open));
  }
  function renderFrame() {
    if (choice === 'yes' && !frame) {
      frame = document.createElement('iframe');
      frame.title = 'Optional page-visit analytics';
      frame.setAttribute('sandbox', 'allow-scripts');
      frame.referrerPolicy = 'no-referrer';
      frame.hidden = true;
      frame.src = '/analytics-frame.html?page=' + encodeURIComponent(path) + (debug ? '&debug=1' : '');
      document.body.append(frame);
    } else if (choice !== 'yes' && frame) {
      frame.remove(); frame = null;
    }
  }
  function choose(value) {
    choice = value;
    try { localStorage.setItem(key, value); } catch (_) {}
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
  renderFrame();
  show(choice === null);
})();
