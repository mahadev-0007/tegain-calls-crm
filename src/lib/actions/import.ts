"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createInitialContactActivity } from "@/lib/activity-rules";
import { extractRowData, type ColumnMapping } from "@/lib/import/custom-fields";
import { parseSpreadsheet, guessColumnMapping } from "@/lib/import/parser";

export async function importLeadsFromFile(
  formData: FormData
): Promise<{
  success: boolean;
  imported: number;
  skipped: number;
  errors: string[];
}> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const file = formData.get("file") as File;
  const mappingJson = formData.get("mapping") as string;

  if (!file || !mappingJson) {
    return { success: false, imported: 0, skipped: 0, errors: ["Missing file or mapping"] };
  }

  const mapping = JSON.parse(mappingJson) as ColumnMapping;
  const buffer = await file.arrayBuffer();
  const parsed = parseSpreadsheet(buffer);

  const { data: newStage } = await supabase
    .from("stages")
    .select("id")
    .eq("slug", "new")
    .single();

  const { data: batch } = await supabase
    .from("import_batches")
    .insert({
      filename: file.name,
      row_count: 0,
      imported_by: user?.id,
    })
    .select()
    .single();

  let imported = 0;
  let skipped = 0;
  const errors: string[] = [];

  for (const row of parsed.rows) {
    const { standard, customFields } = extractRowData(row.data, mapping);

    if (!standard.full_name) {
      skipped++;
      errors.push(`Row ${row.rowIndex}: missing name`);
      continue;
    }

    if (standard.meta_lead_id) {
      const { data: existing } = await supabase
        .from("leads")
        .select("id")
        .eq("meta_lead_id", standard.meta_lead_id)
        .maybeSingle();
      if (existing) {
        skipped++;
        errors.push(`Skipped ${standard.full_name}: already imported (Meta ID)`);
        continue;
      }
    } else if (standard.phone) {
      const { data: existing } = await supabase
        .from("leads")
        .select("id")
        .eq("phone", standard.phone)
        .maybeSingle();
      if (existing) {
        skipped++;
        errors.push(`Skipped ${standard.full_name}: phone already exists`);
        continue;
      }
    }

    const { data: lead, error } = await supabase
      .from("leads")
      .insert({
        full_name: standard.full_name,
        phone: standard.phone || null,
        email: standard.email || null,
        company: standard.company || null,
        city: standard.city || null,
        notes: standard.notes || null,
        source: standard.source || "meta_ads",
        meta_campaign: standard.meta_campaign || null,
        meta_ad_set: standard.meta_ad_set || null,
        form_name: standard.form_name || parsed.sheetName || null,
        meta_lead_id: standard.meta_lead_id || null,
        meta_created_at: standard.meta_created_at || null,
        custom_fields: customFields,
        stage_id: newStage?.id,
        assigned_to: user?.id,
        import_batch_id: batch?.id,
      })
      .select()
      .single();

    if (error) {
      skipped++;
      errors.push(`Failed ${standard.full_name}: ${error.message}`);
      continue;
    }

    await createInitialContactActivity(
      supabase,
      lead.id,
      lead.full_name,
      user?.id,
      "import"
    );

    imported++;
  }

  if (batch?.id) {
    await supabase
      .from("import_batches")
      .update({ row_count: imported })
      .eq("id", batch.id);
  }

  revalidatePath("/");
  revalidatePath("/leads");
  revalidatePath("/import");

  return { success: true, imported, skipped, errors };
}

export async function previewImportFile(formData: FormData) {
  const file = formData.get("file") as File;
  if (!file) return null;

  const buffer = await file.arrayBuffer();
  const parsed = parseSpreadsheet(buffer);
  const suggestedMapping = guessColumnMapping(parsed.headers);
  const customFieldCount = Object.values(suggestedMapping).filter(
    (v) => v === "custom"
  ).length;

  return {
    headers: parsed.headers,
    preview: parsed.rows.slice(0, 5),
    totalRows: parsed.totalRows,
    sheetName: parsed.sheetName,
    suggestedMapping,
    customFieldCount,
  };
}