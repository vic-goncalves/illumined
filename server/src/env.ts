export interface Env {
  DB: D1Database
  /** Public origin of this Worker; Google sends people back to it. */
  APP_ORIGIN: string
  GOOGLE_CLIENT_ID: string
  GOOGLE_CLIENT_SECRET: string
  /** Comma-separated origins the site is served from. */
  WEB_ORIGINS: string
}

export type AppBindings = { Bindings: Env; Variables: { userId: string } }
