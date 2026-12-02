import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import test from 'node:test';
import vm from 'node:vm';
import { posthogBrowserConfig, posthogConfigScript } from '../src/posthog-config.mjs';

const source = readFileSync(new URL('../assets/posthog.js', import.meta.url), 'utf8');
const config = { token: 'phc_MockOnly', host: 'https://us.i.posthog.com' };
const choice = 'tgpu-analytics-consent-v1';
const interactions = 'tgpu-analytics-interactions-v1';

function storage(entries) {
  const items = new Map(entries);
  return {
    getItem: key => items.get(key) ?? null,
    setItem: (key, value) => items.set(key, value),
    removeItem: key => items.delete(key),
  };
}

function browser({
  url = 'https://tgpu.my/',
  referrer = '',
  configValue = config,
  browserStorage = storage(),
  tabStorage = storage(),
  navigator = {},
  doNotTrack,
  standalone = false,
} = {}) {
  const requests = [];
  const listeners = new Map();
  const windowEvents = new Map();
  const accept = {};
  const decline = {};
  for (const button of [accept, decline]) {
    button.addEventListener = (_, handler) => listeners.set(button, handler);
    button.setAttribute = () => {};
  }
  const settings = {
    hidden: true,
    dataset: {},
    querySelector: selector => selector === '[data-analytics-accept]' ? accept : decline,
  };
  const context = {
    URL,
    URLSearchParams,
    location: new URL(url),
    document: { querySelector: () => settings, referrer },
    navigator,
    window: {
      __POSTHOG_CONFIG__: configValue,
      localStorage: browserStorage,
      sessionStorage: tabStorage,
      doNotTrack,
      matchMedia: () => ({ matches: standalone }),
      addEventListener: (name, handler) => windowEvents.set(name, handler),
    },
    crypto: { randomUUID },
    fetch: async (url, init) => requests.push({ url, ...init, body: JSON.parse(init.body) }),
  };
  vm.createContext(context);
  const load = () => vm.runInContext(source, context);
  load();
  return {
    requests,
    settings,
    load,
    accept: () => listeners.get(accept)?.(),
    decline: () => listeners.get(decline)?.(),
    capture: (eventName, properties) => context.window.tgpuAnalytics?.captureInteraction(eventName, properties),
    updateConsent: () => windowEvents.get('storage')?.({ key: choice }),
  };
}

test('build and Express use the same fail-closed configuration', () => {
  assert.deepEqual(posthogBrowserConfig({}), {});
  assert.deepEqual(posthogBrowserConfig({ POSTHOG_HOST: config.host, POSTHOG_PROJECT_TOKEN: '<unsafe>' }), {});
  assert.deepEqual(posthogBrowserConfig({ POSTHOG_HOST: 'https://unknown.invalid', POSTHOG_PROJECT_TOKEN: config.token }), {});
  const env = { POSTHOG_HOST: config.host, POSTHOG_PROJECT_TOKEN: config.token };
  assert.deepEqual(posthogBrowserConfig(env), config);
  assert.equal(posthogConfigScript({}), 'window.__POSTHOG_CONFIG__ = {};\n');
});

test('first visit requires consent, sends an allowlisted payload, and captures once', () => {
  const page = browser({
    url: 'https://tgpu.my/index.html?utm_source=linkedin&utm_medium=social&utm_campaign=legacy-hq&token=secret#private',
    referrer: 'https://example.test/private?id=secret',
  });
  assert.equal(page.settings.hidden, false);
  assert.equal(page.requests.length, 0);
  page.accept();
  page.accept();
  page.load();
  assert.equal(page.requests.length, 1);
  const [request] = page.requests;
  assert.equal(request.url, config.host + '/i/v0/e/');
  assert.equal(request.referrerPolicy, 'no-referrer');
  assert.equal(request.credentials, 'omit');
  const { body } = request;
  assert.equal(body.event, '$pageview');
  assert.equal(body.properties.$current_url, 'https://tgpu.my/');
  assert.equal(body.properties.$process_person_profile, false);
  assert.equal(body.properties.$geoip_disable, true);
  assert.equal(body.properties.utm_campaign, 'legacy-hq');
  assert.doesNotMatch(JSON.stringify(body), /secret|example\.test/);
});

