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
import { updateLead } from "@/lib/actions/leads";
import type { Stage } from "@/types/database";

interface LeadStageSelectProps {
  leadId: string;
  currentStageId: string;
  stages: Stage[];
}

export function LeadStageSelect({
  leadId,
  currentStageId,
  stages,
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
      <SelectTrigger className="h-10 w-full min-w-0 sm:w-[200px]">
        <SelectValue>
          {currentStage ? (
            <span className="flex items-center gap-2">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: currentStage.color }}
              />
              {currentStage.name}
            </span>
          ) : (
            "Select stage"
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