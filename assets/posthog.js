(() => {
  const settings = document.querySelector('[data-analytics-settings]');
  const route = new Map([
    ['/', '/'],
    ['/index.html', '/'],
    ['/ms', '/ms.html'],
    ['/ms.html', '/ms.html'],
    ['/ar', '/ar.html'],
    ['/ar.html', '/ar.html'],
    ['/privacy', null],
    ['/privacy.html', null],
    ['/privacy-ms', null],
    ['/privacy-ms.html', null],
    ['/privacy-ar', null],
    ['/privacy-ar.html', null],
  ]);
  const choiceKey = 'tgpu-analytics-consent-v1';
  const visitorKey = 'tgpu-analytics-browser-v1';
  const sessionKey = 'tgpu-analytics-session-v1';
  const channels = new Map([
    ['linkedin', 'social'],
    ['whatsapp', 'messaging'],
    ['email', 'email'],
    ['youtube', 'video'],
    ['partner', 'referral'],
  ]);
  const campaigns = new Set(['legacy-hq', 'niaga', 'teman-haramain', 'healthcare-b2b', 'amanah-os', 'matchos']);
  const referrers = new Map([
    ['linkedin.com', 'linkedin'], ['lnkd.in', 'linkedin'],
    ['whatsapp.com', 'whatsapp'], ['wa.me', 'whatsapp'],
    ['youtube.com', 'youtube'], ['youtu.be', 'youtube'],
    ['google.com', 'google'], ['google.com.my', 'google'],
    ['bing.com', 'bing'], ['duckduckgo.com', 'duckduckgo'],
    ['tgpu.my', 'tgpu'], ['tgpu.tech', 'tgpu'],
    ['tgpugulf.com', 'tgpu'], ['gccmarketentry.me', 'tgpu'],
  ]);
  const config = window.__POSTHOG_CONFIG__;
  const { hostname, pathname, protocol } = location;
  if (!settings || protocol !== 'https:' || hostname !== 'tgpu.my' || !route.has(pathname) ||
      config?.host !== 'https://us.i.posthog.com' || !/^phc_[A-Za-z0-9]+$/.test(config?.token ?? '') ||
      settings.dataset.analyticsReady) return;
  settings.dataset.analyticsReady = 'true';

  const accept = settings.querySelector('[data-analytics-accept]');
  const decline = settings.querySelector('[data-analytics-decline]');
  const protectedChoice = navigator.globalPrivacyControl === true ||
    [navigator.doNotTrack, window.doNotTrack].some(value => value === '1' || value === 'yes');
  let browserStorage;
  let tabStorage;
  try {
    browserStorage = window.localStorage;
    tabStorage = window.sessionStorage;
    browserStorage.getItem(choiceKey);
    tabStorage.getItem(sessionKey);
  } catch {
    return;
  }

  function clearIdentifiers() {
    browserStorage.removeItem(visitorKey);
    tabStorage.removeItem(sessionKey);
  }

  if (protectedChoice || browserStorage.getItem(choiceKey) === 'internal') {
    clearIdentifiers();
    return;
  }

  function acquisition() {
    const query = new URLSearchParams(location.search);
    const source = query.get('utm_source');
    const medium = query.get('utm_medium');
    const campaign = query.get('utm_campaign');
    if (channels.has(source) && channels.get(source) === medium) {
      return {
        traffic_source: source,
        utm_source: source,
        utm_medium: medium,
        ...(campaigns.has(campaign) ? { utm_campaign: campaign } : {}),
      };
    }

    if (!document.referrer) return { traffic_source: 'direct' };
    try {
      const referrer = new URL(document.referrer);
      const host = referrer.hostname.replace(/^www\./, '');
      const match = [...referrers].find(([domain]) => host === domain || host.endsWith('.' + domain));
      return { traffic_source: match?.[1] ?? 'other_referral' };
    } catch {
      return { traffic_source: 'other_referral' };
    }
  }

  let sent = false;
  function capturePageview() {
    const page = route.get(pathname);
    if (!page || sent || browserStorage.getItem(choiceKey) !== 'granted') return;
    try {
      const now = Date.now();
      const saved = JSON.parse(tabStorage.getItem(sessionKey) ?? 'null');
      const newSession = !saved?.id || now - saved.lastSeen >= 30 * 60 * 1000;
      const session = newSession ? { id: crypto.randomUUID(), acquisition: acquisition(), landing_page: page } : saved;
      // Revalidate persisted data before it can enter an event.
      const traffic = session.acquisition ?? {};
      const source = traffic.traffic_source;
      const allowedSource = channels.has(source) || [...referrers.values(), 'direct', 'other_referral'].includes(source);
      const validUtm = channels.has(source) && source === traffic.utm_source && channels.get(source) === traffic.utm_medium;
      const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
      const savedVisitor = browserStorage.getItem(visitorKey);
      const visitor = uuid.test(savedVisitor ?? '') ? savedVisitor : crypto.randomUUID();
      if (!uuid.test(session.id)) return;
      browserStorage.setItem(visitorKey, visitor);
      tabStorage.setItem(sessionKey, JSON.stringify({ ...session, lastSeen: now }));
      sent = true;

      const event = {
        api_key: config.token,
        event: '$pageview',
        distinct_id: visitor,
        properties: {
          $process_person_profile: false,
          $geoip_disable: true,
          $session_id: session.id,
          $host: hostname,
          $pathname: page,
          $current_url: location.origin + page,
          product: 'legacy_hq',
          environment: 'production',
          landing_page: ['/', '/ms.html', '/ar.html'].includes(session.landing_page) ? session.landing_page : page,
          traffic_source: allowedSource ? source : 'unknown',
          ...(validUtm ? { utm_source: source, utm_medium: traffic.utm_medium } : {}),
          ...(validUtm && campaigns.has(traffic.utm_campaign) ? { utm_campaign: traffic.utm_campaign } : {}),
        },
      };

      void fetch(config.host + '/i/v0/e/', {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
        body: JSON.stringify(event),
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        keepalive: true,
      }).catch(() => {});
    } catch {
      // Storage, crypto or networking restrictions leave the current page usable.
    }
  }

  function showChoice() {
    const choice = browserStorage.getItem(choiceKey);
    settings.hidden = choice === 'internal';
    accept.setAttribute('aria-pressed', String(choice === 'granted'));
    decline.setAttribute('aria-pressed', String(choice === 'denied'));
    if (choice !== 'granted') clearIdentifiers();
  }

  accept.addEventListener('click', () => {
    if (browserStorage.getItem(choiceKey) === 'internal') return;
    browserStorage.setItem(choiceKey, 'granted');
    showChoice();
    capturePageview();
  });

  decline.addEventListener('click', () => {
    browserStorage.setItem(choiceKey, 'denied');
    showChoice();
  });

  window.addEventListener('storage', event => {
    if (event.key === choiceKey || event.key === null) showChoice();
  });

  showChoice();
  capturePageview();
})();
