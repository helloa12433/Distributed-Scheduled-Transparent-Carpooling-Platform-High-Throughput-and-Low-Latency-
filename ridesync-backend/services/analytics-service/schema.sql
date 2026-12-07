CREATE TABLE IF NOT EXISTS analytics_events (
    event_id VARCHAR(100) PRIMARY KEY,
    event_type VARCHAR(100) NOT NULL,
    entity_id VARCHAR(100),
    payload JSONB NOT NULL DEFAULT '{}',
    occurred_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    received_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_analytics_event_type
ON analytics_events(event_type);

CREATE INDEX IF NOT EXISTS idx_analytics_occurred_at
ON analytics_events(occurred_at);

CREATE INDEX IF NOT EXISTS idx_analytics_entity_id
ON analytics_events(entity_id);