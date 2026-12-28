'use strict';
// One optional page measurement per document. Never read course records.
(() => {
  const origin = 'https://workbenchcad.github.io';
  const preference = 'workbench-measurement-v1';
  const previous = ['workbench-analytics-preference-v4', 'workbench-analytics-preference-v3'];
  let route;
  try {
    const url = new URL(document.querySelector('link[rel="canonical"]').href);
    if (url.origin !== origin || !/^\/(?:learn\/(?:c(?:0[1-9]|[1-3][0-9]|40)\/)?)?$/.test(url.pathname)) return;
    route = url.pathname;
  } catch { return; }

  let choice = null, frame = null, sent = false;
  try {
    choice = localStorage.getItem(preference);
    if (!['yes','no'].includes(choice)) {
      const last = previous.map(key => localStorage.getItem(key)).find(value => value === 'yes' || value === 'no');
      choice = last === 'no' ? 'no' : null; // Renew old opt-ins; honor opt-outs.
    }
  } catch { choice = null; }
  const debug = new URLSearchParams(document.location.search).get('wb_analytics_debug') === '1';

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }
  const panel = element('section', '', 'wb-analytics-panel');
  panel.id = 'wb-measurement-choices';
  panel.setAttribute('aria-label', 'Optional page measurement');
  const buttons = element('div', '', 'wb-analytics-actions');
  const decline = element('button', 'Decline analytics'), allow = element('button', 'Allow analytics');
  const settings = element('button', 'Privacy settings', 'wb-analytics-settings');
  for (const button of [decline, allow, settings]) button.type = 'button';
  settings.setAttribute('aria-controls', panel.id);
  buttons.append(decline, allow);
  panel.append(element('h2', 'Cookie & privacy preferences'),
    element('p', 'Optional Google Analytics records public page visits using a temporary identifier and technical information. It does not access learning records, persist analytics cookies, or enable advertising. Declining does not affect the course.'), buttons);
  document.body.append(panel, settings);
  const diagnostic = debug ? element('output') : null;
  if (diagnostic) {
    diagnostic.setAttribute('aria-live','polite');
    document.body.append(diagnostic);
  }
  const status = message => { if (diagnostic) diagnostic.textContent = 'Analytics diagnostic: ' + message; };
  function show(open) {
    panel.hidden = !open;
    settings.hidden = open;
    settings.setAttribute('aria-expanded', String(open));
  }
  function render() {
    if (choice !== 'yes') {
      if (frame) frame.remove();
      frame = null;
      status(choice === 'no' ? 'declined.' : 'awaiting consent.');
      return;
    }
    if (sent) { if (!frame) status('allowed for the next page.'); return; }
    sent = true;
    const current = element('iframe');
    frame = current;
    current.hidden = true;
    current.title = 'Optional page measurement';
    current.setAttribute('sandbox', 'allow-scripts');
    current.referrerPolicy = 'no-referrer';
    current.src = '/measurement-frame.html?v=1';
    current.addEventListener('load', () => {
      if (frame === current && choice === 'yes') current.contentWindow.postMessage({type:'wb:measure', route, debug}, '*');
    });
    status('loading Google tag.');
    document.body.append(current);
  }
  function save(value) {
    choice = value;
    try { localStorage.setItem(preference, value); }
    catch { if (value === 'no') try { localStorage.removeItem(preference); } catch {} }
    if (value === 'no') for (const key of previous) {
      try { localStorage.setItem(key, 'no'); } catch {}
    }
    render();
    show(false);
    settings.focus();
  }
  allow.addEventListener('click', () => save('yes'));
  decline.addEventListener('click', () => save('no'));
  settings.addEventListener('click', () => { show(true); decline.focus(); });
  panel.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); show(false); settings.focus(); } });
  window.addEventListener('storage', e => {
    if (e.key === null || (e.key === preference && e.newValue !== 'yes') ||
        (previous.includes(e.key) && e.newValue === 'no')) {
      choice = e.newValue === 'no' ? 'no' : null;
      if (choice === 'no') try { localStorage.setItem(preference,'no'); } catch {}
      render(); show(choice === null);
    }
  });
  const messages = {
    loaded: 'Google tag loaded; receipt unverified.',
    processed: 'Google tag processed the page view; receipt unverified.',
    observed: 'Matching collection request observed. Confirm in GA4 Realtime.',
    error: 'Google tag or collection failed.'
  };
  let highest = 0;
  const ranks = {loaded:1, processed:2, observed:3, error:4};
  window.addEventListener('message', e => {
    if (!frame || e.source !== frame.contentWindow || e.origin !== 'null' || e.data?.type !== 'wb:measure-status') return;
    if (Object.hasOwn(messages, e.data.status) && ranks[e.data.status] > highest) {
      highest = ranks[e.data.status]; status(messages[e.data.status]);
    }
  });
  show(choice === null);
  render();
})();
