-- V4: Complete SRS F01-F20 features
ALTER TABLE repair_tickets
    ADD COLUMN IF NOT EXISTS estimated_cost numeric(14,2) NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS final_cost numeric(14,2) NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS last_activity_at timestamptz NOT NULL DEFAULT now(),
    ADD COLUMN IF NOT EXISTS is_warranty_repair boolean NOT NULL DEFAULT false,
    ADD COLUMN IF NOT EXISTS before_after_verified boolean NOT NULL DEFAULT false;

CREATE TABLE IF NOT EXISTS ticket_notes (
    id uuid PRIMARY KEY,
    created_at timestamptz NOT NULL,
    updated_at timestamptz NOT NULL,
    ticket_id uuid NOT NULL REFERENCES repair_tickets(id),
    author_id uuid REFERENCES users(id),
    note_type varchar(24) NOT NULL CHECK (note_type IN ('DIAGNOSIS','PROGRESS','INTERNAL')),
    content text NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_ticket_notes_ticket ON ticket_notes(ticket_id, created_at);

ALTER TABLE parts
    ADD COLUMN IF NOT EXISTS min_stock_quantity integer NOT NULL DEFAULT 5;

ALTER TABLE sla_policies
    ADD COLUMN IF NOT EXISTS warning_threshold_percent integer NOT NULL DEFAULT 80;

CREATE TABLE IF NOT EXISTS backlog_alerts (
    id uuid PRIMARY KEY,
    created_at timestamptz NOT NULL,
    updated_at timestamptz NOT NULL,
    ticket_id uuid NOT NULL REFERENCES repair_tickets(id),
    alert_type varchar(40) NOT NULL,
    priority_level varchar(20) NOT NULL,
    stagnant_hours integer NOT NULL DEFAULT 0,
    status varchar(24) NOT NULL DEFAULT 'OPEN',
    notified_at timestamptz NOT NULL,
    resolved_at timestamptz
);
CREATE INDEX IF NOT EXISTS ix_backlog_alerts_ticket_status ON backlog_alerts(ticket_id, status);

ALTER TABLE audit_logs
    ADD COLUMN IF NOT EXISTS actor_role varchar(32);
