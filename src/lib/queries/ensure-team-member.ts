import { createClient } from "@/lib/supabase/server";

/** Ensures logged-in user has a team_members row so RLS policies pass. */
export async function ensureTeamMember() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: existing } = await supabase
    .from("team_members")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  if (existing) return existing;

  const fullName =
    (user.user_metadata?.full_name as string) ||
    user.email?.split("@")[0] ||
    "Team Member";

  const { data, error } = await supabase
    .from("team_members")
    .insert({
      id: user.id,
      full_name: fullName,
      role: "sales",
      is_active: true,
    })
    .select()
    .single();

  if (error) {
    // Another request may have created it
    const { data: retry } = await supabase
      .from("team_members")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();
    return retry;
  }

  return data;
}