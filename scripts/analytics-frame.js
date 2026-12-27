'use strict';
// Runs in an opaque-origin sandbox. No access to the parent's DOM, cookies or localStorage.
(() => {
  if (window.parent === window) return;
  const path = new URLSearchParams(window.location.search).get('page') || '';
  if (!/^\/(?:learn\/(?:[a-z0-9-]+\/)?|feedback\/)?$/.test(path)) return;
  const pageLocation = 'https://workbenchcad.github.io' + path;
  window.dataLayer = window.dataLayer || [];
  function gtag(){ window.dataLayer.push(arguments); }
  gtag('consent', 'default', {ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'});
  gtag('js', new Date());
  window.dataLayer.push({'gtm.start': Date.now(), event:'gtm.js'});
  window.dataLayer.push({event:'workbench_page_view', page_location:pageLocation, page_referrer:'', send_page_view:false});
  const tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-5RX4S7VB';
  tag.onload = () => console.info('Workbench: Google Tag Manager script loaded (event delivery not verified).');
  tag.onerror = () => console.warn('Workbench: Google Tag Manager script failed to load.');
  document.head.append(tag);
})();
