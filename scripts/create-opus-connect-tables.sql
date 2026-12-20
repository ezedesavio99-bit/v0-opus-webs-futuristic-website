-- Opus Connect: landing configuration, leads and anonymous journey events.
-- Only adds tables; nothing existing is altered or removed. Safe to run more than once.
-- Optional: the app creates them on the first write that needs them.

-- One row per section: questions, packs, rules, features, content.
-- While a section has no row, the landing uses the defaults in lib/opus-connect/defaults.ts.
CREATE TABLE IF NOT EXISTS connect_config (
  section TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- summary / recommended / selected are snapshots of what the visitor saw.
CREATE TABLE IF NOT EXISTS connect_leads (
  id UUID PRIMARY KEY,
  session_id UUID NOT NULL,
  business_id TEXT NOT NULL,
  business_label TEXT NOT NULL,
  tables_count INTEGER,
  answers JSONB NOT NULL,
  summary JSONB NOT NULL,
  needs JSONB NOT NULL,
  recommended JSONB NOT NULL,
  selected JSONB,
  whatsapp_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'nuevo'
    CHECK (status IN ('nuevo', 'contactado', 'negociacion', 'vendido', 'no_interesado')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_connect_leads_created_at ON connect_leads (created_at DESC);

-- session_id is a random identifier per browser session: no personal data.
CREATE TABLE IF NOT EXISTS connect_events (
  session_id UUID NOT NULL,
  type TEXT NOT NULL,
  detail TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (session_id, type, detail)
);
CREATE INDEX IF NOT EXISTS idx_connect_events_created_at ON connect_events (created_at);
