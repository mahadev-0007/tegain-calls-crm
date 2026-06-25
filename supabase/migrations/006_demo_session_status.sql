-- Demo session attendance tracking on leads

ALTER TABLE leads
  ADD COLUMN IF NOT EXISTS demo_session_status TEXT NOT NULL DEFAULT 'not_attended',
  ADD COLUMN IF NOT EXISTS demo_session_status_at TIMESTAMPTZ;

UPDATE leads
SET demo_session_status = 'not_attended'
WHERE demo_session_status IS NULL OR demo_session_status = '';

CREATE INDEX IF NOT EXISTS idx_leads_demo_session_status ON leads(demo_session_status);