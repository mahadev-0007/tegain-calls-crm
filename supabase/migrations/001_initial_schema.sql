-- Tegain CRM Initial Schema

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enums
CREATE TYPE activity_status AS ENUM ('pending', 'completed', 'cancelled', 'snoozed');
CREATE TYPE activity_priority AS ENUM ('low', 'medium', 'high', 'urgent');
CREATE TYPE activity_type AS ENUM (
  'initial_contact',
  'follow_up_call',
  'follow_up_whatsapp',
  'send_quote',
  'demo_session',
  'check_in',
  'note',
  'stage_change'
);
CREATE TYPE team_role AS ENUM ('admin', 'sales');
CREATE TYPE activity_source AS ENUM ('manual', 'system', 'import');

-- Packages
CREATE TABLE packages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  price INTEGER NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Stages
CREATE TABLE stages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  color TEXT NOT NULL DEFAULT '#6b7280',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_terminal BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Team members (extends auth.users)
CREATE TABLE team_members (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  role team_role NOT NULL DEFAULT 'sales',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Import batches
CREATE TABLE import_batches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  filename TEXT NOT NULL,
  row_count INTEGER NOT NULL DEFAULT 0,
  imported_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Leads
CREATE TABLE leads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  company TEXT,
  city TEXT,
  notes TEXT,
  source TEXT NOT NULL DEFAULT 'meta_ads',
  meta_campaign TEXT,
  meta_ad_set TEXT,
  form_name TEXT,
  meta_lead_id TEXT,
  meta_created_at TIMESTAMPTZ,
  custom_fields JSONB NOT NULL DEFAULT '{}',
  package_id UUID REFERENCES packages(id) ON DELETE SET NULL,
  stage_id UUID NOT NULL REFERENCES stages(id) ON DELETE RESTRICT,
  assigned_to UUID REFERENCES team_members(id) ON DELETE SET NULL,
  last_contacted_at TIMESTAMPTZ,
  import_batch_id UUID REFERENCES import_batches(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_leads_phone ON leads(phone) WHERE phone IS NOT NULL;
CREATE INDEX idx_leads_email ON leads(email) WHERE email IS NOT NULL;
CREATE INDEX idx_leads_stage ON leads(stage_id);
CREATE INDEX idx_leads_assigned ON leads(assigned_to);
CREATE INDEX idx_leads_updated ON leads(updated_at DESC);
CREATE INDEX idx_leads_custom_fields ON leads USING gin (custom_fields);
CREATE UNIQUE INDEX idx_leads_meta_lead_id ON leads(meta_lead_id) WHERE meta_lead_id IS NOT NULL;
CREATE INDEX idx_leads_form_name ON leads(form_name) WHERE form_name IS NOT NULL;
CREATE INDEX idx_leads_meta_created_at ON leads(meta_created_at DESC);

-- Activities
CREATE TABLE activities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lead_id UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  type activity_type NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  status activity_status NOT NULL DEFAULT 'pending',
  priority activity_priority NOT NULL DEFAULT 'medium',
  due_date DATE NOT NULL,
  due_time TIME,
  completed_at TIMESTAMPTZ,
  completed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  source activity_source NOT NULL DEFAULT 'manual',
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_activities_lead ON activities(lead_id);
CREATE INDEX idx_activities_status_due ON activities(status, due_date);
CREATE INDEX idx_activities_pending_due ON activities(due_date) WHERE status = 'pending';

-- Activity automation rules
CREATE TABLE activity_rules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  trigger_event TEXT NOT NULL,
  trigger_stage_slug TEXT,
  days_after INTEGER NOT NULL DEFAULT 0,
  activity_type activity_type NOT NULL,
  title_template TEXT NOT NULL,
  priority activity_priority NOT NULL DEFAULT 'medium',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER leads_updated_at
  BEFORE UPDATE ON leads
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER activities_updated_at
  BEFORE UPDATE ON activities
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Seed packages
INSERT INTO packages (name, price, slug, sort_order) VALUES
  ('Starter Pack', 4999, 'starter', 1),
  ('Growth Pack', 12499, 'growth', 2),
  ('Business Pack', 27999, 'business', 3);

-- Seed stages
INSERT INTO stages (name, slug, color, sort_order, is_terminal) VALUES
  ('New', 'new', '#3b82f6', 1, false),
  ('Contacted', 'contacted', '#8b5cf6', 2, false),
  ('No Response', 'no_response', '#ef4444', 3, false),
  ('Responded — Cold', 'responded_cold', '#f59e0b', 4, false),
  ('Responded — Warm', 'responded_warm', '#10b981', 5, false),
  ('Responded — Hot', 'responded_hot', '#ec4899', 6, false),
  ('Quote Sent', 'quote_sent', '#06b6d4', 7, false),
  ('Demo Scheduled', 'demo_scheduled', '#6366f1', 8, false),
  ('Negotiation', 'negotiation', '#f97316', 9, false),
  ('Won', 'won', '#22c55e', 10, true),
  ('Lost', 'lost', '#6b7280', 11, true);

-- Seed activity rules
INSERT INTO activity_rules (name, trigger_event, trigger_stage_slug, days_after, activity_type, title_template, priority) VALUES
  ('New lead initial contact', 'lead_created', NULL, 0, 'initial_contact', 'Make initial contact with {{lead_name}}', 'medium'),
  ('Quote sent follow-up', 'stage_changed', 'quote_sent', 3, 'check_in', 'Follow up on quote sent to {{lead_name}}', 'high'),
  ('No response retry', 'stage_changed', 'no_response', 7, 'follow_up_call', 'Retry contact with {{lead_name}}', 'medium'),
  ('Demo reminder', 'stage_changed', 'demo_scheduled', 0, 'demo_session', 'Demo session with {{lead_name}}', 'urgent'),
  ('Quote completion follow-up', 'activity_completed', 'send_quote', 5, 'check_in', 'Check response on quote for {{lead_name}}', 'high');

-- RLS Policies
ALTER TABLE packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE stages ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE import_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_rules ENABLE ROW LEVEL SECURITY;

-- Helper: check if user is active team member
CREATE OR REPLACE FUNCTION is_team_member()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM team_members
    WHERE id = auth.uid() AND is_active = true
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM team_members
    WHERE id = auth.uid() AND role = 'admin' AND is_active = true
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Packages: all team members read, admin write
CREATE POLICY packages_select ON packages FOR SELECT TO authenticated USING (is_team_member());
CREATE POLICY packages_insert ON packages FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY packages_update ON packages FOR UPDATE TO authenticated USING (is_admin());
CREATE POLICY packages_delete ON packages FOR DELETE TO authenticated USING (is_admin());

-- Stages: all team members read, admin write
CREATE POLICY stages_select ON stages FOR SELECT TO authenticated USING (is_team_member());
CREATE POLICY stages_insert ON stages FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY stages_update ON stages FOR UPDATE TO authenticated USING (is_admin());

-- Team members
CREATE POLICY team_members_select ON team_members FOR SELECT TO authenticated USING (is_team_member());
CREATE POLICY team_members_insert ON team_members FOR INSERT TO authenticated WITH CHECK (is_admin() OR auth.uid() = id);
CREATE POLICY team_members_update ON team_members FOR UPDATE TO authenticated USING (is_admin() OR auth.uid() = id);

-- Import batches
CREATE POLICY import_batches_select ON import_batches FOR SELECT TO authenticated USING (is_team_member());
CREATE POLICY import_batches_insert ON import_batches FOR INSERT TO authenticated WITH CHECK (is_team_member());

-- Leads: full access for team members
CREATE POLICY leads_select ON leads FOR SELECT TO authenticated USING (is_team_member());
CREATE POLICY leads_insert ON leads FOR INSERT TO authenticated WITH CHECK (is_team_member());
CREATE POLICY leads_update ON leads FOR UPDATE TO authenticated USING (is_team_member());
CREATE POLICY leads_delete ON leads FOR DELETE TO authenticated USING (is_admin());

-- Activities: full access for team members
CREATE POLICY activities_select ON activities FOR SELECT TO authenticated USING (is_team_member());
CREATE POLICY activities_insert ON activities FOR INSERT TO authenticated WITH CHECK (is_team_member());
CREATE POLICY activities_update ON activities FOR UPDATE TO authenticated USING (is_team_member());
CREATE POLICY activities_delete ON activities FOR DELETE TO authenticated USING (is_team_member());

-- Activity rules: read all, admin write
CREATE POLICY activity_rules_select ON activity_rules FOR SELECT TO authenticated USING (is_team_member());
CREATE POLICY activity_rules_insert ON activity_rules FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY activity_rules_update ON activity_rules FOR UPDATE TO authenticated USING (is_admin());

-- Auto-create team_member on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO team_members (id, full_name, role, is_active)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    'sales'::team_role,
    true
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

ALTER FUNCTION handle_new_user() OWNER TO postgres;
GRANT EXECUTE ON FUNCTION handle_new_user() TO supabase_auth_admin;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();