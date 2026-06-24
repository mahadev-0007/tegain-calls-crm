import { createClient } from "@/lib/supabase/server";
import { format } from "date-fns";
import type { ActivityWithLead } from "@/types/database";

export async function getFollowUpActivities(filters?: {
  assigneeId?: string;
  includeUpcoming?: boolean;
}) {
  const supabase = await createClient();
  const today = format(new Date(), "yyyy-MM-dd");
  const tomorrow = format(new Date(Date.now() + 86400000), "yyyy-MM-dd");

  let query = supabase
    .from("activities")
    .select(`
      *,
      lead:leads(
        *,
        stage:stages(*),
        package:packages(*),
        assigned_member:team_members!leads_assigned_to_fkey(*)
      )
    `)
    .eq("status", "pending")
    .order("due_date", { ascending: true })
    .order("priority", { ascending: false });

  if (filters?.includeUpcoming) {
    query = query.lte("due_date", tomorrow);
  } else {
    query = query.lte("due_date", today);
  }

  const { data, error } = await query;
  if (error) throw error;

  let activities = data as ActivityWithLead[];

  if (filters?.assigneeId) {
    activities = activities.filter(
      (a) => a.lead?.assigned_to === filters.assigneeId
    );
  }

  const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };

  activities.sort((a, b) => {
    const aOverdue = a.due_date < today ? 0 : 1;
    const bOverdue = b.due_date < today ? 0 : 1;
    if (aOverdue !== bOverdue) return aOverdue - bOverdue;
    const aPri = priorityOrder[a.priority] ?? 0;
    const bPri = priorityOrder[b.priority] ?? 0;
    if (aPri !== bPri) return bPri - aPri;
    return a.due_date.localeCompare(b.due_date);
  });

  return {
    overdue: activities.filter((a) => a.due_date < today),
    today: activities.filter((a) => a.due_date === today),
    upcoming: activities.filter((a) => a.due_date > today),
    all: activities,
  };
}

export async function getActivitiesByLead(leadId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("activities")
    .select("*")
    .eq("lead_id", leadId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}