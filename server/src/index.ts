import { Hono, type MiddlewareHandler } from 'hono'
import { cors } from 'hono/cors'
import { addSeconds, nowIso, randomToken, safeEqual, sha256 } from './crypto'
import type { AppBindings, Env } from './env'
import { HttpError, renderError } from './errors'
import { authorizationUrl, exchangeCode, type GoogleIdentity } from './google'

const STATE_SECONDS = 10 * 60
const LOGIN_CODE_SECONDS = 2 * 60
const SESSION_SECONDS = 90 * 24 * 60 * 60
const MAX_COPY = 1_900_000 // bytes; D1 holds 2 MB in a row

const app = new Hono<AppBindings>()
app.onError(renderError)
app.notFound(() => { throw new HttpError(404, 'not_found', 'Not found.') })
// The site is on another origin. Tokens travel in the Authorization header, never cookies, so credentials stay off.
app.use('/v1/*', (c, next) => cors({ origin: allowedOrigins(c.env), allowHeaders: ['authorization', 'content-type'], allowMethods: ['GET', 'POST', 'PUT'], maxAge: 86400 })(c, next))
app.use('/v1/*', async (c, next) => {
  await next()
  c.header('cache-control', 'no-store')
  c.header('x-content-type-options', 'nosniff')
})

// Signing in: the site keeps a verifier and sends its hash (PKCE), the person goes to Google and back, and the site
// redeems a one-time code with the verifier.
app.get('/v1/auth/google/start', async (c) => {
  const challenge = c.req.query('challenge') ?? '', returnTo = c.req.query('return_to') ?? ''
  if (!/^[A-Za-z0-9_-]{43}$/.test(challenge)) throw new HttpError(400, 'invalid_request', 'Missing or invalid challenge.')
  if (!isAllowedReturn(c.env, returnTo)) throw new HttpError(400, 'invalid_request', 'That return address is not allowed.')
  if (!c.env.GOOGLE_CLIENT_ID) return c.redirect(withQuery(returnTo, 'error', 'google_not_configured'))
  const state = randomToken(), nonce = randomToken(), codeVerifier = randomToken(48), now = nowIso()
  await c.env.DB.batch([
    c.env.DB.prepare('DELETE FROM oauth_states WHERE expires_at < ?').bind(now),
    c.env.DB.prepare('DELETE FROM login_codes WHERE expires_at < ?').bind(now),
    c.env.DB.prepare('DELETE FROM sessions WHERE expires_at < ?').bind(now),
    c.env.DB.prepare('INSERT INTO oauth_states (state, nonce, code_verifier, app_challenge, return_to, expires_at) VALUES (?, ?, ?, ?, ?, ?)').bind(state, nonce, codeVerifier, challenge, returnTo, addSeconds(STATE_SECONDS)),
  ])
  return c.redirect(authorizationUrl(c.env, { state, nonce, codeChallenge: await sha256(codeVerifier) }))
})

app.get('/v1/auth/google/callback', async (c) => {
  const code = c.req.query('code')
  const row = await c.env.DB.prepare('DELETE FROM oauth_states WHERE state = ? RETURNING nonce, code_verifier, app_challenge, return_to, expires_at')
    .bind(c.req.query('state') ?? '')
    .first<{ nonce: string; code_verifier: string; app_challenge: string; return_to: string; expires_at: string }>()
  if (!row || row.expires_at < nowIso()) throw new HttpError(400, 'invalid_state', 'This sign-in link expired. Go back to Pixel Bible and try again.')
  if (!code) return c.redirect(withQuery(row.return_to, 'error', c.req.query('error') ?? 'access_denied'))
  let identity: GoogleIdentity
  try {
    identity = await exchangeCode(c.env, code, row.code_verifier, row.nonce)
  } catch (error) {
    if (error instanceof HttpError && error.status === 401) return c.redirect(withQuery(row.return_to, 'error', error.code))
    throw error
  }
  const loginCode = randomToken()
  await c.env.DB.prepare('INSERT INTO login_codes (code_hash, user_id, app_challenge, expires_at) VALUES (?, ?, ?, ?)')
    .bind(await sha256(loginCode), await findOrCreateUser(c.env, identity), row.app_challenge, addSeconds(LOGIN_CODE_SECONDS))
    .run()
  return c.redirect(withQuery(row.return_to, 'code', loginCode))
})

