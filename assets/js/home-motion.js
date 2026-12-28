(() => {
  'use strict';
  const sheet = document.querySelector('.profile-sheet');
  if (!sheet || !window.gsap) return;
  const svg = sheet.querySelector('.lattice [role="img"] svg');
  const replay = sheet.querySelector('.lattice button');
  const all = selector => Array.from(sheet.querySelectorAll(selector));
  const navigation = performance.getEntriesByType('navigation')[0];
  const internal = navigation && navigation.type === 'navigate' && document.referrer &&
    new URL(document.referrer).origin === location.origin;
  const returning = sheet.hasAttribute('data-language-switch') || internal ||
    document.documentElement.hasAttribute('data-travel') || (navigation && navigation.type === 'back_forward');

  // Order the lattice by shell in its projected coordinate system.
  // These are illustration timings, not physical time or solver steps.
  function drawLattice() {
    const distance = (x, y) => Math.hypot(x - 260, (y - 165) * 1.64);
    const start = r => .85 * Math.max(0, 1 - r / 220);
    const tl = gsap.timeline({paused: true});
    for (const edge of svg.querySelectorAll(':scope > path')) {
      const length = edge.getTotalLength();
      const a = edge.getPointAtLength(0);
      const b = edge.getPointAtLength(length);
      const ra = distance(a.x, a.y), rb = distance(b.x, b.y);
      const offset = ra > rb ? length : -length;
      const at = start(Math.max(ra, rb));
      tl.fromTo(edge, {strokeDasharray: length, strokeDashoffset: offset, opacity: .12},
        {strokeDashoffset: 0, opacity: Number(edge.getAttribute('opacity')),
          duration: .34, ease: 'power1.inOut'}, at + .06);
    }
    for (const node of svg.querySelectorAll('use')) {
      const r = distance(node.getAttribute('x'), node.getAttribute('y'));
      const at = start(r);
      tl.fromTo(node, {opacity: .08, y: -9},
        {opacity: Number(node.getAttribute('opacity')), y: 0, duration: .42, ease: 'power3.out'}, at);
      if (r < 55) {
        tl.to(node, {y: -4, duration: .18, ease: 'sine.out', repeat: 1, yoyo: true}, 1.06);
      }
    }
    return tl;
  }

  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    const network = drawLattice();
    const caption = sheet.querySelector('.feature-paper figcaption');
    const intro = gsap.timeline({defaults: {ease: 'power3.out'}});
    intro.from(all('.profile-text header, .profile-text p, .profile-links'), {
      y: returning ? 6 : 14, opacity: .65, duration: returning ? .38 : .68,
      stagger: returning ? .035 : .085, clearProps: 'opacity,transform'
    });
    intro.from(caption, {opacity: .64, x: -9, duration: .55, clearProps: 'opacity,transform'}, returning ? 0 : .5);
    const play = () => network.restart();
    replay.hidden = false;
    replay.title = replay.getAttribute('aria-label');
    replay.addEventListener('click', play);

    // Hand scroll reveals to the browser once, without per-frame style writes.
    const reveals = new Set();
    function animate(el, frames, duration) {
      const animation = el.animate(frames, {
        duration, easing: 'cubic-bezier(.165,.84,.44,1)'
      });
      reveals.add(animation);
      animation.onfinish = animation.oncancel = () => reveals.delete(animation);
    }
    function reveal(el) {
      if (el === svg) return play();
      if (!el.animate) return;
      const img = el.querySelector('img');
      if (img) {
        animate(img, [
          {clipPath: 'inset(0 0 14% 0)', opacity: .55},
          {clipPath: 'inset(0 0 0% 0)', opacity: 1}
        ], 780);
      }
      animate(el, [
        {opacity: .62, transform: 'translateY(' + (img ? 16 : 8) + 'px)'},
        {opacity: 1, transform: 'translateY(0)'}
      ], 640);
    }
    const observer = 'IntersectionObserver' in window && new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        reveal(entry.target);
      }
    }, {threshold: .12});
    if (returning) { intro.progress(1); network.progress(1); }
    else if (observer) observer.observe(svg);
    else play();
    if (observer && !returning) {
      for (const el of all('.research-topics section, .news-list li')) observer.observe(el);
    }
    return () => {
      if (observer) observer.disconnect();
      for (const animation of reveals) animation.cancel();
      replay.hidden = true;
      replay.removeEventListener('click', play);
    };
  });
})();
