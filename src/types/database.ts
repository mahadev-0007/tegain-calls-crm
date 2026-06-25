export type ActivityStatus = "pending" | "completed" | "cancelled" | "snoozed";
export type ActivityPriority = "low" | "medium" | "high" | "urgent";
export type ActivityType =
  | "initial_contact"
  | "follow_up_call"
  | "follow_up_whatsapp"
  | "send_quote"
  | "demo_session"
  | "check_in"
  | "note"
  | "stage_change";
export type ActivitySource = "manual" | "system" | "import";
export type TeamRole = "admin" | "sales";
export type CallStatus =
  | "callback"
  | "busy"
  | "connected"
  | "no_answer"
  | "voicemail"
  | "wrong_number"
  | "not_interested";

export type DemoSessionStatus = "scheduled" | "attended" | "not_attended";

export interface Package {
  id: string;
  name: string;
  price: number;
  slug: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export interface Stage {
  id: string;
  name: string;
  slug: string;
  color: string;
  sort_order: number;
  is_terminal: boolean;
  created_at: string;
}

export interface TeamMember {
  id: string;
  full_name: string;
  role: TeamRole;
  is_active: boolean;
  created_at: string;
}

export interface Lead {
  id: string;
  full_name: string;
  phone: string | null;
  email: string | null;
  company: string | null;
  city: string | null;
  notes: string | null;
  source: string;
  meta_campaign: string | null;
  meta_ad_set: string | null;
  form_name: string | null;
  meta_lead_id: string | null;
  meta_created_at: string | null;
  custom_fields: Record<string, string>;
  package_id: string | null;
  stage_id: string;
  assigned_to: string | null;
  last_contacted_at: string | null;
  call_status: CallStatus | null;
  call_status_at: string | null;
  demo_session_status: DemoSessionStatus;
  demo_session_status_at: string | null;
  import_batch_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Activity {
  id: string;
  lead_id: string;
  type: ActivityType;
  title: string;
  description: string | null;
  status: ActivityStatus;
  priority: ActivityPriority;
  due_date: string;
  due_time: string | null;
  completed_at: string | null;
  completed_by: string | null;
  created_by: string | null;
  source: ActivitySource;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface ActivityRule {
  id: string;
  name: string;
  trigger_event: string;
  trigger_stage_slug: string | null;
  days_after: number;
  activity_type: ActivityType;
  title_template: string;
  priority: ActivityPriority;
  is_active: boolean;
  created_at: string;
}

export interface ImportBatch {
  id: string;
  filename: string;
  row_count: number;
  imported_by: string | null;
  created_at: string;
}

export interface LeadWithRelations extends Lead {
  stage?: Stage;
  package?: Package | null;
  assigned_member?: TeamMember | null;
  activities?: Activity[];
  pending_activities_count?: number;
}

export interface ActivityWithLead extends Activity {
  lead?: LeadWithRelations;
}

export interface CreateLeadInput {
  full_name: string;
  phone?: string;
  email?: string;
  company?: string;
  city?: string;
  notes?: string;
  source?: string;
  meta_campaign?: string;
  meta_ad_set?: string;
  package_id?: string;
  stage_id?: string;
  assigned_to?: string;
}

export interface CreateActivityInput {
  lead_id: string;
  type: ActivityType;
  title: string;
  description?: string;
  priority?: ActivityPriority;
  due_date: string;
  due_time?: string;
}

export interface CompleteActivityInput {
  activity_id: string;
  outcome_notes?: string;
  new_stage_id?: string;
  next_activity?: CreateActivityInput;
}