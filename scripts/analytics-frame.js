'use strict';
// Opaque-origin sandbox: no access to the parent's DOM, cookies or localStorage.
// This frame is created only after the visitor explicitly allows analytics.
(() => {
  if (window.parent === window) return;
  const params = new URLSearchParams(window.location.search);
  const path = params.get('page') || '';
  const debug = params.get('debug') === '1';
  if (!/^\/(?:learn\/(?:[a-z0-9-]+\/)?|feedback\/)?$/.test(path)) return;
  const pageLocation = 'https://workbenchcad.github.io' + path;
  const measurementId = 'G-4WFLY7LMW2';
  // The sandbox cannot read or set first-party analytics cookies. Supply a
  // random, in-memory client ID for this frame only; never store or reuse it.
  const random = new Uint32Array(2);
  window.crypto.getRandomValues(random);
  const clientId = random[0] + '.' + random[1];
  window.dataLayer = window.dataLayer || [];
  window.gtag = function(){ window.dataLayer.push(arguments); };
  const gtag = window.gtag;
  // Diagnostic mode is opt-in independently of ordinary page-view consent.
  // Do not print the request URL, analytics ID parameters or visitor data.
  if (debug) {
    document.addEventListener('securitypolicyviolation', event => {
      if (['connect-src','img-src','script-src','script-src-elem'].includes(event.effectiveDirective))
        console.warn('Workbench analytics debug: CSP blocked ' + event.effectiveDirective + '.');
    });
    if (typeof window.PerformanceObserver === 'function') {
      try {
        const observer = new window.PerformanceObserver(list => {
          for (const entry of list.getEntries()) {
            let url;
            try { url = new URL(entry.name); } catch (_) { continue; }
            const host = url.hostname;
            if (!(host === 'google-analytics.com' || host.endsWith('.google-analytics.com') || host === 'analytics.google.com')) continue;
            if (!['/g/collect','/collect','/j/collect'].includes(url.pathname)) continue;
            const status = entry.responseStatus;
            console.info('Workbench analytics debug: collection request observed; response status ' +
              (Number.isInteger(status) && status > 0 ? status : 'unavailable') + '.');
          }
        });
        observer.observe({type:'resource',buffered:true});
      } catch (_) { console.warn('Workbench analytics debug: Resource Timing unavailable.'); }
    }
  }
  // Explicit consent in this isolated frame; advertising remains disabled.
  // This frame is only created after opt-in, so initialize with the actual
  // analytics choice rather than queueing a conflicting denied/granted pair.
  gtag('consent', 'default', {ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});
  gtag('set', {allow_google_signals:false,allow_ad_personalization_signals:false,page_location:pageLocation,page_referrer:'',page_title:'Workbench CAD',client_id:clientId});
  gtag('js', new Date());
  gtag('config', measurementId, {send_page_view:false,client_id:clientId,
    page_location:pageLocation,page_referrer:'',page_title:'Workbench CAD',
    allow_google_signals:false,allow_ad_personalization_signals:false});
  let completed = false;
  const watchdog = setTimeout(() => {
    if (!completed) console.warn('Workbench: Google Analytics event processing was not confirmed; check network delivery.');
  }, 10000);
  gtag('event', 'page_view', {send_to:measurementId,page_location:pageLocation,
    page_referrer:'',page_title:'Workbench CAD',client_id:clientId,
    ...(debug ? {debug_mode:true} : {}),
    event_callback: () => {
      if (completed) return;
      completed = true;
      clearTimeout(watchdog);
      console.info('Workbench: Google Analytics page view processed by tag (receipt not verified).');
    }});
  // Direct Google tag avoids a separate GTM container/event trigger dependency.
  const tag = document.createElement('script');
  tag.async = true;
  tag.referrerPolicy = 'no-referrer';
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
  tag.onload = () => console.info('Workbench: Google Analytics tag loaded; page view queued (delivery not verified).');
  tag.onerror = () => {
    clearTimeout(watchdog);
    console.warn('Workbench: Google Analytics tag failed to load.');
  };
  document.head.append(tag);
})();
