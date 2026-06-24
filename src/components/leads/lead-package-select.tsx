"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { updateLead } from "@/lib/actions/leads";
import { formatPrice } from "@/lib/format";
import type { Package } from "@/types/database";

interface LeadPackageSelectProps {
  leadId: string;
  currentPackageId: string | null;
  packages: Package[];
}

export function LeadPackageSelect({
  leadId,
  currentPackageId,
  packages,
}: LeadPackageSelectProps) {
  const [isPending, startTransition] = useTransition();
  const value = currentPackageId ?? "none";
  const selected = packages.find((p) => p.id === currentPackageId);

  function handleChange(packageId: string | null) {
    if (!packageId) return;
    const nextId = packageId === "none" ? null : packageId;

    startTransition(async () => {
      try {
        await updateLead(leadId, { package_id: nextId });
        toast.success(
          nextId ? "Interested package updated" : "Package removed from lead"
        );
      } catch {
        toast.error("Failed to update package");
      }
    });
  }

  return (
    <Select
      value={value}
      onValueChange={handleChange}
      disabled={isPending || packages.length === 0}
    >
      <SelectTrigger className="h-10 w-full min-w-0 sm:w-[220px]">
        <SelectValue>
          {selected
            ? `${selected.name} · ${formatPrice(selected.price)}`
            : "Interested package"}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="none">No package</SelectItem>
        {packages.map((pkg) => (
          <SelectItem key={pkg.id} value={pkg.id}>
            {pkg.name} · {formatPrice(pkg.price)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}