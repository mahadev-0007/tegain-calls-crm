"use client";

import { useState, useTransition } from "react";
import { format } from "date-fns";
import { Plus } from "lucide-react";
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
import { createActivity } from "@/lib/actions/activities";
import { ACTIVITY_TYPE_LABELS, PRIORITY_LABELS } from "@/lib/constants";
import type { ActivityPriority, ActivityType } from "@/types/database";

interface AddActivityDialogProps {
  leadId: string;
  leadName: string;
}

export function AddActivityDialog({ leadId, leadName }: AddActivityDialogProps) {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<ActivityType>("follow_up_call");
  const [priority, setPriority] = useState<ActivityPriority>("medium");
  const [dueDate, setDueDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);

    startTransition(async () => {
      try {
        await createActivity({
          lead_id: leadId,
          type,
          title: (form.get("title") as string) || `Follow up with ${leadName}`,
          description: (form.get("description") as string) || undefined,
          priority,
          due_date: dueDate,
          due_time: (form.get("due_time") as string) || undefined,
        });
        toast.success("Activity scheduled");
        setOpen(false);
      } catch {
        toast.error("Failed to create activity");
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="inline-flex h-7 items-center gap-1 rounded-[min(var(--radius-md),12px)] bg-primary px-2.5 text-[0.8rem] font-medium text-primary-foreground hover:bg-primary/80">
        <Plus className="h-4 w-4" />
        Add Activity
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Schedule Activity</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Type</Label>
            <Select value={type} onValueChange={(v) => v && setType(v as ActivityType)}>
              <SelectTrigger>
                <SelectValue>{ACTIVITY_TYPE_LABELS[type]}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {Object.entries(ACTIVITY_TYPE_LABELS)
                  .filter(([k]) => k !== "stage_change")
                  .map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              name="title"
              placeholder={`Follow up with ${leadName}`}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" name="description" rows={2} />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="space-y-2">
              <Label>Priority</Label>
              <Select
                value={priority}
                onValueChange={(v) => v && setPriority(v as ActivityPriority)}
              >
                <SelectTrigger>
                  <SelectValue>{PRIORITY_LABELS[priority]}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(PRIORITY_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="due_date">Due Date</Label>
              <Input
                id="due_date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="due_time">Time</Label>
              <Input id="due_time" name="due_time" type="time" />
            </div>
          </div>
          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? "Saving..." : "Schedule Activity"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}