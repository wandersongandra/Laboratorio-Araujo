  // A cópia é apenas visual. Sem JS ou com movimento reduzido, a lista segue manual.
  $$('.strip').forEach(strip => {
    const list = $('.strip__set', strip);
    const rail = $('.strip__rail', strip);
    const button = $('[data-strip-toggle]', strip);
    if (!list || !rail || !button) return;
    const copy = list.cloneNode(true);
    copy.classList.add('strip__dup');
    copy.setAttribute('aria-hidden', 'true');
    copy.inert = true;
    rail.append(copy);
    button.addEventListener('click', () => {
      const paused = strip.classList.toggle('is-paused');
      button.setAttribute('aria-pressed', String(paused));
      button.textContent = paused ? 'Continuar' : 'Pausar';
    });
    strip.classList.add('strip-ready');
  });
