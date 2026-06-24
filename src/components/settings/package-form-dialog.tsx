"use client";

import { useState, useTransition } from "react";
import { Plus, Pencil } from "lucide-react";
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
import { createPackage, updatePackage } from "@/lib/actions/packages";
import { formatPrice } from "@/lib/format";
import type { Package } from "@/types/database";

interface PackageFormDialogProps {
  mode: "create" | "edit";
  pkg?: Package;
}

export function PackageFormDialog({ mode, pkg }: PackageFormDialogProps) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const name = form.get("name") as string;
    const price = Number(form.get("price"));

    startTransition(async () => {
      try {
        if (mode === "create") {
          await createPackage({ name, price });
          toast.success("Package created");
        } else if (pkg) {
          await updatePackage(pkg.id, { name, price });
          toast.success("Package updated");
        }
        setOpen(false);
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Failed to save package"
        );
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        className={
          mode === "create"
            ? "inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/80"
            : "inline-flex h-8 items-center gap-1 rounded-lg border border-input bg-background px-2.5 text-sm font-medium hover:bg-accent hover:text-accent-foreground"
        }
      >
        {mode === "create" ? (
          <>
            <Plus className="h-4 w-4" />
            Add Package
          </>
        ) : (
          <>
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Add Pricing Package" : "Edit Package"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="package_name">Package Name *</Label>
            <Input
              id="package_name"
              name="name"
              placeholder="e.g. Growth Pack"
              defaultValue={pkg?.name ?? ""}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="package_price">Price (INR) *</Label>
            <Input
              id="package_price"
              name="price"
              type="number"
              min={1}
              step={1}
              placeholder="e.g. 12499"
              defaultValue={pkg?.price ?? ""}
              required
            />
            {pkg && (
              <p className="text-xs text-muted-foreground">
                Current: {formatPrice(pkg.price)}
              </p>
            )}
          </div>
          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending
              ? "Saving..."
              : mode === "create"
                ? "Create Package"
                : "Save Changes"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}