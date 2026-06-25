import Link from "next/link";
import { ArrowLeft, MessageCircle, Phone } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ActivityTimeline } from "@/components/leads/activity-timeline";
import { AddActivityDialog } from "@/components/leads/add-activity-dialog";
import { CallStatusBadge, CallStatusButton } from "@/components/leads/call-status-button";
import { CustomFieldsCard } from "@/components/leads/custom-fields-card";
import {
  DemoSessionStatusBadge,
  DemoSessionStatusSelect,
} from "@/components/leads/demo-session-status-select";
import { EditLeadDialog } from "@/components/leads/edit-lead-dialog";
import { LeadNotesEditor } from "@/components/leads/lead-notes-editor";
import { LeadPackageSelect } from "@/components/leads/lead-package-select";
import { LeadStageSelect } from "@/components/leads/lead-stage-select";
import { getLeadById } from "@/lib/queries/leads";
import { getPackages, getStages, getTeamMembers } from "@/lib/queries/reference";
import {
  formatDateTime,
  formatPhone,
  formatPrice,
  formatRelativeDate,
  getLeadCreatedAt,
  getWhatsAppLink,
} from "@/lib/format";
import { notFound } from "next/navigation";

export default async function LeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let lead;
  try {
    lead = await getLeadById(id);
  } catch {
    notFound();
  }

  const [stages, packages, teamMembers] = await Promise.all([
    getStages(),
    getPackages(),
    getTeamMembers(),
  ]);
  const whatsappLink = getWhatsAppLink(lead.phone);
  const activities = lead.activities ?? [];
  const pendingCount = activities.filter((a) => a.status === "pending").length;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link
          href="/leads"
          className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
        >
          <ArrowLeft className="mr-1 h-4 w-4" />
          Back
        </Link>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="flex-1 space-y-6">
          <Card>
            <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <CardTitle className="text-xl">{lead.full_name}</CardTitle>
                {lead.company && (
                  <p className="text-sm text-muted-foreground">{lead.company}</p>
                )}
              </div>
              <div className="grid w-full grid-cols-1 gap-2 sm:w-auto sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center lg:justify-end">
                <EditLeadDialog
                  lead={lead}
                  packages={packages}
                  teamMembers={teamMembers}
                />
                <LeadPackageSelect
                  leadId={lead.id}
                  currentPackageId={lead.package_id}
                  packages={packages}
                />
                <DemoSessionStatusSelect
                  leadId={lead.id}
                  currentStatus={lead.demo_session_status ?? "not_attended"}
                />
                <LeadStageSelect
                  leadId={lead.id}
                  currentStageId={lead.stage_id}
                  stages={stages}
                />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                <div>
                  <p className="text-muted-foreground">Phone</p>
                  <p className="font-medium">{formatPhone(lead.phone)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Email</p>
                  <p className="font-medium">{lead.email ?? "—"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">City</p>
                  <p className="font-medium">{lead.city ?? "—"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Source</p>
                  <p className="font-medium">{lead.source}</p>
                </div>
                {lead.meta_campaign && (
                  <div>
                    <p className="text-muted-foreground">Campaign</p>
                    <p className="font-medium">{lead.meta_campaign}</p>
                  </div>
                )}
                {lead.meta_ad_set && (
                  <div>
                    <p className="text-muted-foreground">Ad Set</p>
                    <p className="font-medium">{lead.meta_ad_set}</p>
                  </div>
                )}
                <div>
                  <p className="text-muted-foreground">Interested Package</p>
                  <p className="font-medium">
                    {lead.package
                      ? `${lead.package.name} (${formatPrice(lead.package.price)})`
                      : "Not assigned"}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Assigned To</p>
                  <p className="font-medium">
                    {lead.assigned_member?.full_name ?? "Unassigned"}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Lead Created</p>
                  <p className="font-medium">
                    {formatDateTime(getLeadCreatedAt(lead))}
                  </p>
                  {lead.meta_created_at && (
                    <p className="text-xs text-muted-foreground">From Meta form</p>
                  )}
                </div>
                <div>
                  <p className="text-muted-foreground">Last Contact</p>
                  <p className="font-medium">
                    {lead.last_contacted_at
                      ? formatRelativeDate(lead.last_contacted_at)
                      : "Never"}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Call Status</p>
                  <div className="mt-1">
                    {lead.call_status ? (
                      <CallStatusBadge status={lead.call_status} />
                    ) : (
                      <span className="font-medium text-slate-400">Not logged</span>
                    )}
                  </div>
                </div>
                <div>
                  <p className="text-muted-foreground">Demo Session</p>
                  <div className="mt-1">
                    <DemoSessionStatusBadge
                      status={lead.demo_session_status ?? "not_attended"}
                    />
                  </div>
                </div>
              </div>

              <Separator />
              <LeadNotesEditor leadId={lead.id} initialNotes={lead.notes} />

              <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                <CallStatusButton
                  leadId={lead.id}
                  currentStatus={lead.call_status}
                />
                {lead.phone && (
                  <a
                    href={`tel:${lead.phone.replace(/\D/g, "")}`}
                    className={cn(
                      buttonVariants({ variant: "outline" }),
                      "h-10 w-full justify-center sm:w-auto"
                    )}
                  >
                    <Phone className="mr-2 h-4 w-4" />
                    Call {formatPhone(lead.phone)}
                  </a>
                )}
                {whatsappLink && (
                  <a
                    href={whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      buttonVariants({ variant: "outline" }),
                      "h-10 w-full justify-center border-emerald-200 text-emerald-700 hover:bg-emerald-50 sm:w-auto"
                    )}
                  >
                    <MessageCircle className="mr-2 h-4 w-4" />
                    WhatsApp
                  </a>
                )}
              </div>
            </CardContent>
          </Card>

          <CustomFieldsCard
            customFields={(lead.custom_fields as Record<string, string>) ?? {}}
            formName={lead.form_name}
          />

          <Card>
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle className="text-base">
                Activity Timeline
                {pendingCount > 0 && (
                  <Badge variant="secondary" className="ml-2">
                    {pendingCount} pending
                  </Badge>
                )}
              </CardTitle>
              <AddActivityDialog leadId={lead.id} leadName={lead.full_name} />
            </CardHeader>
            <CardContent>
              <ActivityTimeline activities={activities} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}