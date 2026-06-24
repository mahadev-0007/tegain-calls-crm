"use client";

import Link from "next/link";
import { useTransition } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { updateLead } from "@/lib/actions/leads";
import { formatPhone } from "@/lib/format";
import type { LeadWithRelations, Stage } from "@/types/database";

interface PipelineBoardProps {
  stages: Stage[];
  leads: LeadWithRelations[];
}

export function PipelineBoard({ stages, leads }: PipelineBoardProps) {
  const [isPending, startTransition] = useTransition();

  const activeStages = stages.filter((s) => !s.is_terminal);

  function handleDrop(leadId: string, stageId: string) {
    startTransition(async () => {
      try {
        await updateLead(leadId, { stage_id: stageId });
        toast.success("Lead moved");
      } catch {
        toast.error("Failed to move lead");
      }
    });
  }

  return (
    <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-4 sm:mx-0 sm:gap-4 sm:px-0">
      {activeStages.map((stage) => {
        const stageLeads = leads.filter((l) => l.stage_id === stage.id);

        return (
          <div
            key={stage.id}
            className="flex w-[min(82vw,18rem)] shrink-0 snap-start flex-col rounded-xl border bg-white sm:w-72"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              const leadId = e.dataTransfer.getData("leadId");
              if (leadId) handleDrop(leadId, stage.id);
            }}
          >
            <div
              className="flex items-center justify-between border-b px-4 py-3"
              style={{ borderTopColor: stage.color, borderTopWidth: 3 }}
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: stage.color }}
                />
                <span className="text-sm font-semibold">{stage.name}</span>
              </div>
              <Badge variant="secondary">{stageLeads.length}</Badge>
            </div>

            <div className="flex-1 space-y-2 p-3">
              {stageLeads.map((lead) => (
                <div
                  key={lead.id}
                  draggable
                  onDragStart={(e) =>
                    e.dataTransfer.setData("leadId", lead.id)
                  }
                  className="cursor-grab rounded-lg border bg-slate-50 p-3 transition-shadow hover:shadow-md active:cursor-grabbing"
                >
                  <Link
                    href={`/leads/${lead.id}`}
                    className="text-sm font-medium hover:underline"
                  >
                    {lead.full_name}
                  </Link>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {formatPhone(lead.phone)}
                  </p>
                  {lead.package && (
                    <Badge variant="outline" className="mt-2 text-xs">
                      {lead.package.name}
                    </Badge>
                  )}
                </div>
              ))}
              {stageLeads.length === 0 && (
                <p className="py-8 text-center text-xs text-muted-foreground">
                  Drop leads here
                </p>
              )}
            </div>
          </div>
        );
      })}
      {isPending && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/10">
          <div className="rounded-lg bg-white px-4 py-2 text-sm shadow-lg">
            Moving lead...
          </div>
        </div>
      )}
    </div>
  );
}