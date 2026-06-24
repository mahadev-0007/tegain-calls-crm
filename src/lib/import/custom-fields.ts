import type { LeadField } from "@/lib/import/parser";

/** Columns we store in dedicated lead columns (not custom_fields). */
export const STANDARD_MAPPED_FIELDS = new Set<LeadField>([
  "full_name",
  "phone",
  "email",
  "company",
  "city",
  "notes",
  "meta_campaign",
  "meta_ad_set",
  "source",
  "form_name",
  "meta_lead_id",
  "meta_created_at",
]);

export type ColumnMapping = Record<string, LeadField | "skip" | "custom">;

export function humanizeFieldKey(key: string): string {
  return key
    .replace(/_/g, " ")
    .replace(/\?/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function parseMetaCreatedAt(raw: string | undefined): string | undefined {
  if (!raw?.trim()) return undefined;
  const parsed = new Date(raw.trim());
  if (Number.isNaN(parsed.getTime())) return undefined;
  return parsed.toISOString();
}

export function normalizePhone(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  let phone = raw.trim();
  if (phone.startsWith("p:")) phone = phone.slice(2);
  if (phone.startsWith("+")) return phone;
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return `+${digits}`;
  return phone;
}

export function extractRowData(
  rowData: Record<string, string>,
  mapping: ColumnMapping
): {
  standard: Partial<Record<LeadField, string>>;
  customFields: Record<string, string>;
} {
  const standard: Partial<Record<LeadField, string>> = {};
  const customFields: Record<string, string> = {};

  for (const [column, rawValue] of Object.entries(rowData)) {
    const value = rawValue?.trim();
    if (!value) continue;

    const target = mapping[column] ?? "custom";

    if (target === "skip") continue;

    if (target === "custom" || !STANDARD_MAPPED_FIELDS.has(target as LeadField)) {
      customFields[humanizeFieldKey(column)] = value;
      continue;
    }

    standard[target as LeadField] = value;
  }

  if (standard.phone) {
    standard.phone = normalizePhone(standard.phone) ?? standard.phone;
  }

  if (standard.meta_created_at) {
    const parsed = parseMetaCreatedAt(standard.meta_created_at);
    if (parsed) standard.meta_created_at = parsed;
    else delete standard.meta_created_at;
  }

  return { standard, customFields };
}