import { ActivityCard } from "./activity-card";
import type { ActivityWithLead } from "@/types/database";
import { cn } from "@/lib/utils";

interface FollowUpListProps {
  overdue: ActivityWithLead[];
  today: ActivityWithLead[];
  upcoming: ActivityWithLead[];
  stages: { id: string; name: string }[];
}

function Section({
  title,
  count,
  activities,
  isOverdue,
  stages,
  accent,
}: {
  title: string;
  count: number;
  activities: ActivityWithLead[];
  isOverdue?: boolean;
  stages: { id: string; name: string }[];
  accent: string;
}) {
  if (activities.length === 0) return null;

  return (
    <section className="space-y-4">
      <div className="flex items-center gap-3">
        <div className={cn("h-2 w-2 rounded-full", accent)} />
        <h2 className="text-sm font-semibold text-foreground">
          {title}
          <span className="ml-2 font-normal text-muted-foreground">({count})</span>
        </h2>
      </div>
      <div className="grid gap-3">
        {activities.map((activity) => (
          <ActivityCard
            key={activity.id}
            activity={activity}
            isOverdue={isOverdue}
            stages={stages}
          />
        ))}
      </div>
    </section>
  );
}

export function FollowUpList({
  overdue,
  today,
  upcoming,
  stages,
}: FollowUpListProps) {
  const total = overdue.length + today.length + upcoming.length;

  if (total === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-16 text-center">
        <p className="text-lg font-medium">All caught up!</p>
        <p className="mt-1 text-sm text-muted-foreground">
          No follow-ups due today. Import leads or add activities to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <Section
        title="Overdue"
        count={overdue.length}
        activities={overdue}
        isOverdue
        stages={stages}
        accent="bg-red-500"
      />
      <Section
        title="Due Today"
        count={today.length}
        activities={today}
        stages={stages}
        accent="bg-amber-500"
      />
      <Section
        title="Upcoming Tomorrow"
        count={upcoming.length}
        activities={upcoming}
        stages={stages}
        accent="bg-blue-400"
      />
    </div>
  );
}