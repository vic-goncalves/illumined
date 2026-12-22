-- People are known by Google's id for them, never by email, which can change hands.
CREATE TABLE users (
    id TEXT PRIMARY KEY NOT NULL,
    google_subject TEXT NOT NULL UNIQUE,
    email TEXT,
    created_at TEXT NOT NULL
);

-- One row per signed-in browser. Only the token's hash is kept.
CREATE TABLE sessions (
    token_hash TEXT PRIMARY KEY NOT NULL,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TEXT NOT NULL
);

-- Between leaving for Google and coming back.
CREATE TABLE oauth_states (
    state TEXT PRIMARY KEY NOT NULL,
    nonce TEXT NOT NULL,
    code_verifier TEXT NOT NULL,
    app_challenge TEXT NOT NULL,
    return_to TEXT NOT NULL,
    expires_at TEXT NOT NULL
);

-- One-time codes handed back to the site, useless without the verifier its browser kept.
CREATE TABLE login_codes (
    code_hash TEXT PRIMARY KEY NOT NULL,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    app_challenge TEXT NOT NULL,
    expires_at TEXT NOT NULL
);

-- What each person has kept, as js/sync.js describes it. The server does not look inside.
CREATE TABLE copies (
    user_id TEXT PRIMARY KEY NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    copy TEXT NOT NULL,
    revision INTEGER NOT NULL
);
