"use client";

import { useState, useTransition } from "react";
import { Plus } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import { PackageSelectOptions } from "@/components/leads/package-select-options";
import { createLead } from "@/lib/actions/leads";
import { formatPrice } from "@/lib/format";
import type { Package, TeamMember } from "@/types/database";

interface AddLeadDialogProps {
  packages: Package[];
  teamMembers: TeamMember[];
}

export function AddLeadDialog({ packages, teamMembers }: AddLeadDialogProps) {
  const [open, setOpen] = useState(false);
  const [packageId, setPackageId] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);

    startTransition(async () => {
      try {
        await createLead({
          full_name: form.get("full_name") as string,
          phone: (form.get("phone") as string) || undefined,
          email: (form.get("email") as string) || undefined,
          company: (form.get("company") as string) || undefined,
          city: (form.get("city") as string) || undefined,
          notes: (form.get("notes") as string) || undefined,
          package_id: packageId || undefined,
          assigned_to: assignedTo || undefined,
        });
        toast.success("Lead created with initial follow-up activity");
        setOpen(false);
      } catch {
        toast.error("Failed to create lead");
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/80">
        <Plus className="h-4 w-4" />
        Add Lead
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Lead</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="full_name">Full Name *</Label>
            <Input id="full_name" name="full_name" required />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" name="phone" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="company">Company</Label>
              <Input id="company" name="company" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="city">City</Label>
              <Input id="city" name="city" />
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
                            : "Select package";
                        })()
                      : "Select package"}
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
                  <SelectValue placeholder="Assign to" />
                </SelectTrigger>
                <SelectContent>
                  {teamMembers.map((m) => (
                    <SelectItem key={m.id} value={m.id}>
                      {m.full_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" name="notes" rows={2} />
          </div>
          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? "Creating..." : "Create Lead"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}