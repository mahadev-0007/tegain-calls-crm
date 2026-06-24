-- Fix leads.assigned_to to reference team_members (enables PostgREST embed)
ALTER TABLE leads DROP CONSTRAINT IF EXISTS leads_assigned_to_fkey;

ALTER TABLE leads
  ADD CONSTRAINT leads_assigned_to_fkey
  FOREIGN KEY (assigned_to) REFERENCES team_members(id) ON DELETE SET NULL;

-- Ensure all auth users have a team_members row (for RLS)
INSERT INTO team_members (id, full_name, role, is_active)
SELECT
  u.id,
  COALESCE(u.raw_user_meta_data->>'full_name', split_part(u.email, '@', 1)),
  'sales'::team_role,
  true
FROM auth.users u
WHERE NOT EXISTS (SELECT 1 FROM team_members tm WHERE tm.id = u.id)
  AND u.email IS NOT NULL;