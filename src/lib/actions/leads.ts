"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { applyActivityRules, createInitialContactActivity } from "@/lib/activity-rules";
import type { CreateLeadInput } from "@/types/database";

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

export async function deleteLead(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("leads").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/");
  revalidatePath("/leads");
}