ALTER TABLE repair_tickets ADD COLUMN sla_paused_at timestamptz;
ALTER TABLE users ADD COLUMN tokens_revoked_at timestamptz;
ALTER TABLE users ADD COLUMN login_failure_window_start timestamptz;
