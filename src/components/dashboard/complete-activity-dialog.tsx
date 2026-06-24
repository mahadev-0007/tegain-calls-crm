"use client";

import { useState, useTransition } from "react";
import { format, addDays } from "date-fns";
import { CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { completeActivity } from "@/lib/actions/activities";
import { ACTIVITY_TYPE_LABELS } from "@/lib/constants";
import type { ActivityWithLead, ActivityType } from "@/types/database";

interface CompleteActivityDialogProps {
  activity: ActivityWithLead;
  stages: { id: string; name: string }[];
}

export function CompleteActivityDialog({
  activity,
  stages,
}: CompleteActivityDialogProps) {
  const [open, setOpen] = useState(false);
  const [outcome, setOutcome] = useState("");
  const [newStageId, setNewStageId] = useState("");
  const [scheduleNext, setScheduleNext] = useState(false);
  const [nextType, setNextType] = useState<ActivityType>("follow_up_call");
  const [nextTitle, setNextTitle] = useState("");
  const [nextDueDate, setNextDueDate] = useState(
    format(addDays(new Date(), 3), "yyyy-MM-dd")
  );
  const [isPending, startTransition] = useTransition();

  function handleComplete() {
    startTransition(async () => {
      try {
        await completeActivity({
          activity_id: activity.id,
          outcome_notes: outcome || undefined,
          new_stage_id: newStageId || undefined,
          next_activity: scheduleNext
            ? {
                lead_id: activity.lead_id,
                type: nextType,
                title: nextTitle || `Follow up with ${activity.lead?.full_name}`,
                due_date: nextDueDate,
              }
            : undefined,
        });
        toast.success("Activity completed");
        setOpen(false);
      } catch {
        toast.error("Failed to complete activity");
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        className="inline-flex h-8 w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 text-sm font-medium text-white shadow-sm transition-colors hover:bg-emerald-700 sm:w-auto"
      >
        <CheckCircle2 className="h-4 w-4" />
        Mark Complete
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Complete Activity</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">{activity.title}</p>

          <div className="space-y-2">
            <Label>Outcome / Notes</Label>
            <Textarea
              value={outcome}
              onChange={(e) => setOutcome(e.target.value)}
              placeholder="What happened on this follow-up?"
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label>Update Stage (optional)</Label>
            <Select value={newStageId} onValueChange={(v) => setNewStageId(v ?? "")}>
              <SelectTrigger>
                <SelectValue>
                  {newStageId
                    ? (stages.find((s) => s.id === newStageId)?.name ??
                      "Keep current stage")
                    : "Keep current stage"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {stages.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3 rounded-lg border p-3">
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={scheduleNext}
                onChange={(e) => setScheduleNext(e.target.checked)}
                className="rounded"
              />
              Schedule next follow-up
            </label>

            {scheduleNext && (
              <div className="space-y-3">
                <Select
                  value={nextType}
                  onValueChange={(v) => v && setNextType(v as ActivityType)}
                >
                  <SelectTrigger>
                    <SelectValue>{ACTIVITY_TYPE_LABELS[nextType]}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(ACTIVITY_TYPE_LABELS)
                      .filter(([k]) => k !== "stage_change" && k !== "note")
                      .map(([key, label]) => (
                        <SelectItem key={key} value={key}>
                          {label}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
                <Input
                  value={nextTitle}
                  onChange={(e) => setNextTitle(e.target.value)}
                  placeholder="Activity title"
                />
                <Input
                  type="date"
                  value={nextDueDate}
                  onChange={(e) => setNextDueDate(e.target.value)}
                />
              </div>
            )}
          </div>

          <Button
            className="w-full"
            onClick={handleComplete}
            disabled={isPending}
          >
            {isPending ? "Saving..." : "Mark Complete"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}