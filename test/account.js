// Merging, then signing in and syncing, with two browsers sharing a stand-in for server/ (which has its own tests).   node test/account.js
const assert = require('assert'), fs = require('fs'), path = require('path'), { createHash } = require('crypto');
require('../js/sync.js');
const { merge, EMPTY, same } = globalThis.Sync;

const note = (text, updated) => ({ color: '', note: text, updated }), copy = (patch) => ({ ...EMPTY, ...patch });
const plan = (id, ...done) => ({ name: id, perDay: 1, items: [0, 1].map((i) => ({ id: id + i, ...(done[i] && { doneAt: done[i] }) })) });
const start = copy({ notes: { a: note('a', 1), b: note('b', 1) }, reading: { x: { id: 'x' } } });
// removed on one side stays removed, and both sides' additions are kept
const both = merge(start, copy({ notes: { a: note('a', 1), c: note('c', 2) }, reading: {} }), copy({ notes: { ...start.notes, d: note('d', 2) }, reading: { x: { id: 'x' }, y: { id: 'y' } } }));
assert.deepStrictEqual(Object.keys(both.notes).sort(), ['a', 'c', 'd']);
assert.deepStrictEqual(Object.keys(both.reading), ['y']);
// changed on both: the later one; changed here, removed there: kept
assert.strictEqual(merge(start, copy({ notes: { a: note('mine', 5) } }), copy({ notes: { a: note('theirs', 6) } })).notes.a.note, 'theirs');
assert.strictEqual(merge(start, copy({ notes: { a: note('mine', 5) } }), EMPTY).notes.a.note, 'mine');
// a first meeting keeps everything; one plan ticked on two devices keeps both ticks
assert.deepStrictEqual(Object.keys(merge(null, start, copy({ notes: { z: note('z', 1) } })).notes).sort(), ['a', 'b', 'z']);
assert.deepStrictEqual(merge(copy({ plan: plan('p') }), copy({ plan: plan('p', 7) }), copy({ plan: plan('p', 0, 8) })).plan.items.map((i) => i.doneAt), [7, 8]);
assert.strictEqual(merge(copy({ plan: plan('p') }), EMPTY, copy({ plan: plan('p') })).plan, null, 'a stopped plan comes back');
assert(same({ a: 1, b: 2 }, { b: 2, a: 1 }));

const { chromium } = require(process.env.PLAYWRIGHT || 'playwright-core');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const ROOT = path.join(__dirname, '..'), SITE = 'https://pixel.test/', TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const API = 'https://api.test';

