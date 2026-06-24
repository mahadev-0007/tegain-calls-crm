import { createClient } from "@/lib/supabase/server";
import { STALE_LEAD_DAYS } from "@/lib/constants";
import { subDays, format } from "date-fns";
import type { LeadWithRelations } from "@/types/database";

function sanitizeSearchTerm(term: string): string {
  return term.replace(/[%_,.()]/g, " ").trim();
}

export async function getLeads(filters?: {
  search?: string;
  stageId?: string;
  packageId?: string;
  assignedTo?: string;
  formName?: string;
}) {
  const supabase = await createClient();

  let query = supabase
    .from("leads")
    .select(`
      *,
      stage:stages(*),
      package:packages(*),
      assigned_member:team_members!leads_assigned_to_fkey(*)
    `)
    .order("meta_created_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });

  const search = filters?.search ? sanitizeSearchTerm(filters.search) : "";
  if (search) {
    query = query.or(
      `full_name.ilike.%${search}%,phone.ilike.%${search}%,email.ilike.%${search}%,company.ilike.%${search}%,meta_campaign.ilike.%${search}%`
    );
  }
  if (filters?.stageId) query = query.eq("stage_id", filters.stageId);
  if (filters?.packageId) query = query.eq("package_id", filters.packageId);
  if (filters?.assignedTo) query = query.eq("assigned_to", filters.assignedTo);
  if (filters?.formName) query = query.eq("form_name", filters.formName);

  const { data, error } = await query;
  if (error) throw error;
  return data as LeadWithRelations[];
}

export async function getLeadCount() {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("leads")
    .select("id", { count: "exact", head: true });
  if (error) throw error;
  return count ?? 0;
}

export async function getLeadFormNames() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("leads")
    .select("form_name")
    .not("form_name", "is", null)
    .order("form_name");
  if (error) throw error;
  const names = [...new Set((data ?? []).map((r) => r.form_name as string))];
  return names.filter(Boolean);
}

export async function getLeadById(id: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("leads")
    .select(`
      *,
      stage:stages(*),
      package:packages(*),
      assigned_member:team_members!leads_assigned_to_fkey(*),
      activities(*)
    `)
    .eq("id", id)
    .single();

  if (error) throw error;

  if (data?.activities) {
    data.activities.sort(
      (a: { created_at: string }, b: { created_at: string }) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }

  return data as LeadWithRelations;
}

export async function getStaleLeads() {
  const supabase = await createClient();
  const cutoff = format(subDays(new Date(), STALE_LEAD_DAYS), "yyyy-MM-dd'T'HH:mm:ss");

  const { data: allLeads, error } = await supabase
    .from("leads")
    .select(`
      *,
      stage:stages(*),
      package:packages(*),
      activities(id, status)
    `)
    .or(`last_contacted_at.is.null,last_contacted_at.lt.${cutoff}`);

  if (error) throw error;

  return (allLeads ?? []).filter((lead) => {
    const stage = lead.stage as { slug: string } | null;
    if (stage?.slug === "won" || stage?.slug === "lost") return false;
    const activities = lead.activities as { status: string }[] | null;
    const hasPending = activities?.some((a) => a.status === "pending");
    return !hasPending;
  }) as LeadWithRelations[];
}

export async function getLeadStats() {
  const supabase = await createClient();
  const today = format(new Date(), "yyyy-MM-dd");

  const [leadsResult, overdueResult, todayResult, stagesResult] = await Promise.all([
    supabase.from("leads").select("id", { count: "exact", head: true }),
    supabase
      .from("activities")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending")
      .lt("due_date", today),
    supabase
      .from("activities")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending")
      .eq("due_date", today),
    supabase.from("stages").select("id, name, slug, color, leads(count)").order("sort_order"),
  ]);

  return {
    totalLeads: leadsResult.count ?? 0,
    overdueCount: overdueResult.count ?? 0,
    todayCount: todayResult.count ?? 0,
    stages: stagesResult.data ?? [],
  };
}