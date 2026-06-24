"use client";

import { useState, useTransition } from "react";
import { Pencil } from "lucide-react";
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
import { PackageSelectOptions } from "@/components/leads/package-select-options";
import { updateLead } from "@/lib/actions/leads";
import { formatPrice } from "@/lib/format";
import type { LeadWithRelations, Package, TeamMember } from "@/types/database";

interface EditLeadDialogProps {
  lead: LeadWithRelations;
  packages: Package[];
  teamMembers: TeamMember[];
}

export function EditLeadDialog({
  lead,
  packages,
  teamMembers,
}: EditLeadDialogProps) {
  const [open, setOpen] = useState(false);
  const [packageId, setPackageId] = useState(lead.package_id ?? "");
  const [assignedTo, setAssignedTo] = useState(lead.assigned_to ?? "");
  const [isPending, startTransition] = useTransition();

  function handleOpenChange(next: boolean) {
    if (next) {
      setPackageId(lead.package_id ?? "");
      setAssignedTo(lead.assigned_to ?? "");
    }
    setOpen(next);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);

    startTransition(async () => {
      try {
        await updateLead(lead.id, {
          full_name: form.get("full_name") as string,
          phone: (form.get("phone") as string) || null,
          email: (form.get("email") as string) || null,
          company: (form.get("company") as string) || null,
          city: (form.get("city") as string) || null,
          package_id: packageId || null,
          assigned_to: assignedTo || null,
        });
        toast.success("Lead information updated");
        setOpen(false);
      } catch {
        toast.error("Failed to update lead");
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-input bg-background px-2.5 text-sm font-medium hover:bg-accent hover:text-accent-foreground sm:h-8 sm:w-auto">
        <Pencil className="h-3.5 w-3.5" />
        Edit Lead
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Lead Information</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="edit_full_name">Full Name *</Label>
            <Input
              id="edit_full_name"
              name="full_name"
              defaultValue={lead.full_name}
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="edit_phone">Phone</Label>
              <Input
                id="edit_phone"
                name="phone"
                defaultValue={lead.phone ?? ""}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit_email">Email</Label>
              <Input
                id="edit_email"
                name="email"
                type="email"
                defaultValue={lead.email ?? ""}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="edit_company">Company</Label>
              <Input
                id="edit_company"
                name="company"
                defaultValue={lead.company ?? ""}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit_city">City</Label>
              <Input
                id="edit_city"
                name="city"
                defaultValue={lead.city ?? ""}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Interested Package</Label>
              <Select value={packageId} onValueChange={(v) => setPackageId(v ?? "")}>
                <SelectTrigger>
                  <SelectValue placeholder="Select package">
                    {packageId
                      ? (() => {
                          const pkg = packages.find((p) => p.id === packageId);
                          return pkg
                            ? `${pkg.name} · ${formatPrice(pkg.price)}`
                            : "No package";
                        })()
                      : "No package"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <PackageSelectOptions packages={packages} includeEmpty />
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Assign To</Label>
              <Select value={assignedTo} onValueChange={(v) => setAssignedTo(v ?? "")}>
                <SelectTrigger>
                  <SelectValue placeholder="Assign to">
                    {assignedTo
                      ? (teamMembers.find((m) => m.id === assignedTo)?.full_name ??
                        "Assignee")
                      : "Unassigned"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Unassigned</SelectItem>
                  {teamMembers.map((m) => (
                    <SelectItem key={m.id} value={m.id}>
                      {m.full_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? "Saving..." : "Save Changes"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}