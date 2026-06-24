import { Sidebar } from "@/components/layout/sidebar";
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
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar userName={currentUser?.member?.full_name} />
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-6xl p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}