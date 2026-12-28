  // Valor final no HTML: só iniciar a contagem quando o número estiver na tela.
  const cnt = $$('[data-count]');
  if (cnt.length && 'IntersectionObserver' in window) {
    const finals = () => cnt.forEach(el => { el.textContent = el.dataset.count; });
    const run = el => {
      const to = +el.dataset.count, t0 = performance.now(), dur = 1400;
      const tick = t => {
        if (motionPreference.matches || document.documentElement.classList.contains('motion-paused')) {
          el.textContent = String(to);
          return;
        }
        const k = Math.min(1, (t - t0) / dur);
        el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    try {
      const ioc = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) {
          if (!motionPreference.matches && !document.documentElement.classList.contains('motion-paused')) run(e.target);
          ioc.unobserve(e.target);
        }
      }), { threshold: .6 });
      cnt.forEach(el => ioc.observe(el));
      motionPreference.addEventListener('change', finals);
    } catch { finals(); }
  }

