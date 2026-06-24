"use client";

import { useTransition } from "react";
import { IndianRupee, Package as PackageIcon } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PackageFormDialog } from "@/components/settings/package-form-dialog";
import { togglePackageActive } from "@/lib/actions/packages";
import { formatPrice } from "@/lib/format";
import type { Package } from "@/types/database";

interface PackagesManagerProps {
  packages: Package[];
}

export function PackagesManager({ packages }: PackagesManagerProps) {
  const [isPending, startTransition] = useTransition();

  function handleToggle(id: string, nextActive: boolean) {
    startTransition(async () => {
      try {
        await togglePackageActive(id, nextActive);
        toast.success(nextActive ? "Package activated" : "Package deactivated");
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Failed to update package"
        );
      }
    });
  }

  return (
    <Card>
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="text-base">Pricing Packages</CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage packages and assign them to leads as their interested plan
          </p>
        </div>
        <PackageFormDialog mode="create" />
      </CardHeader>
      <CardContent>
        {packages.length === 0 ? (
          <div className="rounded-xl border border-dashed py-12 text-center">
            <PackageIcon className="mx-auto mb-3 h-10 w-10 text-muted-foreground/40" />
            <p className="font-medium">No packages yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Add your first pricing package to assign on leads
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {packages.map((pkg) => (
              <div
                key={pkg.id}
                className="flex flex-col gap-3 rounded-xl border bg-slate-50/40 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
                    <IndianRupee className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold">{pkg.name}</p>
                      <Badge variant={pkg.is_active ? "default" : "secondary"}>
                        {pkg.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <p className="text-sm font-medium text-indigo-700">
                      {formatPrice(pkg.price)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 sm:shrink-0">
                  <PackageFormDialog mode="edit" pkg={pkg} />
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={isPending}
                    onClick={() => handleToggle(pkg.id, !pkg.is_active)}
                  >
                    {pkg.is_active ? "Deactivate" : "Activate"}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
        <p className="mt-4 text-xs text-muted-foreground">
          Inactive packages stay on existing leads but won&apos;t appear in new
          assignments.
        </p>
      </CardContent>
    </Card>
  );
}