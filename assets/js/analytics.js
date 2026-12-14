(function () {
  'use strict';

  // Record detail pages resolve their language before this script runs.
  const id = document.currentScript.dataset.measurementId;
  const language = document.documentElement.lang.split('-')[0];
  const labels = {
    en: ['Privacy', 'Turn off analytics', 'Turn on analytics'],
    ja: ['プライバシー', 'アクセス解析をオフにする', 'アクセス解析をオンにする'],
    zh: ['隐私说明', '关闭访问统计', '开启访问统计']
  };
  const privacy = document.getElementById('privacy-link');
  const toggles = document.querySelectorAll('[data-analytics-choice]');
  privacy.textContent = labels[language][0];
  privacy.hash = language;
  const preference = 'site-analytics-disabled';
  const disabled = 'ga-disable-' + id;
  let started = false;

  function showChoice(off) {
    for (const toggle of toggles) {
      toggle.textContent = labels[toggle.dataset.analyticsChoice][off ? 2 : 1];
      toggle.hidden = false;
    }
  }

  function stop() {
    window[disabled] = true;
    for (const name of ['_ga', '_ga_' + id.slice(2)]) {
      document.cookie = name + '=; Max-Age=0; Path=/; SameSite=Lax; Secure';
      document.cookie = name + '=; Max-Age=0; Domain=' + location.hostname + '; Path=/; SameSite=Lax; Secure';
    }
    showChoice(true);
  }

  function start() {
    window[disabled] = false;
    showChoice(false);
    if (started) return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    window.gtag = gtag;

    // Apply the more restrictive default before any measurement starts.
    gtag('consent', 'default', {
      region: [
        'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE',
        'GR', 'HU', 'IS', 'IE', 'IT', 'LV', 'LI', 'LT', 'LU', 'MT', 'NL',
        'NO', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'GB', 'CH'
      ],
      analytics_storage: 'denied'
    });
    gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    gtag('js', new Date());
    // GA4 supplies one automatic page_view and enhanced outbound click events.
    gtag('config', id, {
      page_language: language,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_domain: location.hostname
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.appendChild(script);
  }

  function syncChoice() {
    try {
      if (localStorage.getItem(preference) === 'yes') {
        stop();
        return;
      }
    } catch (_) {
      // Leave analytics off if this browser cannot store an opt-out.
      showChoice(true);
      window[disabled] = true;
      return;
    }
    start();
  }

  function toggleChoice() {
    const off = !window[disabled];
    try {
      if (off) localStorage.setItem(preference, 'yes');
      else localStorage.removeItem(preference);
    } catch (_) { /* Respect the choice for this document. */ }
    if (off) stop();
    else start();
  }

  for (const toggle of toggles) toggle.addEventListener('click', toggleChoice);
  window.addEventListener('storage', function (event) {
    if (event.key === preference || event.key === null) syncChoice();
  });
  window.addEventListener('pageshow', function (event) {
    if (event.persisted) syncChoice();
  });
  syncChoice();
})();
