'use strict';
// One optional page measurement per document. Never read course records.
(() => {
  const origin = 'https://workbenchcad.github.io';
  const preference = 'workbench-measurement-v2';
  const measurementId = 'G-4WFLY7LMW2';
  const disabled = 'ga-disable-' + measurementId;
  const tagUrl = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
  const previous = ['workbench-measurement-v1', 'workbench-analytics-preference-v4', 'workbench-analytics-preference-v3'];
  let route;
  try {
    const url = new URL(document.querySelector('link[rel="canonical"]').href);
    if (url.origin !== origin || !/^\/(?:learn\/(?:c(?:0[1-9]|[1-3][0-9]|40)\/)?)?$/.test(url.pathname)) return;
    route = url.pathname;
  } catch { return; }

  let choice = null, sent = false, tag = null, observer = null;
  window[disabled] = true;
  try {
    choice = localStorage.getItem(preference);
    if (!['yes','no'].includes(choice)) {
      choice = previous.some(key => localStorage.getItem(key) === 'no') ? 'no' : null; // Renew old opt-ins; honor opt-outs.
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
    element('p', 'Optional Google Analytics counts public page visits and uses session cookies and technical information. The Google tag runs on this page and is not isolated from browser learning storage. Workbench does not include your learning records in its analytics events. Advertising is disabled. Declining does not affect the course.'), buttons);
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
  function clearAnalyticsCookies() {
    // Only remove this integration's two session cookies, never learning data.
    for (const name of ['wb_ga', 'wb_ga_' + measurementId.slice(2)]) {
      try { document.cookie = name + '=; Max-Age=0; Path=/; Secure; SameSite=Lax'; } catch {}
    }
  }
  function stop() {
    window[disabled] = true;
    if (observer) observer.disconnect();
    observer = null;
    if (tag) tag.remove();
    tag = null;
    if (sent) clearAnalyticsCookies();
  }
  function render() {
    if (choice !== 'yes') {
      stop();
      status(choice === 'no' ? 'declined.' : 'awaiting consent.');
      return;
    }
    if (sent) { if (!tag) status('allowed for the next page.'); return; }
    if (document.querySelector('script[src*="googletagmanager.com/gtag/js"]')) { status('another Google tag already exists.'); return; }
    sent = true;
    window[disabled] = false;
    const page = origin + route;
    if (debug) {
      try {
        observer = new window.PerformanceObserver(list => {
          if (choice !== 'yes') return;
          for (const entry of list.getEntries()) {
            const url = new URL(entry.name);
            if (url.protocol === 'https:' && url.hostname.endsWith('.google-analytics.com') &&
                url.pathname === '/g/collect' && url.searchParams.get('tid') === measurementId) {
              status(entry.responseStatus >= 400 ? 'collection request failed.' :
                'Google collection resource observed; confirm the page view in GA4 Realtime.');
            }
          }
        });
        observer.observe({type:'resource', buffered:true});
      } catch {}
    }
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    const gtag = window.gtag;
    gtag('js', new Date());
    gtag('consent', 'default', {
      analytics_storage:'granted', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'
    });
    gtag('config', measurementId, {
      send_page_view:false, page_location:page, page_title:'Workbench CAD', page_referrer:'',
      cookie_prefix:'wb', cookie_domain:'none', cookie_expires:0, cookie_update:false,
      cookie_flags:'SameSite=Lax;Secure', allow_google_signals:false, allow_ad_personalization_signals:false
    });
    gtag('event', 'page_view', {
      send_to:measurementId, page_location:page, page_title:'Workbench CAD', page_referrer:'',
      ...(debug ? {debug_mode:true, event_callback:() => {
        if (choice === 'yes' && diagnostic && !diagnostic.textContent.includes('collection resource')) {
          status('Google tag processed the page view; receipt unverified.');
        }
      }} : {})
    });
    tag = element('script');
    tag.async = true;
    tag.referrerPolicy = 'no-referrer';
    tag.onerror = () => { if (choice === 'yes') status('Google tag failed to load.'); };
    tag.src = tagUrl;
    status('loading Google tag.');
    document.head.append(tag);
  }
  function save(value) {
    choice = value;
    let saved = false;
    try { localStorage.setItem(preference, value); saved = true; }
    catch { if (value === 'no') try { localStorage.removeItem(preference); } catch {} }
    if (value === 'no') for (const key of previous) {
      try { localStorage.setItem(key, 'no'); } catch {}
    }
    render();
    show(false);
    settings.focus();
    if (value === 'no' && sent && saved) window.location.reload();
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
      if (sent && choice === 'no') window.location.reload();
    }
  });
  show(choice === null);
  render();
})();
