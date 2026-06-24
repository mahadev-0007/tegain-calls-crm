import { Badge } from "@/components/ui/badge";
import { ACTIVITY_TYPE_LABELS, PRIORITY_COLORS } from "@/lib/constants";
import { formatDate, formatDateTime } from "@/lib/format";
import type { Activity } from "@/types/database";
import { CheckCircle2, Circle, XCircle, Clock } from "lucide-react";

interface ActivityTimelineProps {
  activities: Activity[];
}

const statusIcons = {
  completed: CheckCircle2,
  pending: Circle,
  cancelled: XCircle,
  snoozed: Clock,
};

const statusColors = {
  completed: "text-emerald-500",
  pending: "text-amber-500",
  cancelled: "text-slate-400",
  snoozed: "text-blue-500",
};

export function ActivityTimeline({ activities }: ActivityTimelineProps) {
  if (activities.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        No activities yet. Schedule the first follow-up.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {activities.map((activity, index) => {
        const Icon = statusIcons[activity.status];
        const isLast = index === activities.length - 1;

        return (
          <div key={activity.id} className="flex gap-4">
            <div className="flex flex-col items-center">
              <Icon className={`h-5 w-5 ${statusColors[activity.status]}`} />
              {!isLast && <div className="mt-1 w-px flex-1 bg-border" />}
            </div>
            <div className="flex-1 pb-4">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-medium">{activity.title}</p>
                <Badge variant="outline" className="text-xs">
                  {ACTIVITY_TYPE_LABELS[activity.type]}
                </Badge>
                {activity.status === "pending" && (
                  <Badge className={`text-xs ${PRIORITY_COLORS[activity.priority]}`}>
                    {activity.priority}
                  </Badge>
                )}
              </div>
              {activity.description && (
                <p className="mt-1 text-sm text-muted-foreground whitespace-pre-wrap">
                  {activity.description}
                </p>
              )}
              <p className="mt-1 text-xs text-muted-foreground">
                {activity.status === "completed" && activity.completed_at
                  ? `Completed ${formatDateTime(activity.completed_at)}`
                  : `Due ${formatDate(activity.due_date)}`}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}