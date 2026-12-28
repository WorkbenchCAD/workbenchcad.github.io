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
                url.searchParams.get('en') !== 'page_view') continue;
            const status = entry.responseStatus;
            if (status >= 200 && status < 300) report('collection-2xx');
            else if (status >= 400) report('collection-error');
            else report('collection-observed');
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
    // Explicitly route one page view. A callback signals processing only.
    const page = {page_location:origin+input.path,page_referrer:'',page_title:'Workbench CAD'};
    gtag('config',measurementId,{
      send_page_view:false,client_id:random[0]+'.'+random[1],
      allow_google_signals:false,allow_ad_personalization_signals:false,
      ...page
    });
    gtag('event','page_view',{
      send_to:measurementId,...page,
      ...(debug ? {debug_mode:true,event_callback:() => report('processed')} : {})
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
