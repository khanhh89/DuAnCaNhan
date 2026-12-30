CREATE TABLE IF NOT EXISTS customer_accounts (
    id uuid PRIMARY KEY,
    created_at timestamptz NOT NULL,
    updated_at timestamptz NOT NULL,
    customer_id uuid NOT NULL REFERENCES customers(id),
    full_name varchar(160) NOT NULL,
    phone varchar(10) NOT NULL UNIQUE,
    email varchar(254) UNIQUE,
    password_hash varchar(255) NOT NULL,
    active boolean NOT NULL DEFAULT true
);
