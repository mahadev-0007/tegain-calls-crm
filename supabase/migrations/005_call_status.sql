-- Call outcome tracking on leads

ALTER TABLE leads
  ADD COLUMN IF NOT EXISTS call_status TEXT,
  ADD COLUMN IF NOT EXISTS call_status_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_leads_call_status ON leads(call_status)
  WHERE call_status IS NOT NULL;