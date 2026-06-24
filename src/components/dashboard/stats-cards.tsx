import { AlertCircle, Calendar, Users, Clock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface StatsCardsProps {
  overdueCount: number;
  todayCount: number;
  totalLeads: number;
  staleCount: number;
}

export function StatsCards({
  overdueCount,
  todayCount,
  totalLeads,
  staleCount,
}: StatsCardsProps) {
  const stats = [
    {
      label: "Overdue",
      value: overdueCount,
      icon: AlertCircle,
      color: "text-red-600 bg-red-50",
    },
    {
      label: "Due Today",
      value: todayCount,
      icon: Calendar,
      color: "text-amber-600 bg-amber-50",
    },
    {
      label: "Total Leads",
      value: totalLeads,
      icon: Users,
      color: "text-indigo-600 bg-indigo-50",
    },
    {
      label: "Needs Attention",
      value: staleCount,
      icon: Clock,
      color: "text-orange-600 bg-orange-50",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <Card key={stat.label} className="border-0 shadow-sm">
            <CardContent className="flex items-center gap-3 p-3 sm:gap-4 sm:p-4">
              <div className={`shrink-0 rounded-lg p-2 sm:p-2.5 ${stat.color}`}>
                <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xl font-bold sm:text-2xl">{stat.value}</p>
                <p className="truncate text-[11px] text-muted-foreground sm:text-xs">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}