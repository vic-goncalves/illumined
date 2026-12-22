// Signing in with Google, and keeping this browser's copy and the account's the same. Without an account everything
// still works, in this browser alone. The other half is server/.
(function (root) {
  'use strict';
  const { Notes, Progress, Plans, Sync, API } = root;
  const SESSION = 'illumined.session'; // { token, uid, email }
  const KEY = 'illumined.account'; // { uid, base }: whose copy this is, and as it was when last the same as the account's
  const SPARE = 'illumined.spare';
  const VERIFIER = 'illumined.verifier';
  let app = null, user = null, timer = 0, running = null;
  let saved = false, applying = false;

  const stored = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
  const read = () => structuredClone({ notes: Notes.all(), reading: Object.fromEntries(Progress.all().map((e) => [e.id, e])), plan: Plans.current(), place: app.place() });
  function write(copy) {
    applying = true;
    Notes.replace(copy.notes);
    Progress.replace(Object.values(copy.reading));
    Plans.replace(copy.plan);
    app.setPlace(copy.place);
    applying = false;
    app.refresh();
  }
  function setUser(next) {
    user = next;
    if (user) localStorage.setItem(SESSION, JSON.stringify(user)); else localStorage.removeItem(SESSION);
  }

  async function ask(method, path, body) {
    const r = await fetch(`${API}/v1${path}`, { method, headers: { ...(body && { 'content-type': 'application/json' }), ...(user && { authorization: `Bearer ${user.token}` }) }, body: body && JSON.stringify(body) });
    const data = r.status === 204 ? null : await r.json();
    if (r.ok) return data;
    if (r.status === 401 && user) setUser(null); // the session ended. What is here stays, and meets the account again on signing in
    throw Object.assign(new Error(data.error.message), { status: r.status });
  }

  // Saves to the account what this device has done since last time, on top of what others have. Returns the result.
  async function agree(base, mine) {
    for (;;) {
      const { copy, revision } = await ask('GET', '/copy'), merged = Sync.merge(base, mine, copy || Sync.EMPTY);
      if (copy && Sync.same(merged, copy)) return merged;
      try { await ask('PUT', '/copy', { copy: merged, revision }); return merged; } catch (e) {
        if (e.status !== 409) throw e; // another device saved in between: merge with that
      }
    }
  }
  async function exchange() {
    const { uid } = user;
    let last = stored(KEY);
    if (last && last.uid !== uid) { // someone else's copy: put it aside rather than mix two people's notes
      localStorage.setItem(SPARE, JSON.stringify({ uid: last.uid, copy: read() }));
      write(Sync.EMPTY);
      last = null;
    }
    const before = read(), agreed = await agree(last && last.base, before);
    if (!user || user.uid !== uid) return;
    // what the reader did while that was going on is kept
    const now = read(), next = Sync.merge(before, now, agreed);
    if (!Sync.same(next, now)) write(next);
    localStorage.setItem(KEY, JSON.stringify({ uid, base: agreed }));
    saved = Sync.same(next, agreed);
    if (!saved) later();
  }
  // Returns whether the account now has everything.
  async function sync() {
    if (running) await running;
    if (!user) return false;
    clearTimeout(timer);
    running = exchange().catch((e) => { saved = false; console.warn('Not saved to the account:', e); });
    await running;
    running = null;
    app.redraw();
    return saved;
  }
  function later() {
    saved = false;
    clearTimeout(timer);
    timer = setTimeout(sync, 3000);
  }

  const base64url = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
  // Google has sent the browser back with a code, which only the browser that left can use.
  async function comeBack() {
    const params = new URLSearchParams(location.search), code = params.get('code'), error = params.get('error');
    if (!code && !error) return;
    history.replaceState(null, '', location.pathname + location.hash);
    const verifier = sessionStorage.getItem(VERIFIER);
    sessionStorage.removeItem(VERIFIER);
    if (error === 'access_denied') return; // changed their mind
    try {
      if (error || !verifier) throw new Error(error || 'no verifier');
      setUser(await ask('POST', '/auth/exchange', { code, verifier }));
    } catch (e) { console.warn(e); app.toast('Could not sign in. Try again'); }
  }

  root.Account = {
    // a page opened as a file has no address for Google to come back to
    ready: () => !!API && location.protocol.startsWith('http'),
    email: () => user && user.email,
    saved: () => saved,
    // reader: { place, setPlace, refresh, redraw, toast }
    async start(reader) {
      app = reader;
      if (!root.Account.ready()) return;
      user = stored(SESSION);
      app.redraw();
      addEventListener('kept', () => { if (user && !applying) later(); });
      addEventListener('online', sync);
      document.addEventListener('visibilitychange', sync); // leaving: save now; coming back: see what other devices did
      await comeBack();
      app.redraw();
      sync();
    },
    async signIn() {
      const verifier = base64url(crypto.getRandomValues(new Uint8Array(48)));
      sessionStorage.setItem(VERIFIER, verifier);
      const challenge = base64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
      location.assign(`${API}/v1/auth/google/start?${new URLSearchParams({ challenge, return_to: location.origin + location.pathname })}`);
    },
    // Leaves nothing on this device, so not until the account has it all. Returns whether it did.
    async signOut() {
      if (!await sync()) return false;
      await ask('POST', '/auth/logout').catch(console.warn);
      setUser(null);
      localStorage.removeItem(KEY);
      write(Sync.EMPTY);
      return true;
    },
  };
})(window);