(async () => {
  const browser = await chromium.launch({ executablePath: CHROME }), docs = {}, errors = [];
  let person = { uid: 'ana', email: 'ana@example.com' }, down = false;
  let race = null; // called once, between a device reading the copy and saving it
  const sessions = new Set();
  // Returns [status, body]: an object, or a page. Google's part is a page that comes straight back.
  function serve(method, url, body, token) {
    if (url.pathname === '/v1/auth/google/start') return [200, `<script>location.replace('${url.searchParams.get('return_to')}?code=${url.searchParams.get('challenge')}')</script>`];
    if (url.pathname === '/v1/auth/exchange') {
      if (createHash('sha256').update(body.verifier).digest('base64url') !== body.code) return [401, { error: { message: 'bad code' } }];
      sessions.add(person.uid);
      return [200, { token: person.uid, ...person }];
    }
    if (!sessions.has(token)) return [401, { error: { message: 'signed out' } }];
    if (url.pathname === '/v1/auth/logout') return [204];
    const doc = docs[token] || { copy: null, revision: 0 };
    if (method === 'GET') return [200, doc];
    if (race) { race(); race = null; }
    if (body.revision !== (docs[token] || doc).revision) return [409, { error: { message: 'stale' } }];
    docs[token] = { copy: body.copy, revision: body.revision + 1 };
    return [200, { revision: body.revision + 1 }];
  }
  async function device() {
    const context = await browser.newContext();
    await context.route('**/*', (route) => {
      const request = route.request(), url = request.url();
      if (url.startsWith(API)) {
        if (down) return route.abort();
        const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*, authorization', 'access-control-allow-methods': '*' };
        if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
        const [status, body] = serve(request.method(), new URL(url), request.postDataJSON(), (request.headers().authorization || '').slice(7));
        return route.fulfill({ status, headers: cors, contentType: typeof body === 'string' ? 'text/html' : 'application/json', body: typeof body === 'string' ? body : JSON.stringify(body || '') });
      }
      const file = new URL(url).pathname.slice(1) || 'index.html';
      if (file === 'js/config.js') return route.fulfill({ contentType: 'text/javascript', body: `window.API = '${API}';` });
      if (!url.startsWith(SITE) || !fs.existsSync(path.join(ROOT, file))) return route.abort();
      return route.fulfill({ contentType: TYPES[path.extname(file)] || 'text/plain', body: fs.readFileSync(path.join(ROOT, file)) });
    });
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(SITE);
    return page;
  }
  const saved = (page) => page.waitForFunction(() => window.Account && Account.email() && Account.saved()); // the page may be on its way back from signing in
  const account = async (page) => { await page.click('#open-settings'); await page.waitForSelector('#save-copy'); };
  const kept = (page) => page.evaluate(() => [Object.keys(Notes.all()), Progress.all().map((e) => e.code), Plans.current() && Plans.current().name]);
  const again = async (page) => { await page.reload(); await saved(page); };

  // what was there before signing in goes to the account, and on to the next device
  const one = await device();
  await one.waitForSelector('#sign-in');
  await one.evaluate(() => { Notes.set('GEN.1.1', { note: 'First' }); Notes.set('GEN.1.2', { note: 'Second' }); Progress.mark('RUT', 1, 1, 22); Plans.start('Ruth', 1, Bible.findPassage('Ruth')); });
  await one.click('#sign-in');
  await saved(one);
  assert.strictEqual(await one.$('#sign-in'), null, 'Home still invites someone already signed in');
  await account(one);
  assert.strictEqual(await one.textContent('.plan-row:has(#sign-out) small'), 'ana@example.com · ✓ Saved');
  const two = await device();
  await two.click('#sign-in');
  await saved(two);
  assert.deepStrictEqual(await kept(two), [['GEN.1.1', 'GEN.1.2'], ['RUT'], 'Ruth']);
  assert.strictEqual(await two.textContent('.hero h1'), 'Ruth 1', 'Home does not show what arrived');

  // a change saves by itself; a removal reaches the other device and does not come back
  await two.evaluate(() => { Notes.set('GEN.1.1', {}); Progress.mark('JUD', 1, 1, 25); });
  await two.waitForFunction(() => !Account.saved());
  await two.waitForFunction(() => Account.saved());
  await again(one);
  assert.deepStrictEqual(await kept(one), [['GEN.1.2'], ['RUT', 'JUD'], 'Ruth']);

  // two devices save at the same moment: neither loses anything
  race = () => { docs.ana = { copy: { ...docs.ana.copy, notes: { ...docs.ana.copy.notes, 'GEN.2.1': { color: 'gold', note: '', updated: 1 } } }, revision: docs.ana.revision + 1 }; };
  await one.evaluate(() => Notes.set('GEN.2.2', { color: 'rose' }));
  await one.waitForFunction(() => !Account.saved());
  await saved(one);
  assert.deepStrictEqual(Object.keys(docs.ana.copy.notes).sort(), ['GEN.1.2', 'GEN.2.1', 'GEN.2.2']);
  assert.strictEqual((await kept(one))[0].length, 3);
  await one.evaluate(() => { Notes.set('GEN.2.1', {}); Notes.set('GEN.2.2', {}); });
  await one.waitForFunction(() => !Account.saved());
  await saved(one);

  // a session that ends leaves what is here, and signing in again picks up from it
  sessions.clear();
  await one.evaluate(() => Notes.set('GEN.1.2', { note: 'Changed' }));
  await one.waitForFunction(() => !Account.email());
  assert.strictEqual((await kept(one))[0].length, 1);
  await one.click('#sign-in');
  await saved(one);
  assert.strictEqual(docs.ana.copy.notes['GEN.1.2'].note, 'Changed');
  assert.strictEqual(new URL(one.url()).search, '', 'the code stays in the address');
  sessions.add('ana');
  await account(one);

  // offline: signing out would lose the change, so it refuses; once back, it saves and leaves nothing behind
  down = true;
  await one.evaluate(() => Notes.set('GEN.1.3', { note: 'Offline' }));
  await one.click('#sign-out');
  await one.waitForSelector('#toast-text:has-text("Not signed out")');
  assert.strictEqual((await kept(one))[0].length, 2);
  down = false;
  await one.click('#sign-out');
  await one.waitForSelector('#sign-in');
  assert.deepStrictEqual(await kept(one), [[], [], null]);
  await again(two);
  assert.deepStrictEqual((await kept(two))[0].sort(), ['GEN.1.2', 'GEN.1.3']);

  // deleting everything reaches the account and the other device
  person = { uid: 'ana', email: 'ana@example.com' };
  await one.click('#sign-in');
  await saved(one);
  await account(one);
  one.once('dialog', (d) => d.accept());
  await one.click('#delete-all');
  await one.waitForFunction(() => !Account.saved());
  await saved(one);
  assert.deepStrictEqual(docs.ana.copy.notes, {});
  await again(two);
  assert.deepStrictEqual(await kept(two), [[], [], null]);
  await two.evaluate(() => { Notes.set('GEN.1.2', { note: 'New' }); Notes.set('GEN.1.3', { note: 'New' }); });
  await two.waitForFunction(() => !Account.saved());
  await saved(two);
  await one.click('#sign-out');
  await one.waitForSelector('#sign-in');

  // someone else on the same device starts with their own, and the first person's account is untouched
  person = { uid: 'ben', email: 'ben@example.com' };
  await one.click('#sign-in');
  await saved(one);
  assert.deepStrictEqual(await kept(one), [[], [], null]);
  assert.strictEqual(Object.keys(docs.ana.copy.notes).length, 2);
  await one.screenshot({ path: path.join(process.argv[2] || require('os').tmpdir(), 'account.png'), fullPage: true });

  assert.deepStrictEqual(errors, []);
  await browser.close();
  console.log('account checks passed');
})().catch((e) => { console.error(e); process.exit(1); });
