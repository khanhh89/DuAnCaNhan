ALTER TABLE users ALTER COLUMN password_hash DROP NOT NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url text;

CREATE TABLE IF NOT EXISTS user_oauth_accounts (
    id uuid PRIMARY KEY,
    created_at timestamptz NOT NULL,
    updated_at timestamptz NOT NULL,
    user_id uuid NOT NULL REFERENCES users(id),
    provider varchar(20) NOT NULL CHECK (provider IN ('LOCAL', 'GOOGLE', 'FACEBOOK', 'APPLE')),
    provider_user_id varchar(255) NOT NULL,
    UNIQUE (provider, provider_user_id)
);
CREATE INDEX IF NOT EXISTS ix_user_oauth_user ON user_oauth_accounts(user_id);
