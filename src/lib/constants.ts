import type { ActivityPriority, ActivityType } from "@/types/database";

export const ACTIVITY_TYPE_LABELS: Record<ActivityType, string> = {
  initial_contact: "Initial Contact",
  follow_up_call: "Follow-up Call",
  follow_up_whatsapp: "Follow-up WhatsApp",
  send_quote: "Send Quote",
  demo_session: "Demo Session",
  check_in: "Check-in",
  note: "Note",
  stage_change: "Stage Change",
};

export const PRIORITY_LABELS: Record<ActivityPriority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  urgent: "Urgent",
};

export const PRIORITY_COLORS: Record<ActivityPriority, string> = {
  low: "bg-slate-100 text-slate-700",
  medium: "bg-blue-100 text-blue-700",
  high: "bg-orange-100 text-orange-700",
  urgent: "bg-red-100 text-red-700",
};

export const STALE_LEAD_DAYS = 14;

export const LEAD_FIELD_OPTIONS = [
  { value: "full_name", label: "Full Name" },
  { value: "phone", label: "Phone" },
  { value: "email", label: "Email" },
  { value: "company", label: "Company" },
  { value: "city", label: "City" },
  { value: "notes", label: "Notes" },
  { value: "meta_campaign", label: "Meta Campaign" },
  { value: "meta_ad_set", label: "Meta Ad Set" },
  { value: "source", label: "Source / Platform" },
  { value: "form_name", label: "Form Name" },
  { value: "meta_lead_id", label: "Meta Lead ID" },
  { value: "meta_created_at", label: "Lead Created Time" },
] as const;