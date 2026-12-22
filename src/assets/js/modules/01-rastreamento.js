/* Classifica ações sem transformar cliques em pedidos qualificados. */
  document.addEventListener('click', e => {
    const el = e.target.closest?.('[data-track]'); if (!el) return;
    const track = el.dataset.track;
    const event = track.startsWith('whatsapp_fin') || track.startsWith('phone_fin') ? 'finance_click'
      : track.startsWith('whatsapp') ? 'whatsapp_click'
      : track.startsWith('phone') ? 'phone_click'
      : track.startsWith('maps') ? 'map_click'
      : track.startsWith('download_') ? track : null;
    if (!event) return;
    const action = { event, action_source: track, page_path: window.location.pathname };
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag === 'function') {
      window.gtag('event', event, { action_source: track, page_path: window.location.pathname });
    } else {
      window.dataLayer.push(action);
    }
  });
