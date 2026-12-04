/* Subscription API client. The server must authenticate every request and
   determine entitlements from verified provider events, never from the browser. */
export class SubscriptionError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'SubscriptionError';
    this.status = status;
  }
}

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(path, { credentials: 'same-origin', ...options });
  } catch {
    throw new SubscriptionError('The subscription service is unavailable. Please try again.');
  }
  if (!response.ok) {
    throw new SubscriptionError('The subscription request could not be completed.', response.status);
  }
  try {
    return await response.json();
  } catch {
    throw new SubscriptionError('The subscription service returned an invalid response.', response.status);
  }
}

export async function getSubscription() {
  const data = await request('/api/subscription', { cache: 'no-store' });
  if (!data || typeof data.active !== 'boolean' || !Array.isArray(data.entitlements) ||
      !data.entitlements.every(value => typeof value === 'string')) {
    throw new SubscriptionError('The subscription service returned an invalid response.');
  }
  // An inactive subscription must never grant entitlements, even if the response is inconsistent.
  return { ...data, active: data.active, entitlements: data.active ? [...data.entitlements] : [] };
}

export async function authRequest(email) {
  return request('/api/auth/request-code', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email }) });
}
export async function authVerify(email, code) {
  return request('/api/auth/verify-code', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, code }) });
}
export async function authSession() { return request('/api/auth/session', { cache: 'no-store' }); }
export async function authLogout() { return request('/api/auth/logout', { method: 'POST' }); }

export async function hasEntitlement(name) {
  if (typeof name !== 'string' || !name) return false;
  const subscription = await getSubscription();
  return subscription.active && subscription.entitlements.includes(name);
}

// The server responds with a same-origin redirect endpoint. That endpoint validates
// the authenticated session and redirects to the payment provider's hosted page.
export async function startSubscriptionFlow(flow) {
  if (flow !== 'checkout' && flow !== 'billing') throw new TypeError('Unknown subscription flow');
  const data = await request(`/api/subscription/${flow}`, { method: 'POST' });
  if (!data || typeof data.redirectPath !== 'string' ||
      !data.redirectPath.startsWith('/api/subscription/redirect/') ||
      !/^\/api\/subscription\/redirect\/[A-Za-z0-9_-]+$/.test(data.redirectPath)) {
    throw new SubscriptionError('The subscription service returned an invalid redirect.');
  }
  return data.redirectPath;
}
