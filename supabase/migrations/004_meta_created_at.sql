ALTER TABLE leads ADD COLUMN IF NOT EXISTS meta_created_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_leads_meta_created_at ON leads(meta_created_at DESC);