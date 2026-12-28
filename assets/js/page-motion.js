(() => {
  'use strict';
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const localPath = url => new URL(url, location.href).pathname.replace(/^\/(zh|ja)\//, '/');
  let active;
  function markNavigation() {
    const links = document.querySelectorAll('#site-nav a');
    const section = localPath(document.body.dataset.route || location.pathname).split('/')[1];
    const current = document.querySelector('#site-nav .visible-links [aria-current], #site-nav .hidden-links [aria-current]') ||
      Array.from(links).find(a => localPath(a.href) === '/' + (section === 'publication' ? 'publications' : section) + '/');
    if (current && !current.querySelector('.nav-rule')) {
      const rule = document.createElement('span');
      rule.className = 'nav-rule';
      current.append(rule);
    }
  }

  function prepare(from, to, back) {
    root.dataset.travel = localPath(from) === localPath(to) ? 'language' : back ? 'back' : 'forward';
    const paper = [from, to].map(localPath).find(path => path.startsWith('/publication/'));
    if (!paper) return;
    const route = document.body.dataset.route || location.pathname;
    const title = localPath(route) === paper ? document.querySelector('#main h1') :
      Array.from(document.querySelectorAll('.record h3 a, .feature-paper figcaption > a'))
        .find(a => localPath(a.href) === paper);
    if (title && title.getBoundingClientRect().bottom > 0 && title.getBoundingClientRect().top < innerHeight) {
      title.style.viewTransitionName = 'paper-title';
      if (getComputedStyle(title).display === 'inline') title.style.display = 'inline-block';
    }
  }

  function clear() {
    delete root.dataset.travel;
    const el = document.querySelector('[style*="paper-title"]');
    if (el) {
      el.style.removeProperty('view-transition-name');
      if (el.style.display === 'inline-block') el.style.removeProperty('display');
    }
  }

  function enter(shared) {
    if (root.dataset.travel === 'language' || reduce.matches || !window.gsap || document.body.classList.contains('home')) return;
    const items = Array.from(document.querySelectorAll(
      '.cv-item, .record, .news-list li, .abstract-title, .page__content > p, .paper-figure, .link-directory__list li'
    )).filter(el => el.getBoundingClientRect().top < innerHeight + 60).slice(0, 8);
    if (!items.length) return;
    gsap.from(items, {
      y: shared ? 8 : 14, opacity: shared ? .6 : .38,
      duration: .32, stagger: {amount: .16}, ease: 'power2.out',
      clearProps: 'transform,opacity', overwrite: 'auto'
    });
  }

  function track(transition, incoming) {
    active = transition;
    transition.finished.finally(() => {
      if (active !== transition) return;
      active = null;
      clear();
    });
    if (incoming) transition.ready.then(() => enter(true), () => enter(false));
  }

  window.addEventListener('pageswap', event => {
    if (!event.viewTransition || !event.activation || reduce.matches) return;
    const {from, entry} = event.activation;
    if (!from || !entry) return;
    prepare(from.url, entry.url, entry.index >= 0 && entry.index < from.index);
    track(event.viewTransition, false);
  });
  window.addEventListener('pagereveal', event => {
    if (!event.viewTransition || reduce.matches) return;
    const nav = window.navigation && navigation.activation;
    clear();
    if (nav && nav.from) prepare(nav.from.url, location.href, nav.entry.index < nav.from.index);
    else prepare(document.referrer || '/', location.href, false);
    track(event.viewTransition, true);
  });
  window.addEventListener('pageshow', event => {
    if (!event.persisted && !active) enter(false);
  });
  markNavigation();
})();
