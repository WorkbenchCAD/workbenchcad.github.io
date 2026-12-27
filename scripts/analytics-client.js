'use strict';
// Only a one-bit opt-in preference lives in localStorage. Never inspect learning data.
(() => {
  const key = 'workbench-analytics-opt-in-v1';
  const canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) return;
  let path;
  try {
    const url = new URL(canonical.href);
    if (url.origin !== 'https://workbenchcad.github.io') return;
    path = url.pathname;
    if (!/^\\/(?:learn\\/(?:[a-z0-9-]+\\/)?|feedback\\/)?$/.test(path)) return;
  } catch (_) { return; }
  let enabled = false, frame = null;
  try { enabled = localStorage.getItem(key) === 'yes'; } catch (_) {}
  const container = document.createElement('div');
  container.setAttribute('role', 'region');
  container.setAttribute('aria-label', 'Optional analytics');
  const notice = document.createElement('p');
  notice.textContent = 'Optional Google page-visit measurement. No saved CAD progress, answers, or personal details are shared. The site works without analytics.';
  const button = document.createElement('button');
  button.type = 'button';
  container.append(notice, button);
  (document.querySelector('footer') || document.querySelector('main') || document.body).append(container);
  function render() {
    button.textContent = enabled ? 'Disable optional analytics' : 'Enable optional analytics';
    button.setAttribute('aria-pressed', String(enabled));
    if (enabled && !frame) {
      frame = document.createElement('iframe');
      frame.title = 'Optional page-visit analytics';
      frame.setAttribute('sandbox', 'allow-scripts');
      frame.referrerPolicy = 'no-referrer';
      frame.hidden = true;
      frame.src = '/analytics-frame.html?page=' + encodeURIComponent(path);
      document.body.append(frame);
    } else if (!enabled && frame) { frame.remove(); frame = null; }
  }
  button.addEventListener('click', () => {
    enabled = !enabled;
    try { if (enabled) localStorage.setItem(key, 'yes'); else localStorage.removeItem(key); } catch (_) {}
    render();
  });
  render();
})();
