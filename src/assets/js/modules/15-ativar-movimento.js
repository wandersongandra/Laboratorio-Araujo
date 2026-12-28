  // Efeitos contínuos não precisam consumir frames fora da tela ou em abas ocultas.
  const animatedSections = $$('.hero, .phero--photo, .strip, .map');
  if ('IntersectionObserver' in window) {
    try {
      const idleObserver = new IntersectionObserver(entries => entries.forEach(entry => {
        entry.target.classList.toggle('motion-idle', !entry.isIntersecting);
      }));
      animatedSections.forEach(el => idleObserver.observe(el));
    } catch { /* A animação original segue disponível. */ }
  }
  const syncVisibility = () => document.documentElement.classList.toggle('motion-background', document.hidden);
  document.addEventListener('visibilitychange', syncVisibility);
  syncVisibility();

  // Controle geral de animação acessível; a preferência é só da aba e não mede audiência.
  const motionToggle = $('[data-motion-toggle]');
  if (motionToggle) {
    const applyMotionPause = paused => {
      document.documentElement.classList.toggle('motion-paused', paused);
      motionToggle.setAttribute('aria-pressed', String(paused));
      motionToggle.setAttribute('aria-label', paused ? 'Retomar efeitos visuais' : 'Pausar efeitos visuais');
      motionToggle.title = motionToggle.getAttribute('aria-label');
      if (paused) {
        $$('.rv, .rv-img').forEach(el => el.classList.add('in'));
        $$('[data-count]').forEach(el => { el.textContent = el.dataset.count; });
      }
    };
    let paused = false;
    try { paused = sessionStorage.getItem('lda-motion-paused') === 'true'; } catch { /* Preferência opcional. */ }
    applyMotionPause(paused);
    motionToggle.hidden = false;
    motionToggle.addEventListener('click', () => {
      paused = !paused;
      applyMotionPause(paused);
      try { sessionStorage.setItem('lda-motion-paused', String(paused)); } catch { /* Ainda funciona nesta página. */ }
    });
  }
