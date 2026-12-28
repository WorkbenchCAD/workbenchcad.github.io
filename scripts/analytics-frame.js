'use strict';
// An isolated frame has no access to learner DOM or storage. Only the canonical
// parent may initialize it, after selecting Allow analytics.
(() => {
  const origin = 'https://workbenchcad.github.io';
  const measurementId = 'G-4WFLY7LMW2';
  if (window.parent === window) return;
  let started = false;
  window.addEventListener('message', event => {
    if (started || event.origin !== origin || event.source !== window.parent) return;
    const input = event.data;
    if (input?.type !== 'workbench:analytics:init' || typeof input.path !== 'string' ||
        !/^\/(?:learn\/(?:[a-z0-9-]+\/)?)?$/.test(input.path)) return;
    started = true;
    const debug = input.debug === true;
    const report = status => {
      if (debug) window.parent.postMessage({type:'workbench:analytics:status',status}, origin);
    };
    if (debug) {
      document.addEventListener('securitypolicyviolation', event => {
        if (['connect-src','img-src','script-src','script-src-elem'].includes(event.effectiveDirective)) report('blocked');
      });
      try {
        new window.PerformanceObserver(list => {
          for (const entry of list.getEntries()) {
            let url;
            try { url = new URL(entry.name); } catch (_) { continue; }
            if (!(url.hostname === 'analytics.google.com' || url.hostname.endsWith('.google-analytics.com'))) continue;
            if (url.pathname !== '/g/collect') continue;
            report(entry.responseStatus >= 200 && entry.responseStatus < 300 ? 'collection-2xx' : 'collection-observed');
          }
        }).observe({type:'resource',buffered:true});
      } catch (_) { /* Resource Timing is optional; use DevTools if unavailable. */ }
    }
    // One ephemeral ID, never read/write cookies or learning storage ourselves.
    const random = window.crypto.getRandomValues(new Uint32Array(2));
    window.dataLayer = [];
    window.gtag = function(){ window.dataLayer.push(arguments); };
    const gtag = window.gtag;
    gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    gtag('js',new Date());
    // Standard single Google tag configuration with one automatic page view.
    // No duplicate global set, manual page_view, GTM container or timing watchdog.
    gtag('config',measurementId,{
      send_page_view:true,client_id:random[0]+'.'+random[1],
      page_location:origin+input.path,page_referrer:'',page_title:'Workbench CAD',
      allow_google_signals:false,allow_ad_personalization_signals:false,
      ...(debug ? {debug_mode:true} : {})
    });
    const tag = document.createElement('script');
    tag.async = true;
    tag.referrerPolicy = 'no-referrer';
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    tag.onload = () => report('tag-loaded');
    tag.onerror = () => report('tag-error');
    document.head.append(tag);
  });
})();
