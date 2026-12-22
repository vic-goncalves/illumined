import { env } from 'cloudflare:test'
import { SignJWT, createLocalJWKSet, exportJWK, generateKeyPair } from 'jose'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { sha256 } from '../src/crypto'
import type { Env } from '../src/env'
import { TOKEN_URL, setJwksForTesting } from '../src/google'
import app from '../src/index'

const testEnv = env as unknown as Env
const SITE = 'https://web.test/illumined/', VERIFIER = 'v'.repeat(60)
let key: CryptoKey

const call = (path: string, init: RequestInit = {}, token?: string) =>
  app.fetch(new Request(`https://api.test${path}`, { ...init, redirect: 'manual', headers: { origin: 'https://web.test', ...(token && { authorization: `Bearer ${token}` }) } }), testEnv)
const post = (path: string, value: unknown, token?: string, method = 'POST') => call(path, { method, body: JSON.stringify(value) }, token)
const start = async (returnTo = SITE) => call(`/v1/auth/google/start?challenge=${await sha256(VERIFIER)}&return_to=${encodeURIComponent(returnTo)}`)
const location = (r: Response) => new URL(r.headers.get('location') ?? '')

// A stand-in for Google: signs with a local key the server is told to trust.
beforeAll(async () => {
  const pair = await generateKeyPair('RS256')
  key = pair.privateKey as CryptoKey
  setJwksForTesting(createLocalJWKSet({ keys: [{ ...(await exportJWK(pair.publicKey)), kid: 'k', alg: 'RS256' }] }))
})
afterEach(() => vi.restoreAllMocks())

// Goes to Google and back. Returns where the browser ends up.
async function visitGoogle(claims: Record<string, unknown>, { audience = testEnv.GOOGLE_CLIENT_ID, issuer = 'https://accounts.google.com', expires = '5m' } = {}) {
  const asked = location(await start()).searchParams
  const idToken = await new SignJWT({ nonce: asked.get('nonce'), ...claims }).setProtectedHeader({ alg: 'RS256', kid: 'k' }).setIssuer(issuer).setAudience(audience).setIssuedAt().setExpirationTime(expires).sign(key)
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
    if (String(input) !== TOKEN_URL) throw new Error(`unexpected request: ${String(input)}`)
    return Response.json({ id_token: idToken })
  })
  const callback = `/v1/auth/google/callback?state=${asked.get('state')}&code=abc`
  return { callback, back: location(await call(callback)) }
}
async function signIn(sub: string, email = `${sub}@example.com`) {
  const { back } = await visitGoogle({ sub, email })
  const r = await post('/v1/auth/exchange', { code: back.searchParams.get('code'), verifier: VERIFIER })
  expect(r.status).toBe(200)
  return (await r.json()) as { token: string; uid: string; email: string }
}

describe('signing in', () => {
  it('goes to Google with state, nonce and PKCE, and only for the site', async () => {
    const url = location(await start())
    expect(url.origin).toBe('https://accounts.google.com')
    expect(url.searchParams.get('redirect_uri')).toBe('https://api.test/v1/auth/google/callback')
    expect(url.searchParams.get('code_challenge_method')).toBe('S256')
    expect(url.searchParams.get('state')).toHaveLength(43)
    expect((await start('https://evil.example/')).status).toBe(400)
    expect((await start('https://web.test.evil.example/')).status).toBe(400)
  })

  it('knows a person by Google id, whatever their email becomes', async () => {
    const first = await signIn('same', 'old@example.com'), second = await signIn('same', 'new@example.com')
    expect(second.uid).toBe(first.uid)
    expect(second.email).toBe('new@example.com')
  })

  it.each([
    ['nonce', { nonce: 'other' }, {}],
    ['audience', {}, { audience: 'someone-else' }],
    ['issuer', {}, { issuer: 'https://evil.example' }],
    ['expiry', {}, { expires: '-1m' }],
  ])('refuses an identity with the wrong %s', async (_, claims, options) => {
    const { back } = await visitGoogle({ sub: 'x', ...claims }, options)
    expect(back.searchParams.get('error')).toBe('invalid_identity')
    expect(back.searchParams.get('code')).toBeNull()
  })

  it('takes each state and code once, and a code only with its verifier', async () => {
    const { callback, back } = await visitGoogle({ sub: 'once' })
    expect((await call(callback)).status).toBe(400)
    const code = back.searchParams.get('code')
    expect((await post('/v1/auth/exchange', { code, verifier: 'w'.repeat(60) })).status).toBe(401)
    expect((await post('/v1/auth/exchange', { code, verifier: VERIFIER })).status).toBe(401)
  })
})

describe('the saved copy', () => {
  it('needs a session, which signing out ends', async () => {
    expect((await call('/v1/copy')).status).toBe(401)
    expect((await call('/v1/copy', {}, 'made-up')).status).toBe(401)
    const { token } = await signIn('leaver')
    expect((await call('/v1/copy', {}, token)).status).toBe(200)
    expect((await post('/v1/auth/logout', {}, token)).status).toBe(204)
    expect((await call('/v1/copy', {}, token)).status).toBe(401)
  })

  it('ends a session that has expired', async () => {
    const { token } = await signIn('sleeper')
    await testEnv.DB.prepare('UPDATE sessions SET expires_at = ? WHERE token_hash = ?').bind('2020-01-01T00:00:00.000Z', await sha256(token)).run()
    expect((await call('/v1/copy', {}, token)).status).toBe(401)
  })

  it('is saved only over the copy it was made from, and is each person’s own', async () => {
    const ana = await signIn('ana'), ben = await signIn('ben')
    const put = (revision: number, notes: object, who = ana) => post('/v1/copy', { copy: { notes }, revision }, who.token, 'PUT')
    expect(await (await call('/v1/copy', {}, ana.token)).json()).toEqual({ copy: null, revision: 0 })
    expect(await (await put(0, { a: 1 })).json()).toEqual({ revision: 1 })
    expect((await put(0, { b: 1 })).status).toBe(409)
    expect(await (await put(1, { a: 2 })).json()).toEqual({ revision: 2 })
    expect((await put(1, { c: 1 })).status).toBe(409)
    expect(await (await call('/v1/copy', {}, ana.token)).json()).toEqual({ copy: { notes: { a: 2 } }, revision: 2 })
    expect(await (await call('/v1/copy', {}, ben.token)).json()).toEqual({ copy: null, revision: 0 })
    expect((await put(2, { big: 'x'.repeat(2_000_000) })).status).toBe(413)
  })

  it('answers the site’s origin and no other', async () => {
    expect((await call('/v1/copy')).headers.get('access-control-allow-origin')).toBe('https://web.test')
    const other = await app.fetch(new Request('https://api.test/v1/copy', { headers: { origin: 'https://evil.example' } }), testEnv)
    expect(other.headers.get('access-control-allow-origin')).toBeNull()
  })
})