app.post('/v1/auth/exchange', async (c) => {
  const { code, verifier } = await body(c.req.raw)
  if (typeof code !== 'string' || typeof verifier !== 'string') throw new HttpError(400, 'invalid_request', 'The request is invalid.')
  const row = await c.env.DB.prepare('DELETE FROM login_codes WHERE code_hash = ? RETURNING user_id, app_challenge, expires_at')
    .bind(await sha256(code))
    .first<{ user_id: string; app_challenge: string; expires_at: string }>()
  if (!row || row.expires_at < nowIso() || !safeEqual(await sha256(verifier), row.app_challenge)) throw new HttpError(401, 'invalid_code', 'This sign-in expired. Try again.')
  const token = randomToken()
  await c.env.DB.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)').bind(await sha256(token), row.user_id, addSeconds(SESSION_SECONDS)).run()
  const user = await c.env.DB.prepare('SELECT email FROM users WHERE id = ?').bind(row.user_id).first<{ email: string | null }>()
  return c.json({ token, uid: row.user_id, email: user?.email ?? '' })
})

// Everything below needs a session. Who is asking comes from it alone. Each use keeps it going.
const requireSession: MiddlewareHandler<AppBindings> = async (c, next) => {
  const token = /^Bearer (.+)$/.exec(c.req.header('authorization') ?? '')?.[1]
  const row = token && (await c.env.DB.prepare('UPDATE sessions SET expires_at = ? WHERE token_hash = ? AND expires_at > ? RETURNING user_id').bind(addSeconds(SESSION_SECONDS), await sha256(token), nowIso()).first<{ user_id: string }>())
  if (!row) throw new HttpError(401, 'unauthorized', 'Sign in to continue.')
  c.set('userId', row.user_id)
  await next()
}

app.post('/v1/auth/logout', requireSession, async (c) => {
  await c.env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256(c.req.header('authorization')!.slice(7))).run()
  return c.body(null, 204)
})

app.get('/v1/copy', requireSession, async (c) => {
  const row = await c.env.DB.prepare('SELECT copy, revision FROM copies WHERE user_id = ?').bind(c.var.userId).first<{ copy: string; revision: number }>()
  return c.json(row ? { copy: JSON.parse(row.copy), revision: row.revision } : { copy: null, revision: 0 })
})

// revision: the one the new copy was made from. If another device has saved since, nothing is written: 409, merge again.
app.put('/v1/copy', requireSession, async (c) => {
  const { copy, revision } = await body(c.req.raw)
  if (!copy || typeof copy !== 'object' || !Number.isInteger(revision)) throw new HttpError(400, 'invalid_request', 'The request is invalid.')
  const text = JSON.stringify(copy)
  if (new TextEncoder().encode(text).length > MAX_COPY) throw new HttpError(413, 'too_large', 'There is too much to save.')
  const { userId } = c.var
  const saved = revision === 0
    ? await c.env.DB.prepare('INSERT INTO copies (user_id, copy, revision) VALUES (?, ?, 1) ON CONFLICT DO NOTHING RETURNING revision').bind(userId, text).first<{ revision: number }>()
    : await c.env.DB.prepare('UPDATE copies SET copy = ?, revision = revision + 1 WHERE user_id = ? AND revision = ? RETURNING revision').bind(text, userId, revision).first<{ revision: number }>()
  if (!saved) throw new HttpError(409, 'stale', 'Another device saved first.')
  return c.json({ revision: saved.revision })
})

async function findOrCreateUser(env: Env, { subject, email }: GoogleIdentity): Promise<string> {
  const row = await env.DB.prepare('INSERT INTO users (id, google_subject, email, created_at) VALUES (?, ?, ?, ?) ON CONFLICT (google_subject) DO UPDATE SET email = excluded.email RETURNING id')
    .bind(crypto.randomUUID(), subject, email ?? null, nowIso())
    .first<{ id: string }>()
  return row!.id
}

const allowedOrigins = (env: Env) => env.WEB_ORIGINS.split(',').map((o) => o.trim()).filter(Boolean)
const isAllowedReturn = (env: Env, url: string) => URL.canParse(url) && allowedOrigins(env).includes(new URL(url).origin)

async function body(request: Request): Promise<Record<string, unknown>> {
  const value = await request.json().catch(() => null)
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : {}
}

function withQuery(url: string, key: string, value: string): string {
  const target = new URL(url)
  target.searchParams.set(key, value)
  return target.toString()
}

export default app
