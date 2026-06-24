import { addDays, format } from "date-fns";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ActivityRule, ActivityType, ActivityPriority } from "@/types/database";

export async function applyActivityRules(
  supabase: SupabaseClient,
  event: string,
  context: {
    leadId: string;
    leadName: string;
    stageSlug?: string;
    activityType?: ActivityType;
    userId?: string;
    source?: "system" | "import";
  }
) {
  let query = supabase
    .from("activity_rules")
    .select("*")
    .eq("trigger_event", event)
    .eq("is_active", true);

  if (context.stageSlug) {
    query = query.eq("trigger_stage_slug", context.stageSlug);
  }

  if (context.activityType) {
    query = query.eq("activity_type", context.activityType);
  }

  const { data: rules } = await query;

  if (!rules?.length) return;

  const today = new Date();
  const activities = (rules as ActivityRule[]).map((rule) => ({
    lead_id: context.leadId,
    type: rule.activity_type,
    title: rule.title_template.replace("{{lead_name}}", context.leadName),
    status: "pending" as const,
    priority: rule.priority as ActivityPriority,
    due_date: format(addDays(today, rule.days_after), "yyyy-MM-dd"),
    created_by: context.userId ?? null,
    source: context.source ?? "system",
  }));

  await supabase.from("activities").insert(activities);
}

export async function createInitialContactActivity(
  supabase: SupabaseClient,
  leadId: string,
  leadName: string,
  userId?: string,
  source: "system" | "import" = "system"
) {
  await applyActivityRules(supabase, "lead_created", {
    leadId,
    leadName,
    userId,
    source,
  });
}