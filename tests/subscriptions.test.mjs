import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../dist/subscriptions.js', import.meta.url), 'utf8');
const client = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);
const originalFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = originalFetch; });
const response = data => ({ ok: true, json: async () => data });

test('reads entitlements from the authenticated service without caching', async () => {
  globalThis.fetch = async (path, options) => {
    assert.equal(path, '/api/subscription');
    assert.equal(options.credentials, 'same-origin');
    assert.equal(options.cache, 'no-store');
    return response({ active: true, entitlements: ['example'] });
  };
  assert.equal(await client.hasEntitlement('example'), true);
  assert.equal(await client.hasEntitlement('other'), false);
});

test('inactive and malformed responses cannot grant access', async () => {
  globalThis.fetch = async () => response({ active: false, entitlements: ['example'] });
  assert.equal(await client.hasEntitlement('example'), false);
  globalThis.fetch = async () => response({ active: 'true', entitlements: ['example'] });
  await assert.rejects(client.getSubscription(), client.SubscriptionError);
});

test('accepts only an opaque same-origin redirect path', async () => {
  globalThis.fetch = async () => response({ redirectPath: '/api/subscription/redirect/abc_123' });
  assert.equal(await client.startSubscriptionFlow('checkout'), '/api/subscription/redirect/abc_123');
  for (const redirectPath of ['https://evil.example', '//evil.example', '/api/subscription/redirect/../other', '/api/subscription/redirect/a?next=evil']) {
    globalThis.fetch = async () => response({ redirectPath });
    await assert.rejects(client.startSubscriptionFlow('billing'), client.SubscriptionError);
  }
  await assert.rejects(client.startSubscriptionFlow('unknown'), TypeError);
});

test('reports service failures without granting access', async () => {
  globalThis.fetch = async () => ({ ok: false, status: 401 });
  await assert.rejects(client.getSubscription(), error => error instanceof client.SubscriptionError && error.status === 401);
  globalThis.fetch = async () => { throw new Error('network'); };
  await assert.rejects(client.getSubscription(), client.SubscriptionError);
});
