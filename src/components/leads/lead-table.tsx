"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Building2,
  MessageCircle,
  Phone,
  User,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CallStatusBadge, CallStatusButton } from "@/components/leads/call-status-button";
import { DemoSessionStatusSelect } from "@/components/leads/demo-session-status-select";
import { cn } from "@/lib/utils";
import {
  formatDate,
  formatPhone,
  formatRelativeDate,
  getLeadCreatedAt,
  getWhatsAppLink,
} from "@/lib/format";
import type { LeadWithRelations } from "@/types/database";

interface LeadTableProps {
  leads: LeadWithRelations[];
  hasFilters?: boolean;
}

function LeadAvatar({ name }: { name: string }) {
  const initial = name.charAt(0).toUpperCase();
  const colors = [
    "bg-indigo-100 text-indigo-700",
    "bg-emerald-100 text-emerald-700",
    "bg-amber-100 text-amber-700",
    "bg-rose-100 text-rose-700",
    "bg-sky-100 text-sky-700",
  ];
  const color = colors[name.charCodeAt(0) % colors.length];

  return (
    <div
      className={cn(
        "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold",
        color
      )}
    >
      {initial}
    </div>
  );
}

export function LeadTable({ leads, hasFilters }: LeadTableProps) {
  const router = useRouter();

  if (leads.length === 0) {
    return (
      <div className="rounded-xl border border-dashed bg-white py-16 text-center">
        <User className="mx-auto mb-3 h-10 w-10 text-muted-foreground/40" />
        <p className="font-medium">
          {hasFilters ? "No leads match your filters" : "No leads yet"}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {hasFilters
            ? "Try adjusting search or filters"
            : "Import a spreadsheet or add a lead manually"}
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-3 md:hidden">
        {leads.map((lead) => {
          const whatsapp = getWhatsAppLink(lead.phone);
          const neverContacted = !lead.last_contacted_at;

          return (
            <div
              key={lead.id}
              onClick={() => router.push(`/leads/${lead.id}`)}
              className="cursor-pointer rounded-xl border bg-white p-4 shadow-sm transition-colors active:bg-indigo-50/40"
            >
              <div className="flex items-start gap-3">
                <LeadAvatar name={lead.full_name} />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{lead.full_name}</p>
                  {lead.company && (
                    <p className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Building2 className="h-3 w-3 shrink-0" />
                      <span className="truncate">{lead.company}</span>
                    </p>
                  )}
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {lead.stage && (
                      <Badge
                        variant="secondary"
                        className="font-normal"
                        style={{
                          backgroundColor: `${lead.stage.color}18`,
                          color: lead.stage.color,
                        }}
                      >
                        {lead.stage.name}
                      </Badge>
                    )}
                    {lead.call_status && (
                      <CallStatusBadge status={lead.call_status} />
                    )}
                    <DemoSessionStatusSelect
                      leadId={lead.id}
                      currentStatus={lead.demo_session_status ?? "not_attended"}
                      compact
                    />
                    {neverContacted && !lead.call_status && (
                      <Badge
                        variant="outline"
                        className="border-amber-200 bg-amber-50 text-amber-700"
                      >
                        Never contacted
                      </Badge>
                    )}
                  </div>
                </div>
                <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground" />
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <CallStatusButton
                  leadId={lead.id}
                  currentStatus={lead.call_status}
                />
                <DemoSessionStatusSelect
                  leadId={lead.id}
                  currentStatus={lead.demo_session_status ?? "not_attended"}
                />
              </div>

              <div className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 shrink-0" />
                    {formatPhone(lead.phone)}
                  </span>
                  {whatsapp && (
                    <a
                      href={whatsapp}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="rounded-md p-1 text-emerald-600 hover:bg-emerald-50"
                    >
                      <MessageCircle className="h-4 w-4" />
                    </a>
                  )}
                </div>
                {lead.package && <p>Package: {lead.package.name}</p>}
                {lead.assigned_member && (
                  <p>Assigned: {lead.assigned_member.full_name}</p>
                )}
                <p>Created: {formatRelativeDate(getLeadCreatedAt(lead))}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="hidden overflow-hidden rounded-xl border bg-white shadow-sm md:block">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1100px] border-collapse text-sm">
          <thead>
            <tr className="border-b bg-slate-50/80 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
              <th className="px-4 py-3 font-medium">Lead</th>
              <th className="px-4 py-3 font-medium">Contact</th>
              <th className="px-4 py-3 font-medium">Stage</th>
              <th className="px-4 py-3 font-medium">Package</th>
              <th className="px-4 py-3 font-medium">Form / Campaign</th>
              <th className="px-4 py-3 font-medium">Assigned</th>
              <th className="px-4 py-3 font-medium">Created</th>
              <th className="w-28 px-4 py-3 font-medium">Call Status</th>
              <th className="w-32 px-4 py-3 font-medium">Demo</th>
              <th className="px-4 py-3 font-medium">Last Contact</th>
              <th className="px-4 py-3 font-medium w-24" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {leads.map((lead) => {
              const whatsapp = getWhatsAppLink(lead.phone);
              const neverContacted = !lead.last_contacted_at;

              return (
                <tr
                  key={lead.id}
                  onClick={() => router.push(`/leads/${lead.id}`)}
                  className="group cursor-pointer transition-colors hover:bg-indigo-50/40"
                >
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <LeadAvatar name={lead.full_name} />
                      <div className="min-w-0">
                        <p className="font-semibold text-foreground group-hover:text-indigo-700">
                          {lead.full_name}
                        </p>
                        {lead.company && (
                          <p className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Building2 className="h-3 w-3" />
                            {lead.company}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">{formatPhone(lead.phone)}</span>
                      {whatsapp && (
                        <a
                          href={whatsapp}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="rounded-md p-1 text-emerald-600 hover:bg-emerald-50"
                          title="WhatsApp"
                        >
                          <MessageCircle className="h-4 w-4" />
                        </a>
                      )}
                    </div>
                  </td>

                  <td className="px-4 py-3.5">
                    {lead.stage ? (
                      <Badge
                        variant="secondary"
                        className="font-normal"
                        style={{
                          backgroundColor: `${lead.stage.color}18`,
                          color: lead.stage.color,
                        }}
                      >
                        {lead.stage.name}
                      </Badge>
                    ) : (
                      "—"
                    )}
                  </td>

                  <td className="px-4 py-3.5 text-muted-foreground">
                    {lead.package?.name ?? (
                      <span className="text-slate-300">—</span>
                    )}
                  </td>

                  <td className="px-4 py-3.5">
                    <div className="max-w-[160px]">
                      {lead.form_name && (
                        <p className="truncate text-xs font-medium">{lead.form_name}</p>
                      )}
                      {lead.meta_campaign && (
                        <p className="truncate text-xs text-muted-foreground">
                          {lead.meta_campaign}
                        </p>
                      )}
                      {!lead.form_name && !lead.meta_campaign && (
                        <span className="text-slate-300">—</span>
                      )}
                    </div>
                  </td>

                  <td className="px-4 py-3.5 text-muted-foreground">
                    {lead.assigned_member?.full_name ?? (
                      <span className="text-slate-300">Unassigned</span>
                    )}
                  </td>

                  <td className="px-4 py-3.5">
                    <p className="text-muted-foreground">
                      {formatRelativeDate(getLeadCreatedAt(lead))}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {formatDate(getLeadCreatedAt(lead))}
                    </p>
                  </td>

                  <td
                    className="w-28 px-4 py-3.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <CallStatusButton
                      leadId={lead.id}
                      currentStatus={lead.call_status}
                      compact
                    />
                  </td>

                  <td
                    className="w-32 px-4 py-3.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <DemoSessionStatusSelect
                      leadId={lead.id}
                      currentStatus={lead.demo_session_status ?? "not_attended"}
                      compact
                    />
                  </td>

                  <td className="px-4 py-3.5">
                    {neverContacted ? (
                      <Badge
                        variant="outline"
                        className="border-amber-200 bg-amber-50 text-amber-700"
                      >
                        Never
                      </Badge>
                    ) : (
                      <span className="text-muted-foreground">
                        {formatRelativeDate(lead.last_contacted_at!)}
                      </span>
                    )}
                  </td>

                  <td className="px-4 py-3.5">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="opacity-0 transition-opacity group-hover:opacity-100"
                      onClick={(e) => {
                        e.stopPropagation();
                        router.push(`/leads/${lead.id}`);
                      }}
                    >
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
    </>
  );
}