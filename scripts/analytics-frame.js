'use strict';
// Opaque-origin sandbox: no access to the parent's DOM, cookies or localStorage.
// This frame is created only after the visitor explicitly allows analytics.
(() => {
  if (window.parent === window) return;
  const path = new URLSearchParams(window.location.search).get('page') || '';
  if (!/^\/(?:learn\/(?:[a-z0-9-]+\/)?|feedback\/)?$/.test(path)) return;
  const pageLocation = 'https://workbenchcad.github.io' + path;
  const measurementId = 'G-4WFLY7LMW2';
  window.dataLayer = window.dataLayer || [];
  function gtag(){ window.dataLayer.push(arguments); }
  // Explicit consent in this isolated frame; advertising remains disabled.
  gtag('consent', 'default', {ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'});
  gtag('consent', 'update', {analytics_storage:'granted'});
  gtag('set', {allow_google_signals:false,allow_ad_personalization_signals:false,page_location:pageLocation,page_referrer:'',page_title:'Workbench CAD'});
  gtag('js', new Date());
  gtag('config', measurementId, {send_page_view:false});
  gtag('event', 'page_view', {send_to:measurementId,page_location:pageLocation,page_referrer:'',page_title:'Workbench CAD'});
  // Direct Google tag avoids a separate GTM container/event trigger dependency.
  const tag = document.createElement('script');
  tag.async = true;
  tag.referrerPolicy = 'no-referrer';
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
  tag.onload = () => console.info('Workbench: Google Analytics tag loaded; page view queued (delivery not verified).');
  tag.onerror = () => console.warn('Workbench: Google Analytics tag failed to load.');
  document.head.append(tag);
})();
