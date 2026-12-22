import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { isProtectedStatus, validateSecurityHeaders } from './security-policy.mjs';

const source = await readFile(new URL('../src/site/files/_headers', import.meta.url), 'utf8');
const rule = source.match(/^\/\*\r?\n((?:[ \t]+[^\r\n]+\r?\n)+)/m);
assert.ok(rule, 'Regra global de cabeçalhos ausente');
const headers = Object.fromEntries(rule[1].trim().split(/\r?\n/).map(line => {
  const colon = line.indexOf(':');
  return [line.slice(0, colon).trim().toLowerCase(), line.slice(colon + 1).trim()];
}));

test('Cabeçalhos globais seguem a política de segurança', () => {
  assert.deepEqual(validateSecurityHeaders(headers), []);
});
test('Política rejeita HSTS divergente e CSP enfraquecida', () => {
  assert.ok(validateSecurityHeaders({ ...headers, 'strict-transport-security': 'max-age=0' }).length);
  assert.ok(validateSecurityHeaders({
    ...headers, 'content-security-policy': headers['content-security-policy'] + "; script-src 'unsafe-inline'"
  }).length);
});
test('Arquivos sensíveis podem responder 403 ou 404, nunca 200', () => {
  assert.equal(isProtectedStatus('/.env', 403), true);
  assert.equal(isProtectedStatus('/.git/config', 404), true);
  assert.equal(isProtectedStatus('/.env', 200), false);
  assert.equal(isProtectedStatus('/package.json', 403), false);
});
