-- Flexible storage for Meta form questions and varying import columns
ALTER TABLE leads ADD COLUMN IF NOT EXISTS custom_fields JSONB NOT NULL DEFAULT '{}';
ALTER TABLE leads ADD COLUMN IF NOT EXISTS form_name TEXT;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS meta_lead_id TEXT;

CREATE INDEX IF NOT EXISTS idx_leads_custom_fields ON leads USING gin (custom_fields);
CREATE UNIQUE INDEX IF NOT EXISTS idx_leads_meta_lead_id ON leads(meta_lead_id) WHERE meta_lead_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_leads_form_name ON leads(form_name) WHERE form_name IS NOT NULL;