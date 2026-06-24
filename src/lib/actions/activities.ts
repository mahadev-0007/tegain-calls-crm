"use server";

import { revalidatePath } from "next/cache";
import { addDays, format } from "date-fns";
import { createClient } from "@/lib/supabase/server";
import { applyActivityRules } from "@/lib/activity-rules";
import type { CompleteActivityInput, CreateActivityInput } from "@/types/database";

export async function createActivity(input: CreateActivityInput) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from("activities")
    .insert({
      lead_id: input.lead_id,
      type: input.type,
      title: input.title,
      description: input.description || null,
      priority: input.priority || "medium",
      due_date: input.due_date,
      due_time: input.due_time || null,
      created_by: user?.id,
      source: "manual",
    })
    .select()
    .single();

  if (error) throw new Error(error.message);

  revalidatePath("/");
  revalidatePath(`/leads/${input.lead_id}`);
  return data;
}

export async function completeActivity(input: CompleteActivityInput) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: activity } = await supabase
    .from("activities")
    .select("*, lead:leads(full_name, id)")
    .eq("id", input.activity_id)
    .single();

  const { error } = await supabase
    .from("activities")
    .update({
      status: "completed",
      completed_at: new Date().toISOString(),
      completed_by: user?.id,
      description: input.outcome_notes
        ? `${activity?.description ?? ""}\n\nOutcome: ${input.outcome_notes}`.trim()
        : activity?.description,
    })
    .eq("id", input.activity_id);

  if (error) throw new Error(error.message);

  const leadId = activity?.lead_id;
  const leadName = (activity?.lead as { full_name: string })?.full_name ?? "Lead";

  if (leadId) {
    await supabase
      .from("leads")
      .update({ last_contacted_at: new Date().toISOString() })
      .eq("id", leadId);

    if (input.new_stage_id) {
      const { updateLead } = await import("@/lib/actions/leads");
      await updateLead(leadId, { stage_id: input.new_stage_id });
    }

    if (activity?.type === "send_quote") {
      await applyActivityRules(supabase, "activity_completed", {
        leadId,
        leadName,
        activityType: "send_quote",
        userId: user?.id,
      });
    }

    if (input.next_activity) {
      await createActivity({
        ...input.next_activity,
        lead_id: leadId,
      });
    }
  }

  revalidatePath("/");
  if (leadId) revalidatePath(`/leads/${leadId}`);
  return { success: true };
}

export async function snoozeActivity(activityId: string, days: number) {
  const supabase = await createClient();

  const { data: activity } = await supabase
    .from("activities")
    .select("due_date, lead_id")
    .eq("id", activityId)
    .single();

  const newDueDate = format(
    addDays(new Date(activity?.due_date ?? new Date()), days),
    "yyyy-MM-dd"
  );

  const { error } = await supabase
    .from("activities")
    .update({ due_date: newDueDate, status: "pending" })
    .eq("id", activityId);

  if (error) throw new Error(error.message);

  revalidatePath("/");
  if (activity?.lead_id) revalidatePath(`/leads/${activity.lead_id}`);
}

export async function cancelActivity(activityId: string) {
  const supabase = await createClient();

  const { data: activity } = await supabase
    .from("activities")
    .select("lead_id")
    .eq("id", activityId)
    .single();

  const { error } = await supabase
    .from("activities")
    .update({ status: "cancelled" })
    .eq("id", activityId);

  if (error) throw new Error(error.message);

  revalidatePath("/");
  if (activity?.lead_id) revalidatePath(`/leads/${activity.lead_id}`);
}