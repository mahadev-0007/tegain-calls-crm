"use client";

import Link from "next/link";
import { format } from "date-fns";
import { ArrowRight, MessageCircle, Phone } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { ACTIVITY_TYPE_LABELS, PRIORITY_COLORS } from "@/lib/constants";
import {
  formatPhone,
  formatPrice,
  getDaysOverdue,
  getWhatsAppLink,
} from "@/lib/format";
import type { ActivityWithLead } from "@/types/database";
import { CompleteActivityDialog } from "./complete-activity-dialog";
import { SnoozeMenu } from "./snooze-menu";

interface ActivityCardProps {
  activity: ActivityWithLead;
  isOverdue?: boolean;
  stages: { id: string; name: string }[];
}

export function ActivityCard({ activity, isOverdue, stages }: ActivityCardProps) {
  const lead = activity.lead;
  const whatsappLink = getWhatsAppLink(lead?.phone ?? null);
  const daysOverdue = isOverdue ? getDaysOverdue(activity.due_date) : 0;

  return (
    <Card
      className={cn(
        "overflow-hidden transition-shadow hover:shadow-md",
        isOverdue && "border-red-200/80 bg-gradient-to-r from-red-50/60 to-white"
      )}
    >
      <div className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          {isOverdue && (
            <Badge variant="destructive" className="text-[11px] font-semibold">
              {daysOverdue}d overdue
            </Badge>
          )}
          <Badge className={cn("text-[11px] capitalize", PRIORITY_COLORS[activity.priority])}>
            {activity.priority}
          </Badge>
          <Badge variant="outline" className="text-[11px] font-normal">
            {ACTIVITY_TYPE_LABELS[activity.type]}
          </Badge>
          {activity.due_time && (
            <span className="ml-auto text-xs text-muted-foreground">
              {format(new Date(`2000-01-01T${activity.due_time}`), "h:mm a")}
            </span>
          )}
        </div>

        <div className="mt-3">
          <Link
            href={`/leads/${lead?.id}`}
            className="text-lg font-semibold tracking-tight hover:text-indigo-600"
          >
            {lead?.full_name ?? "Unknown Lead"}
          </Link>
          <p className="mt-0.5 text-sm text-muted-foreground">{activity.title}</p>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
          {lead?.phone && (
            <span className="inline-flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 shrink-0" />
              {formatPhone(lead.phone)}
            </span>
          )}
          {lead?.stage && (
            <Badge
              variant="secondary"
              className="font-normal"
              style={{
                backgroundColor: `${lead.stage.color}18`,
                color: lead.stage.color,
                borderColor: `${lead.stage.color}30`,
              }}
            >
              {lead.stage.name}
            </Badge>
          )}
          {lead?.package && (
            <span className="text-xs">
              {lead.package.name} · {formatPrice(lead.package.price)}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2 border-t bg-slate-50/70 px-4 py-3 sm:px-5">
        <CompleteActivityDialog activity={activity} stages={stages} />

        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
          {whatsappLink && (
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                buttonVariants({ size: "sm", variant: "outline" }),
                "w-full justify-center gap-1.5 border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-50 sm:w-auto"
              )}
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </a>
          )}
          <SnoozeMenu activityId={activity.id} />
          <Link
            href={`/leads/${lead?.id}`}
            className={cn(
              buttonVariants({ size: "sm", variant: "ghost" }),
              "w-full justify-center gap-1 text-muted-foreground sm:w-auto"
            )}
          >
            View
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </Card>
  );
}