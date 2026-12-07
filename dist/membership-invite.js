const inviteDigests = new Set([
  '66d3bd36ca993f8d23ceff0437a5cf79377fe77b9b9e32ebf5026c92ea33e22c',
  '6381ffc9a32c8bfe10ef3209d9dcbbfafab3a3527bd5466104d46b05376872f7',
]);
const storageKey = 'chess-daily-membership-invite';

async function validInvite(token) {
  if (!/^[A-Za-z0-9_-]{32}$/.test(token || '') || !globalThis.crypto?.subtle) return false;
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
  const digest = Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
  return inviteDigests.has(digest);
}

export async function loadMembershipInvite() {
  const provided = new URLSearchParams(location.hash.slice(1)).get('membership-invite');
  if (provided !== null) history.replaceState(history.state, '', location.pathname + location.search);
  try {
    if (await validInvite(provided)) {
      try { localStorage.setItem(storageKey, provided); } catch {}
      return { active: true, openedInvite: true };
    }
    return { active: await validInvite(localStorage.getItem(storageKey)), openedInvite: false };
  } catch {
    return { active: false, openedInvite: false };
  }
}
