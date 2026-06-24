"use client";

import { useTransition } from "react";
import { Check, PhoneCall } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { updateCallStatus } from "@/lib/actions/leads";
import {
  CALL_STATUS_COLORS,
  CALL_STATUS_LABELS,
  CALL_STATUS_OTHER,
  CALL_STATUS_PRIORITY,
} from "@/lib/constants";
import type { CallStatus } from "@/types/database";

interface CallStatusButtonProps {
  leadId: string;
  currentStatus?: CallStatus | null;
  compact?: boolean;
}

export function CallStatusButton({
  leadId,
  currentStatus,
  compact = false,
}: CallStatusButtonProps) {
  const [isPending, startTransition] = useTransition();

  function handleSelect(status: CallStatus) {
    startTransition(async () => {
      try {
        await updateCallStatus(leadId, status);
        toast.success(`Marked as ${CALL_STATUS_LABELS[status]}`);
      } catch {
        toast.error("Failed to update call status");
      }
    });
  }

  const currentLabel = currentStatus ? CALL_STATUS_LABELS[currentStatus] : null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={isPending}
        className={cn(
          "inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 text-sm font-medium shadow-sm transition-colors hover:opacity-90 disabled:opacity-50",
          compact ? "h-8" : "h-10 w-full sm:w-auto",
          currentStatus
            ? CALL_STATUS_COLORS[currentStatus]
            : "border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
        )}
      >
        <PhoneCall className="h-4 w-4 shrink-0" />
        {currentLabel ?? "Call Status"}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        {CALL_STATUS_PRIORITY.map((status) => (
          <DropdownMenuItem
            key={status}
            onClick={() => handleSelect(status)}
            className="font-medium"
          >
            <span className="flex-1">{CALL_STATUS_LABELS[status]}</span>
            {currentStatus === status && <Check className="h-4 w-4 text-indigo-600" />}
          </DropdownMenuItem>
        ))}

        <DropdownMenuSeparator />

        {CALL_STATUS_OTHER.map((status) => (
          <DropdownMenuItem key={status} onClick={() => handleSelect(status)}>
            <span className="flex-1">{CALL_STATUS_LABELS[status]}</span>
            {currentStatus === status && <Check className="h-4 w-4 text-indigo-600" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function CallStatusBadge({ status }: { status: CallStatus }) {
  return (
    <Badge variant="outline" className={cn("font-normal", CALL_STATUS_COLORS[status])}>
      {CALL_STATUS_LABELS[status]}
    </Badge>
  );
}