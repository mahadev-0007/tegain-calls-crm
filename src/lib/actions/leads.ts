"use server";

import { revalidatePath } from "next/cache";
import { addDays, format } from "date-fns";
import { createClient } from "@/lib/supabase/server";
import { applyActivityRules, createInitialContactActivity } from "@/lib/activity-rules";
import { CALL_STATUS_LABELS, DEMO_SESSION_STATUS_LABELS } from "@/lib/constants";
import type { CallStatus, CreateLeadInput, DemoSessionStatus } from "@/types/database";

export async function createLead(input: CreateLeadInput) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: newStage } = await supabase
    .from("stages")
    .select("id")
    .eq("slug", "new")
    .single();

  const { data, error } = await supabase
    .from("leads")
    .insert({
      full_name: input.full_name,
      phone: input.phone || null,
      email: input.email || null,
      company: input.company || null,
      city: input.city || null,
      notes: input.notes || null,
      source: input.source || "meta_ads",
      meta_campaign: input.meta_campaign || null,
      meta_ad_set: input.meta_ad_set || null,
      package_id: input.package_id || null,
      stage_id: input.stage_id || newStage?.id,
      assigned_to: input.assigned_to || user?.id || null,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);

  await createInitialContactActivity(
    supabase,
    data.id,
    data.full_name,
    user?.id
  );

  revalidatePath("/");
  revalidatePath("/leads");
  return data;
}

type UpdateLeadInput = Partial<
  Omit<CreateLeadInput, "phone" | "email" | "company" | "city" | "notes" | "package_id" | "assigned_to">
> & {
  phone?: string | null;
  email?: string | null;
  company?: string | null;
  city?: string | null;
  notes?: string | null;
  package_id?: string | null;
  assigned_to?: string | null;
  stage_id?: string;
  last_contacted_at?: string;
  call_status?: CallStatus | null;
  call_status_at?: string | null;
  demo_session_status?: DemoSessionStatus;
  demo_session_status_at?: string | null;
};

export async function updateLead(id: string, updates: UpdateLeadInput) {
  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("leads")
    .select("*, stage:stages(slug)")
    .eq("id", id)
    .single();

  const { data, error } = await supabase
    .from("leads")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) throw new Error(error.message);

  if (updates.stage_id && updates.stage_id !== existing?.stage_id) {
    const { data: newStage } = await supabase
      .from("stages")
      .select("slug, name")
      .eq("id", updates.stage_id)
      .single();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    await supabase.from("activities").insert({
      lead_id: id,
      type: "stage_change",
      title: `Stage changed to ${newStage?.name}`,
      status: "completed",
      priority: "low",
      due_date: new Date().toISOString().split("T")[0],
      completed_at: new Date().toISOString(),
      completed_by: user?.id,
      created_by: user?.id,
      source: "system",
    });

    if (newStage?.slug) {
      await applyActivityRules(supabase, "stage_changed", {
        leadId: id,
        leadName: existing?.full_name ?? "Lead",
        stageSlug: newStage.slug,
        userId: user?.id,
      });
    }
  }

  revalidatePath("/");
  revalidatePath("/leads");
  revalidatePath(`/leads/${id}`);
  return data;
}

export async function updateCallStatus(leadId: string, status: CallStatus) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: lead } = await supabase
    .from("leads")
    .select("full_name")
    .eq("id", leadId)
    .single();

  const now = new Date().toISOString();
  const label = CALL_STATUS_LABELS[status];

  const updates: UpdateLeadInput = {
    call_status: status,
    call_status_at: now,
  };

  if (status === "connected") {
    updates.last_contacted_at = now;
  }

  const { error } = await supabase.from("leads").update(updates).eq("id", leadId);
  if (error) throw new Error(error.message);

  await supabase.from("activities").insert({
    lead_id: leadId,
    type: "note",
    title: `Call: ${label}`,
    status: "completed",
    priority: status === "callback" || status === "busy" ? "high" : "medium",
    due_date: format(new Date(), "yyyy-MM-dd"),
    completed_at: now,
    completed_by: user?.id,
    created_by: user?.id,
    source: "manual",
  });

  if (status === "callback" || status === "busy") {
    const dueDate =
      status === "busy"
        ? format(new Date(), "yyyy-MM-dd")
        : format(addDays(new Date(), 1), "yyyy-MM-dd");

    await supabase.from("activities").insert({
      lead_id: leadId,
      type: "follow_up_call",
      title:
        status === "callback"
          ? `Call back ${lead?.full_name ?? "lead"}`
          : `Retry call — busy (${lead?.full_name ?? "lead"})`,
      status: "pending",
      priority: status === "busy" ? "urgent" : "high",
      due_date: dueDate,
      created_by: user?.id,
      source: "system",
    });
  }

  revalidatePath("/");
  revalidatePath("/leads");
  revalidatePath(`/leads/${leadId}`);
}

export async function updateDemoSessionStatus(
  leadId: string,
  status: DemoSessionStatus
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const now = new Date().toISOString();
  const label = DEMO_SESSION_STATUS_LABELS[status];

  const { error } = await supabase
    .from("leads")
    .update({
      demo_session_status: status,
      demo_session_status_at: now,
    })
    .eq("id", leadId);

  if (error) throw new Error(error.message);

  await supabase.from("activities").insert({
    lead_id: leadId,
    type: "note",
    title: `Demo: ${label}`,
    status: "completed",
    priority: status === "scheduled" ? "high" : "medium",
    due_date: format(new Date(), "yyyy-MM-dd"),
    completed_at: now,
    completed_by: user?.id,
    created_by: user?.id,
    source: "manual",
  });

  if (status === "scheduled") {
    await supabase.from("activities").insert({
      lead_id: leadId,
      type: "demo_session",
      title: "Demo session scheduled",
      status: "pending",
      priority: "high",
      due_date: format(addDays(new Date(), 1), "yyyy-MM-dd"),
      created_by: user?.id,
      source: "system",
    });
  }

  revalidatePath("/");
  revalidatePath("/leads");
  revalidatePath(`/leads/${leadId}`);
}

export async function deleteLead(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("leads").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/");
  revalidatePath("/leads");
}