(() => {
  const config = window.__POSTHOG_CONFIG__;
  const missingKey = !config?.token ? 'POSTHOG_PROJECT_TOKEN' : !config?.host ? 'POSTHOG_HOST' : null;

  if (missingKey) {
    if (['localhost', '127.0.0.1'].includes(window.location.hostname)) {
      throw new Error(`${missingKey} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missingKey} is configured`);
    }
    return;
  }

  const posthog = (window.posthog = window.posthog || []);
  if (posthog.__SV) return;

  posthog.__SV = 1;
  posthog._i = [];
  const methods = 'capture captureLog identify reset register register_once unregister getFeatureFlag getFeatureFlagResult isFeatureEnabled reloadFeatureFlags on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep setPersonProperties group resetGroups alias get_distinct_id getGroups get_session_id get_session_replay_url captureException opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing'.split(' ');

  methods.forEach((method) => {
    posthog[method] = (...args) => posthog.push([method, ...args]);
  });

  posthog.init = (token, options) => {
    const script = document.createElement('script');
    script.async = true;
    script.src = `${options.api_host.replace('.i.posthog.com', '-assets.i.posthog.com')}/static/array.js`;
    document.head.appendChild(script);
    posthog._i.push([token, options]);
  };

  posthog.init(config.token, {
    api_host: config.host,
    defaults: '2026-08-30',
    capture_exceptions: {
      capture_unhandled_errors: true,
      capture_unhandled_rejections: true,
      capture_console_errors: false,
    },
    logs: {
      serviceName: 'tgpu-legacy-web',
      environment: ['localhost', '127.0.0.1'].includes(window.location.hostname) ? 'development' : 'production',
    },
  });
})();
