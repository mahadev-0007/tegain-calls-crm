"use client";

import { useTransition } from "react";
import { Clock } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { snoozeActivity } from "@/lib/actions/activities";

interface SnoozeMenuProps {
  activityId: string;
}

export function SnoozeMenu({ activityId }: SnoozeMenuProps) {
  const [isPending, startTransition] = useTransition();

  function handleSnooze(days: number) {
    startTransition(async () => {
      try {
        await snoozeActivity(activityId, days);
        toast.success(`Snoozed for ${days} day${days > 1 ? "s" : ""}`);
      } catch {
        toast.error("Failed to snooze activity");
      }
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={isPending}
        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-white px-3 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-muted disabled:opacity-50"
      >
        <Clock className="h-4 w-4" />
        Snooze
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => handleSnooze(1)}>1 day</DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleSnooze(3)}>3 days</DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleSnooze(7)}>1 week</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}