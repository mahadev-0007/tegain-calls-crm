"use client";

import { useEffect, useState, useTransition } from "react";
import { Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { updateLead } from "@/lib/actions/leads";

interface LeadNotesEditorProps {
  leadId: string;
  initialNotes: string | null;
}

export function LeadNotesEditor({ leadId, initialNotes }: LeadNotesEditorProps) {
  const [notes, setNotes] = useState(initialNotes ?? "");
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setNotes(initialNotes ?? "");
  }, [initialNotes]);

  const isDirty = notes !== (initialNotes ?? "");

  function handleSave() {
    startTransition(async () => {
      try {
        await updateLead(leadId, { notes: notes.trim() || null });
        toast.success("Notes saved");
      } catch {
        toast.error("Failed to save notes");
      }
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-muted-foreground">Notes</p>
        {isDirty && (
          <span className="text-xs text-amber-600">Unsaved changes</span>
        )}
      </div>
      <Textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Add context, preferences, follow-up details..."
        rows={4}
        className="resize-y bg-slate-50/50"
      />
      <div className="flex justify-end">
        <Button
          type="button"
          size="sm"
          onClick={handleSave}
          disabled={isPending || !isDirty}
        >
          <Save className="mr-1.5 h-3.5 w-3.5" />
          {isPending ? "Saving..." : "Save Notes"}
        </Button>
      </div>
    </div>
  );
}