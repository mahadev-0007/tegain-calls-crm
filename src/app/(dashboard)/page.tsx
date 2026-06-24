import { format } from "date-fns";
import { FollowUpList } from "@/components/dashboard/follow-up-list";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { getFollowUpActivities } from "@/lib/queries/activities";
import { getLeadStats, getStaleLeads } from "@/lib/queries/leads";
import { getStages } from "@/lib/queries/reference";

export default async function TodayPage() {
  const [followUps, stats, staleLeads, stages] = await Promise.all([
    getFollowUpActivities({ includeUpcoming: true }),
    getLeadStats(),
    getStaleLeads(),
    getStages(),
  ]);

  const today = format(new Date(), "EEEE, MMM d, yyyy");

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Today&apos;s Follow-ups</h1>
        <p className="text-muted-foreground">{today}</p>
      </div>

      <StatsCards
        overdueCount={stats.overdueCount}
        todayCount={stats.todayCount}
        totalLeads={stats.totalLeads}
        staleCount={staleLeads.length}
      />

      <FollowUpList
        overdue={followUps.overdue}
        today={followUps.today}
        upcoming={followUps.upcoming}
        stages={stages.map((s) => ({ id: s.id, name: s.name }))}
      />

      {staleLeads.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-orange-600">
            Needs Attention — No Pending Activity ({staleLeads.length})
          </h2>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {staleLeads.slice(0, 9).map((lead) => (
              <a
                key={lead.id}
                href={`/leads/${lead.id}`}
                className="rounded-lg border border-orange-200 bg-orange-50/50 p-3 text-sm transition-colors hover:bg-orange-50"
              >
                <p className="font-medium">{lead.full_name}</p>
                <p className="text-xs text-muted-foreground">
                  {lead.stage?.name} · Last contact:{" "}
                  {lead.last_contacted_at ? "over 14 days ago" : "never"}
                </p>
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}