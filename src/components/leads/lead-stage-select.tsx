"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { updateLead } from "@/lib/actions/leads";
import type { Stage } from "@/types/database";

interface LeadStageSelectProps {
  leadId: string;
  currentStageId: string;
  stages: Stage[];
  compact?: boolean;
}

export function LeadStageSelect({
  leadId,
  currentStageId,
  stages,
  compact = false,
}: LeadStageSelectProps) {
  const [isPending, startTransition] = useTransition();
  const currentStage = stages.find((stage) => stage.id === currentStageId);

  function handleChange(stageId: string | null) {
    if (!stageId) return;
    startTransition(async () => {
      try {
        await updateLead(leadId, { stage_id: stageId });
        toast.success("Stage updated");
      } catch {
        toast.error("Failed to update stage");
      }
    });
  }

  return (
    <Select
      value={currentStageId}
      onValueChange={handleChange}
      disabled={isPending}
    >
      <SelectTrigger
        className={cn(
          compact
            ? "h-7 max-w-[8.5rem] shrink-0 rounded-full border px-2.5 text-xs shadow-none"
            : "h-10 w-full min-w-0 sm:w-[200px]"
        )}
        style={
          compact && currentStage
            ? {
                backgroundColor: `${currentStage.color}18`,
                borderColor: `${currentStage.color}40`,
                color: currentStage.color,
              }
            : undefined
        }
      >
        <SelectValue>
          {currentStage ? (
            <span className="flex min-w-0 items-center gap-1.5">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: currentStage.color }}
              />
              <span className="truncate">{currentStage.name}</span>
            </span>
          ) : (
            "Stage"
          )}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {stages.map((stage) => (
          <SelectItem key={stage.id} value={stage.id}>
            <span className="flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: stage.color }}
              />
              {stage.name}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}