test('localized pages retain the consented browser and session with only coarse referrer data', () => {
  const browserStorage = storage([[choice, 'granted']]);
  const tabStorage = storage();
  const first = browser({ url: 'https://tgpu.my/ar', referrer: 'https://www.linkedin.com/private?q=personal', browserStorage, tabStorage });
  const next = browser({ url: 'https://tgpu.my/ms.html?utm_campaign=personal', browserStorage, tabStorage });
  const firstEvent = first.requests[0].body;
  const nextEvent = next.requests[0].body;
  assert.equal(firstEvent.distinct_id, nextEvent.distinct_id);
  assert.equal(firstEvent.properties.$session_id, nextEvent.properties.$session_id);
  assert.equal(nextEvent.properties.traffic_source, 'linkedin');
  assert.equal(nextEvent.properties.landing_page, '/ar.html');
  assert.equal(nextEvent.properties.$pathname, '/ms.html');
  assert.doesNotMatch(JSON.stringify([firstEvent, nextEvent]), /private|personal/);
});

test('withdrawal and cross-tab preference changes remove analytics identifiers', () => {
  const browserStorage = storage([[choice, 'granted']]);
  const tabStorage = storage();
  const page = browser({ browserStorage, tabStorage });
  assert.equal(page.requests.length, 1);
  browserStorage.setItem(choice, 'denied');
  page.updateConsent();
  assert.equal(browserStorage.getItem('tgpu-analytics-browser-v1'), null);
  assert.equal(tabStorage.getItem('tgpu-analytics-session-v1'), null);
  assert.equal(browser({ browserStorage, tabStorage }).requests.length, 0);
});

test('privacy preferences, internal traffic, development and unapproved routes fail closed', () => {
  for (const options of [
    { navigator: { globalPrivacyControl: true } },
    { navigator: { doNotTrack: '1' } },
    { doNotTrack: 'yes' },
    { url: 'https://tgpu.my/admin/' },
    { url: 'https://tgpu.my/privacy.html' },
    { url: 'https://tgpu.my/privacy-ar' },
    { url: 'https://admin.tgpu.my/' },
    { url: 'https://project.pages.dev/' },
    { url: 'http://localhost:3000/' },
    { configValue: {} },
    { configValue: { ...config, host: 'https://other.invalid' } },
    { browserStorage: storage([[choice, 'internal']]) },
  ]) {
    const page = browser({ browserStorage: storage([[choice, 'granted']]), ...options });
    assert.equal(page.requests.length, 0, JSON.stringify(options));
  }
});


test('existing pageview consent requires a new choice for interaction events', () => {
  const browserStorage = storage([[choice, 'granted']]);
  const page = browser({ browserStorage });
  page.capture('enquiry_started');
  assert.deepEqual(page.requests.map(request => request.body.event), ['$pageview']);

  page.accept();
  page.capture('enquiry_started', { email: 'private@example.test', message: 'private' });
  page.capture('product_details_opened', { product_category: 'living', product_domain: 'optic.tgpu.my', name: 'private' });
  page.capture('product_live_site_clicked', { product_category: 'living', product_domain: 'private.example' });
  page.capture('enquiry_completed');
  assert.deepEqual(page.requests.map(request => request.body.event), ['$pageview', 'enquiry_started', 'product_details_opened']);
  assert.doesNotMatch(JSON.stringify(page.requests), /private/);

  page.decline();
  page.capture('enquiry_started');
  assert.equal(browserStorage.getItem(interactions), null);
  assert.equal(page.requests.length, 3);
});

test('corrupt session data recovers and standalone mode only adds coarse context', () => {
  const page = browser({
    url: 'https://tgpu.my/ar?utm_source=instagram&utm_medium=social&patient_name=private',
    browserStorage: storage([[choice, 'granted']]),
    tabStorage: storage([['tgpu-analytics-session-v1', 'invalid JSON']]),
    standalone: true,
  });
  const { body } = page.requests[0];
  assert.equal(body.properties.app_name, 'TGPU Legacy');
  assert.equal(body.properties.app_domain, 'tgpu.my');
  assert.equal(body.properties.language, 'ar');
  assert.equal(body.properties.platform, 'standalone');
  assert.equal(body.properties.traffic_source, 'instagram');
  assert.doesNotMatch(JSON.stringify(body), /patient_name|private/);
});
