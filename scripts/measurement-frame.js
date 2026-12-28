'use strict';
// A single standard Google tag, in an opaque origin, after authenticated opt-in.
(() => {
  const origin = 'https://workbenchcad.github.io';
  const measurementId = 'G-4WFLY7LMW2';
  if (window.parent === window || window.origin !== 'null') return;
  let initialized = false;
  window.addEventListener('message', e => {
    if (initialized || e.source !== window.parent || e.origin !== origin || e.data?.type !== 'wb:measure') return;
    const {route, debug} = e.data;
    if (typeof route !== 'string' || !/^\/(?:learn\/(?:c(?:0[1-9]|[1-3][0-9]|40)\/)?)?$/.test(route)) return;
    initialized = true;
    const page = origin + route;
    const report = status => { if (debug === true) window.parent.postMessage({type:'wb:measure-status', status}, origin); };

    // Google expects a readable cookie surface; emulate only transient cookies
    // within this isolated document. Native storage and parent data stay inaccessible.
    const cookies = new Map();
    try {
      Object.defineProperty(document, 'cookie', {
        get: () => [...cookies].map(([k,v]) => k + '=' + v).join('; '),
        set: value => {
          const pair = String(value).split(';', 1)[0], sep = pair.indexOf('=');
          if (sep > 0) {
            const key = pair.slice(0, sep).trim();
            if (/^_ga(?:_[A-Za-z0-9]+)?$/.test(key)) cookies.set(key, pair.slice(sep + 1));
          }
        }
      });
    } catch { report('error'); return; }
    if (debug === true) {
      window.addEventListener('error', () => report('error'));
      document.addEventListener('securitypolicyviolation', () => report('error'));
      try {
        new window.PerformanceObserver(list => {
          for (const entry of list.getEntries()) {
            const url = new URL(entry.name);
            if (url.protocol === 'https:' && url.hostname.endsWith('.google-analytics.com') &&
                url.pathname === '/g/collect' && url.searchParams.get('tid') === measurementId &&
                url.searchParams.get('en') === 'page_view' && url.searchParams.get('dl') === page) {
              report(entry.responseStatus >= 400 ? 'error' : 'observed');
            }
          }
        }).observe({type:'resource', buffered:true});
      } catch {}
    }

    // Basic consent implementation: this frame does not exist before opt-in.
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    const gtag = window.gtag;
    gtag('js', new Date());
    gtag('consent', 'default', {analytics_storage:'granted', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'});
    const session = Math.floor(Date.now() / 1000);
    const temporaryId = Math.floor(Math.random() * 2147483647) + '.' + session;
    gtag('config', measurementId, {
      send_page_view:false, client_id:temporaryId, page_location:page, page_title:'Workbench CAD',
      page_referrer:'', allow_google_signals:false, allow_ad_personalization_signals:false
    });
    gtag('event','page_view',{
      send_to:measurementId, page_location:page, page_title:'Workbench CAD', page_referrer:'',
      session_id:session, ...(debug === true ? {debug_mode:true, event_callback:() => report('processed')} : {})
    });
    const script = document.createElement('script');
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    script.onload = () => report('loaded');
    script.onerror = () => report('error');
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    document.head.append(script);
  });
})();
