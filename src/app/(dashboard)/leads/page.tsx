import { Suspense } from "react";
import { AddLeadDialog } from "@/components/leads/add-lead-dialog";
import { LeadFilters } from "@/components/leads/lead-filters";
import { LeadTable } from "@/components/leads/lead-table";
import { getLeadCount, getLeadFormNames, getLeads } from "@/lib/queries/leads";
import { getPackages, getStages, getTeamMembers } from "@/lib/queries/reference";

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    stage?: string;
    package?: string;
    assignee?: string;
    form?: string;
  }>;
}) {
  const params = await searchParams;

  const hasFilters = Boolean(
    params.q ||
      (params.stage && params.stage !== "all") ||
      (params.package && params.package !== "all") ||
      (params.assignee && params.assignee !== "all") ||
      (params.form && params.form !== "all")
  );

  const [leads, totalCount, stages, packages, teamMembers, formNames] =
    await Promise.all([
      getLeads({
        search: params.q,
        stageId: params.stage && params.stage !== "all" ? params.stage : undefined,
        packageId:
          params.package && params.package !== "all" ? params.package : undefined,
        assignedTo:
          params.assignee && params.assignee !== "all" ? params.assignee : undefined,
        formName: params.form && params.form !== "all" ? params.form : undefined,
      }),
      getLeadCount(),
      getStages(),
      getPackages(),
      getTeamMembers(),
      getLeadFormNames(),
    ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Leads</h1>
          <p className="text-muted-foreground">
            Manage and filter your {totalCount} Meta ad leads
          </p>
        </div>
        <AddLeadDialog packages={packages} teamMembers={teamMembers} />
      </div>

      <Suspense fallback={<div className="h-24 animate-pulse rounded-xl bg-slate-100" />}>
        <LeadFilters
          stages={stages}
          packages={packages}
          teamMembers={teamMembers}
          formNames={formNames}
          totalCount={totalCount}
          filteredCount={leads.length}
        />
      </Suspense>

      <LeadTable leads={leads} stages={stages} hasFilters={hasFilters} />
    </div>
  );
}