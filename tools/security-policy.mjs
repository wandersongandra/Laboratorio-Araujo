// Política compartilhada entre as verificações locais e de produção.
export const HSTS_MAX_AGE = 15552000;

export function isProtectedStatus(path, status) {
  return status === 404 || (status === 403 && ['/.env', '/.git/config'].includes(path));
}

export function validateSecurityHeaders(headers) {
  const errors = [];
  if (headers['strict-transport-security'] !== `max-age=${HSTS_MAX_AGE}`) {
    errors.push('HSTS divergente da política');
  }
  const csp = headers['content-security-policy'] || '';
  const directives = new Map(csp.split(';').map(part => {
    const [name, ...values] = part.trim().split(/\s+/);
    return [name, values.join(' ')];
  }));
  for (const [name, value] of [
    ['default-src', "'self'"], ['object-src', "'none'"],
    ['base-uri', "'self'"], ['frame-ancestors', "'none'"], ['form-action', "'none'"]
  ]) {
    if (directives.get(name) !== value) errors.push(`CSP: ${name} divergente`);
  }
  if (!directives.get('script-src')?.split(' ').includes("'self'") ||
      /unsafe-inline|unsafe-eval|\*/.test(csp)) errors.push('CSP permite scripts inseguros');
  if (directives.get('script-src') !== "'self' https://www.googletagmanager.com/gtag/js"
      || directives.get('connect-src') !== "'self' https://www.google-analytics.com https://region1.google-analytics.com"
      || directives.get('require-trusted-types-for') !== "'script'"
      || directives.get('trusted-types') !== 'lda-analytics') errors.push('CSP: origens de medição ou Trusted Types divergentes');
  if (headers['x-content-type-options'] !== 'nosniff') errors.push('nosniff ausente');
  if (headers['x-frame-options'] !== 'DENY') errors.push('X-Frame-Options divergente');
  return errors;
}
