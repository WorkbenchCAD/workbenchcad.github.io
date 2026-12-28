'use strict';
// An isolated frame has no access to learner DOM or storage. Only the canonical
// parent may initialize it, after selecting Allow analytics.
(() => {
  const origin = 'https://workbenchcad.github.io';
  const measurementId = 'G-4WFLY7LMW2';
  if (window.parent === window || window.origin !== 'null') return;
  let started = false;
  window.addEventListener('message', event => {
    if (started || event.origin !== origin || event.source !== window.parent) return;
    const input = event.data;
    if (input?.type !== 'workbench:analytics:init' || typeof input.path !== 'string' ||
        !/^\/(?:learn\/(?:c(?:0[1-9]|[1-3][0-9]|40)\/)?)?$/.test(input.path)) return;
    started = true;
    const pageLocation = origin + input.path;
    const debug = input.debug === true;
    const report = status => {
      if (debug) window.parent.postMessage({type:'workbench:analytics:status',status}, origin);
    };
    if (debug) {
      window.addEventListener('error', () => report('runtime-error'));
      window.addEventListener('unhandledrejection', () => report('runtime-error'));
      document.addEventListener('securitypolicyviolation', event => {
        if (['connect-src','img-src','script-src','script-src-elem'].includes(event.effectiveDirective)) report('blocked');
      });
      try {
        new window.PerformanceObserver(list => {
          for (const entry of list.getEntries()) {
            let url;
            try { url = new URL(entry.name); } catch (_) { continue; }
            if (url.protocol !== 'https:' || !url.hostname.endsWith('.google-analytics.com')) continue;
            if (url.pathname !== '/g/collect') continue;
            if (url.searchParams.get('tid') !== measurementId ||
                url.searchParams.get('en') !== 'page_view' ||
                url.searchParams.get('dl') !== pageLocation) continue;
            const status = entry.responseStatus;
            if (status >= 200 && status < 300) report('collection-2xx');
            else if (status >= 400) report('collection-error');
            else report('collection-observed');
          }
        }).observe({type:'resource',buffered:true});
      } catch (_) { /* Resource Timing is optional; use DevTools if unavailable. */ }
    }
    // In an opaque sandbox even reading document.cookie can throw. Give this
    // document an empty, non-persistent surface. Never read native cookie data.
    try {
      Object.defineProperty(document, 'cookie', {get: () => '', set: () => {}});
    } catch {
      report('runtime-error');
      return;
    }

    window.dataLayer = window.dataLayer || [];
    window.gtag = function() { window.dataLayer.push(arguments); };
    const gtag = window.gtag;
    // The parent initializes only after renewed, explicit analytics permission.
    // Signal that choice accurately; the opaque frame still blocks native storage.
    // Queue the timestamp first, then default deny and opt-in before measurement.
    gtag('js', new Date());
    gtag('consent', 'default', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    gtag('consent', 'update', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    // A fresh, non-persistent identifier for this single page-view attempt.
    const sessionId = Math.floor(Date.now() / 1000);
    const clientId = String(Math.floor(Math.random() * 2147483647)) + '.' + sessionId;
    const page = {page_location: pageLocation, page_referrer: '', page_title: 'Workbench CAD'};
    gtag('config', measurementId, {
      send_page_view: false,
      client_id: clientId,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      ...page
    });
    gtag('event', 'page_view', {
      send_to: measurementId,
      session_id: sessionId,
      ...page,
      ...(debug ? {debug_mode: true, event_callback: () => report('processed')} : {})
    });
    const tag = document.createElement('script');
    tag.async = true;
    tag.referrerPolicy = 'no-referrer';
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    tag.onload = () => report('tag-loaded');
    tag.onerror = () => report('tag-error');
    document.head.append(tag);

    // Keep the existing GA4 destination and load the requested GTM container
    // only inside this already-authorized opaque frame. One shared dataLayer
    // and one initialization timestamp; do not reset or resend the GA4 event.
    window.dataLayer.push({'gtm.start': Date.now(), event: 'gtm.js', ...page});
    const container = document.createElement('script');
    container.async = true;
    container.referrerPolicy = 'no-referrer';
    container.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-5RX4S7VB';
    document.head.append(container);
  });
})();
