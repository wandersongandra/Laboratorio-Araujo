  const header = $('.header'), nav = $('#nav'), burger = $('#burger');
  let lastY = scrollY, ticking = false;
  const onScroll = () => {
    const y = scrollY;
    header.classList.toggle('is-stuck', y > 8);
    const canHide = !nav.classList.contains('open') && !header.contains(document.activeElement)
      && !$('.nav__group.open', nav);
    if (y > 600 && y > lastY + 6 && canHide) header.classList.add('is-hidden');
    else if (y < lastY - 6 || y < 600 || !canHide) header.classList.remove('is-hidden');
    lastY = y;
    ticking = false;
  };
  addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
  onScroll();

  const closeGroups = () => {
    $$('.nav__group.open', nav).forEach(g => {
      g.classList.remove('open');
      $('.nav__more', g).setAttribute('aria-expanded', 'false');
    });
  };
  $$('.nav__more', nav).forEach(b => b.addEventListener('click', () => {
    const group = b.closest('.nav__group');
    const wasOpen = group.classList.contains('open');
    closeGroups();
    if (!wasOpen) {
      group.classList.add('open');
      b.setAttribute('aria-expanded', 'true');
    }
  }));
  document.addEventListener('click', e => {
    if (!e.target.closest('.nav__group')) closeGroups();
  });
  nav.addEventListener('focusout', e => {
    if (e.relatedTarget && !nav.contains(e.relatedTarget)) closeGroups();
  });

  const setMenu = open => {
    nav.classList.toggle('open', open);
    burger.classList.toggle('open', open);
    document.documentElement.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    if (!open) closeGroups();
  };
  header.addEventListener('focusout', e => {
    if (e.relatedTarget && !header.contains(e.relatedTarget) && nav.classList.contains('open')) setMenu(false);
  });
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  $$('a', nav).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const group = $('.nav__group.open', nav);
    if (group) {
      const button = $('.nav__more', group);
      closeGroups();
      button.focus();
    } else if (nav.classList.contains('open')) {
      setMenu(false);
      burger.focus();
    }
  });
  const desktopNav = matchMedia('(min-width: 1025px)');
  desktopNav.addEventListener('change', e => { if (e.matches) setMenu(false); });

  const path = location.pathname.replace(/index\.html$/, '');
  $$('a[data-nav]', nav).forEach(a => {
    const h = a.getAttribute('href');
    if (h !== '/' ? path.startsWith(h) : path === '/') {
      a.classList.add('active');
      a.setAttribute('aria-current', 'page');
    }
  });
  document.documentElement.classList.add('nav-ready');

