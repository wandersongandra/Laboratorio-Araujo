/* Contrato de eventos de intenção, sem armazenar dados ou enviar a um fornecedor.
 * Um coletor autorizado deve escutar lda:analytics após o consentimento aplicável.
 * Não registrar URL de destino, query, texto de mensagens, identificadores ou dados clínicos.
 */
  const trackingEvents = Object.freeze({
    whatsapp_hero: 'quote_whatsapp_click', whatsapp_header: 'whatsapp_click',
    whatsapp_footer: 'whatsapp_click', whatsapp_float: 'whatsapp_click',
    whatsapp_contact: 'whatsapp_click', whatsapp_cta: 'whatsapp_click',
    whatsapp_aside: 'whatsapp_click', whatsapp_processo: 'whatsapp_click',
    whatsapp_util: 'whatsapp_click', whatsapp_orcamento: 'quote_whatsapp_click',
    phone: 'phone_click', phone_aside: 'phone_click', phone_cta: 'phone_click',
    phone_util: 'phone_click', phone_footer: 'phone_click', phone_orcamento: 'quote_phone_click',
    whatsapp_fin: 'finance_click', phone_fin: 'finance_click',
    maps: 'map_click', maps_footer: 'map_click', email: 'email_click', download_requisicao: 'download_requisicao'
  });
  document.addEventListener('click', e => {
    const el = e.target.closest?.('[data-track]');
    if (!el) return;
    const track = el.dataset.track;
    if (!Object.hasOwn(trackingEvents, track)) return;
    const canonical = $('link[rel="canonical"]');
    if (!canonical) return;
    const pagePath = new URL(canonical.href).pathname;
    const action = Object.freeze({ event: trackingEvents[track], action_source: track, page_path: pagePath });
    document.dispatchEvent(new CustomEvent('lda:analytics', { detail: action }));
  });
