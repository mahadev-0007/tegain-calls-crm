"use client";

import { useTransition } from "react";
import { Check, Presentation } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { updateDemoSessionStatus } from "@/lib/actions/leads";
import {
  DEMO_SESSION_STATUS_COLORS,
  DEMO_SESSION_STATUS_LABELS,
  DEMO_SESSION_STATUS_OPTIONS,
} from "@/lib/constants";
import type { DemoSessionStatus } from "@/types/database";

interface DemoSessionStatusSelectProps {
  leadId: string;
  currentStatus: DemoSessionStatus;
  compact?: boolean;
}

export function DemoSessionStatusSelect({
  leadId,
  currentStatus,
  compact = false,
}: DemoSessionStatusSelectProps) {
  const [isPending, startTransition] = useTransition();
  const currentLabel = DEMO_SESSION_STATUS_LABELS[currentStatus];

  function handleSelect(status: DemoSessionStatus) {
    startTransition(async () => {
      try {
        await updateDemoSessionStatus(leadId, status);
        toast.success(`Demo status: ${DEMO_SESSION_STATUS_LABELS[status]}`);
      } catch {
        toast.error("Failed to update demo status");
      }
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={isPending}
        className={cn(
          "inline-flex items-center gap-1 font-medium transition-colors disabled:opacity-50",
          compact
            ? "h-7 max-w-[8.5rem] shrink-0 rounded-full border px-2.5 text-xs"
            : "h-10 w-full justify-center gap-1.5 rounded-lg border px-3 text-sm shadow-sm sm:w-auto",
          !compact && "justify-center",
          DEMO_SESSION_STATUS_COLORS[currentStatus]
        )}
      >
        <Presentation className={cn("shrink-0", compact ? "h-3 w-3" : "h-4 w-4")} />
        <span className="truncate">{currentLabel}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        {DEMO_SESSION_STATUS_OPTIONS.map((status) => (
          <DropdownMenuItem key={status} onClick={() => handleSelect(status)}>
            <span className="flex-1">{DEMO_SESSION_STATUS_LABELS[status]}</span>
            {currentStatus === status && (
              <Check className="h-4 w-4 text-indigo-600" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function DemoSessionStatusBadge({
  status,
}: {
  status: DemoSessionStatus;
}) {
  return (
    <Badge
      variant="outline"
      className={cn("font-normal", DEMO_SESSION_STATUS_COLORS[status])}
    >
      {DEMO_SESSION_STATUS_LABELS[status]}
    </Badge>
  );
}