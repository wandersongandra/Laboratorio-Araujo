  // A classe que oculta conteúdo só é ativada após observar todos os elementos.
  const rv = $$('.rv, .rv-img');
  if (!motionPreference.matches && 'IntersectionObserver' in window && rv.length) {
    try {
      const map = new Map();
      const io = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) {
          (map.get(e.target) || []).forEach(x => x.classList.add('in'));
          io.unobserve(e.target);
        }
      }), { rootMargin: '0px 0px -5% 0px', threshold: 0 });
      rv.forEach(el => {
        const target = el.classList.contains('rv-img') ? el.parentElement : el;
        if (!map.has(target)) { map.set(target, []); io.observe(target); }
        map.get(target).push(el);
        const box = target.getBoundingClientRect();
        if (box.bottom > 0 && box.top < innerHeight) el.classList.add('in');
      });
      // Foco, fragmentos e alterações de preferência nunca deixam conteúdo oculto.
      const reveal = el => {
        if (!el) return;
        rv.forEach(item => {
          if (item.contains(el) || el.contains(item)) item.classList.add('in');
        });
      };
      document.addEventListener('focusin', e => reveal(e.target));
      const revealHash = () => {
        try { reveal(document.getElementById(decodeURIComponent(location.hash.slice(1)))); }
        catch { /* Fragmento inválido: manter o comportamento do navegador. */ }
      };
      addEventListener('hashchange', revealHash);
      revealHash();
      motionPreference.addEventListener('change', e => {
        if (e.matches) {
          io.disconnect();
          rv.forEach(el => el.classList.add('in'));
          document.documentElement.classList.remove('motion-ready');
        }
      });
      document.documentElement.classList.add('motion-ready');
    } catch {
      rv.forEach(el => el.classList.add('in'));
    }
  } else rv.forEach(el => el.classList.add('in'));

