import { DashboardShell } from "@/components/layout/dashboard-shell";
import { ensureTeamMember } from "@/lib/queries/ensure-team-member";
import { getCurrentUser } from "@/lib/queries/reference";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await ensureTeamMember();
  const currentUser = await getCurrentUser();

  return (
    <DashboardShell userName={currentUser?.member?.full_name}>
      {children}
    </DashboardShell>
  );
}