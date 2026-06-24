import { PipelineBoard } from "@/components/pipeline/pipeline-board";
import { getLeads } from "@/lib/queries/leads";
import { getStages } from "@/lib/queries/reference";

export default async function PipelinePage() {
  const [stages, leads] = await Promise.all([getStages(), getLeads()]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Pipeline</h1>
        <p className="text-muted-foreground">
          Drag leads between stages. Moving a stage auto-creates follow-up activities.
        </p>
      </div>
      <PipelineBoard stages={stages} leads={leads} />
    </div>
  );
}