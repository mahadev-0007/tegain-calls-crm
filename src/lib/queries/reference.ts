import { createClient } from "@/lib/supabase/server";
import type { Package, Stage, TeamMember } from "@/types/database";

export async function getPackages() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("packages")
    .select("*")
    .eq("is_active", true)
    .order("sort_order");
  if (error) throw error;
  return data as Package[];
}

export async function getAllPackages() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("packages")
    .select("*")
    .order("sort_order");
  if (error) throw error;
  return data as Package[];
}

export async function getStages() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("stages")
    .select("*")
    .order("sort_order");
  if (error) throw error;
  return data as Stage[];
}

export async function getTeamMembers() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("team_members")
    .select("*")
    .eq("is_active", true)
    .order("full_name");
  if (error) throw error;
  return data as TeamMember[];
}

export async function getCurrentUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: member } = await supabase
    .from("team_members")
    .select("*")
    .eq("id", user.id)
    .single();

  return { user, member: member as TeamMember | null };
}