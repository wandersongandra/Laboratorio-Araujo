  // Modo básico. A tag externa só é carregada depois de uma escolha positiva.
  if (location.origin === 'https://laboratoriodentalaraujo.com.br' && typeof fetch === 'function') {
    const panel = $('#analytics-consent');
    const settings = $('#analytics-settings');
    const accept = $('#analytics-accept');
    const reject = $('#analytics-reject');
    const close = $('#analytics-close');
    const choiceKey = 'lda-analytics-consent-v1';
    const measurementId = 'G-D6D6B2BP0V';
    let loaded = false;
    let policy = null;
    const readChoice = () => { try { return localStorage.getItem(choiceKey); } catch { return null; } };
    const sectionFor = path => {
      if (path.startsWith('/servicos/')) return '/servicos/';
      if (path.startsWith('/blog/')) return '/blog/';
      return ['/', '/sobre/', '/trabalhos/', '/envio-para-todo-brasil/', '/perguntas-frequentes/',
        '/contato/', '/politica-de-privacidade/', '/termos-de-uso/', '/mapa-do-site/'].includes(path) ? path : null;
    };
    const section = sectionFor(location.pathname);
    const pageLocation = 'https://laboratoriodentalaraujo.com.br' + (section || '/');
    const referrer = () => {
      try {
        const url = new URL(document.referrer);
        return ['google.com', 'google.com.br', 'bing.com', 'duckduckgo.com'].includes(url.hostname.replace(/^www\./, ''))
          ? url.origin + '/' : '';
      } catch { return ''; }
    };
    function gtag() { window.dataLayer.push(arguments); }
    const load = () => {
      if (loaded || !section || readChoice() !== 'granted') return;
      const url = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
      try {
        if (window.trustedTypes) {
          policy = policy || window.trustedTypes.createPolicy('lda-analytics', {
            createScriptURL: value => {
              if (value !== url) throw new TypeError('URL de tag inválida');
              return value;
            }
          });
        }
        const script = document.createElement('script');
        script.async = true;
        script.src = policy ? policy.createScriptURL(url) : url;
        window.dataLayer = window.dataLayer || [];
        window['ga-disable-' + measurementId] = false;
        gtag('consent', 'default', { analytics_storage:'denied', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied' });
        gtag('consent', 'update', { analytics_storage:'granted', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied' });
        gtag('js', new Date());
        gtag('config', measurementId, {
          send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
          ads_data_redaction: true, page_location: pageLocation, page_referrer: referrer(), page_title: 'Laboratório Dental Araújo'
        });
        gtag('event', 'page_view', { page_location: pageLocation, page_referrer: referrer(), page_title: 'Laboratório Dental Araújo' });
        loaded = true;
        document.head.appendChild(script);
      } catch { /* Se a política de segurança impedir a tag, não coletar. */ }
    };
    const revoke = () => {
      if (!loaded) return;
      window['ga-disable-' + measurementId] = true;
      const names = document.cookie.split(';').map(part => part.split('=')[0].trim())
        .filter(name => name === '_ga' || name.startsWith('_ga_'));
      for (const name of names) {
        for (const domain of ['', '; Domain=laboratoriodentalaraujo.com.br']) {
          document.cookie = name + '=; Max-Age=0; Path=/; SameSite=Lax; Secure' + domain;
        }
      }
      // Recarregar encerra a execução da tag já carregada.
      location.reload();
    };
    const update = choice => {
      try { localStorage.setItem(choiceKey, choice); } catch { return; }
      panel.hidden = true;
      if (choice === 'granted') load();
      else revoke();
      settings.focus();
    };
    if (panel && settings && accept && reject && close && section) {
      settings.hidden = false;
      accept.addEventListener('click', () => update('granted'));
      reject.addEventListener('click', () => update('denied'));
      close.addEventListener('click', () => { panel.hidden = true; settings.focus(); });
      settings.addEventListener('click', () => { panel.hidden = false; accept.focus(); });
      document.addEventListener('lda:analytics', e => {
        if (!loaded || readChoice() !== 'granted') return;
        const action = e.detail?.action_source;
        const allowed = ['quote_whatsapp_click','whatsapp_click','phone_click','quote_phone_click','map_click','email_click','download_requisicao'];
        if (allowed.includes(e.detail?.event) && typeof action === 'string' && Object.hasOwn(trackingEvents, action)
          && trackingEvents[action] === e.detail.event && !action.includes('_fin')) {
          gtag('event', e.detail.event, { action_source: action, page_location: pageLocation, page_referrer: referrer(), page_title: 'Laboratório Dental Araújo' });
        }
      });
      window.addEventListener('storage', e => {
        if (e.key !== choiceKey) return;
        if (readChoice() === 'granted') load();
        else revoke();
        panel.hidden = readChoice() !== null;
      });
      const choice = readChoice();
      if (choice === 'granted') load();
      else if (choice !== 'denied') panel.hidden = false;
    }
  }
