"use client";

import {
  useCallback,
  useEffect,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Package, Stage, TeamMember } from "@/types/database";

interface LeadFiltersProps {
  stages: Stage[];
  packages: Package[];
  teamMembers: TeamMember[];
  formNames: string[];
  totalCount: number;
  filteredCount: number;
}

export function LeadFilters({
  stages,
  packages,
  teamMembers,
  formNames,
  totalCount,
  filteredCount,
}: LeadFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  const [search, setSearch] = useState(searchParams.get("q") ?? "");

  const stage = searchParams.get("stage") ?? "all";
  const pkg = searchParams.get("package") ?? "all";
  const assignee = searchParams.get("assignee") ?? "all";
  const form = searchParams.get("form") ?? "all";

  const hasFilters =
    search ||
    stage !== "all" ||
    pkg !== "all" ||
    assignee !== "all" ||
    form !== "all";

  const updateParams = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (!value || value === "all") params.delete(key);
        else params.set(key, value);
      }
      startTransition(() => {
        router.push(`/leads?${params.toString()}`);
      });
    },
    [router, searchParams]
  );

  useEffect(() => {
    const timeout = setTimeout(() => {
      const current = searchParams.get("q") ?? "";
      if (search !== current) {
        updateParams({ q: search || null });
      }
    }, 350);
    return () => clearTimeout(timeout);
  }, [search, searchParams, updateParams]);

  function clearFilters() {
    setSearch("");
    startTransition(() => router.push("/leads"));
  }

  return (
    <div className="space-y-4 rounded-xl border bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search name, phone, email, company..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-10 pl-9"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-end">
          <SlidersHorizontal className="col-span-2 mb-0 hidden h-4 w-4 text-muted-foreground sm:col-span-1 sm:mb-2.5 sm:block" />

          <FilterField label="Stage" className="min-w-0">
            <Select value={stage} onValueChange={(v) => v && updateParams({ stage: v })}>
              <SelectTrigger className="h-10 w-full min-w-0 sm:w-[140px]">
                <SelectValue>
                  {stage === "all"
                    ? "All stages"
                    : (stages.find((s) => s.id === stage)?.name ?? "Stage")}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All stages</SelectItem>
                {stages.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FilterField>

          <FilterField label="Package" className="min-w-0">
            <Select value={pkg} onValueChange={(v) => v && updateParams({ package: v })}>
              <SelectTrigger className="h-10 w-full min-w-0 sm:w-[140px]">
                <SelectValue>
                  {pkg === "all"
                    ? "All packages"
                    : (packages.find((p) => p.id === pkg)?.name ?? "Package")}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All packages</SelectItem>
                {packages.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FilterField>

          <FilterField label="Assignee" className="min-w-0">
            <Select value={assignee} onValueChange={(v) => v && updateParams({ assignee: v })}>
              <SelectTrigger className="h-10 w-full min-w-0 sm:w-[140px]">
                <SelectValue>
                  {assignee === "all"
                    ? "All assignees"
                    : (teamMembers.find((m) => m.id === assignee)?.full_name ?? "Assignee")}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All assignees</SelectItem>
                {teamMembers.map((m) => (
                  <SelectItem key={m.id} value={m.id}>
                    {m.full_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FilterField>

          {formNames.length > 0 && (
            <FilterField label="Form" className="min-w-0 col-span-2 sm:col-span-1">
              <Select value={form} onValueChange={(v) => v && updateParams({ form: v })}>
                <SelectTrigger className="h-10 w-full min-w-0 sm:w-[160px]">
                  <SelectValue>
                    {form === "all" ? "All forms" : form}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All forms</SelectItem>
                  {formNames.map((name) => (
                    <SelectItem key={name} value={name}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FilterField>
          )}

          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters} className="col-span-2 h-10 sm:col-span-1 sm:mb-0.5">
              <X className="mr-1 h-4 w-4" />
              Clear
            </Button>
          )}
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        Showing <span className="font-medium text-foreground">{filteredCount}</span>
        {filteredCount !== totalCount && (
          <> of <span className="font-medium text-foreground">{totalCount}</span></>
        )}{" "}
        leads
      </p>
    </div>
  );
}

function FilterField({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      {children}
    </div>
  );
}