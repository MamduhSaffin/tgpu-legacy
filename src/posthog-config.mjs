export function posthogBrowserConfig(env) {
  const { POSTHOG_HOST: host, POSTHOG_PROJECT_TOKEN: token } = env;
  if (host !== 'https://us.i.posthog.com' || !/^phc_[A-Za-z0-9]+$/.test(token ?? '')) {
    return {};
  }
  return { token, host };
}

export function posthogConfigScript(env) {
  return 'window.__POSTHOG_CONFIG__ = ' + JSON.stringify(posthogBrowserConfig(env)) + ';\n';
}
