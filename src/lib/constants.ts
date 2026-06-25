import type {
  ActivityPriority,
  ActivityType,
  CallStatus,
  DemoSessionStatus,
} from "@/types/database";

export const DEMO_SESSION_STATUS_LABELS: Record<DemoSessionStatus, string> = {
  scheduled: "Scheduled",
  attended: "Attended",
  not_attended: "Not Attended",
};

export const DEMO_SESSION_STATUS_COLORS: Record<DemoSessionStatus, string> = {
  scheduled: "bg-violet-100 text-violet-800 border-violet-200",
  attended: "bg-emerald-100 text-emerald-800 border-emerald-200",
  not_attended: "bg-slate-100 text-slate-600 border-slate-200",
};

export const DEMO_SESSION_STATUS_OPTIONS: DemoSessionStatus[] = [
  "scheduled",
  "attended",
  "not_attended",
];

export const CALL_STATUS_LABELS: Record<CallStatus, string> = {
  callback: "Call Back",
  busy: "Busy",
  connected: "Connected",
  no_answer: "No Answer",
  voicemail: "Voicemail",
  wrong_number: "Wrong Number",
  not_interested: "Not Interested",
};

export const CALL_STATUS_COLORS: Record<CallStatus, string> = {
  callback: "bg-amber-100 text-amber-800 border-amber-200",
  busy: "bg-orange-100 text-orange-800 border-orange-200",
  connected: "bg-emerald-100 text-emerald-800 border-emerald-200",
  no_answer: "bg-slate-100 text-slate-700 border-slate-200",
  voicemail: "bg-blue-100 text-blue-800 border-blue-200",
  wrong_number: "bg-red-100 text-red-800 border-red-200",
  not_interested: "bg-gray-100 text-gray-700 border-gray-200",
};

/** Quick-pick statuses shown first in the call status menu */
export const CALL_STATUS_PRIORITY: CallStatus[] = ["callback", "busy"];

export const CALL_STATUS_OTHER: CallStatus[] = [
  "connected",
  "no_answer",
  "voicemail",
  "wrong_number",
  "not_interested",
];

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