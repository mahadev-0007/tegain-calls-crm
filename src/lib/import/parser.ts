import * as XLSX from "xlsx";
import type { LEAD_FIELD_OPTIONS } from "@/lib/constants";
import type { ColumnMapping } from "@/lib/import/custom-fields";

export type LeadField = (typeof LEAD_FIELD_OPTIONS)[number]["value"];

export interface ParsedRow {
  rowIndex: number;
  data: Record<string, string>;
}

export interface ParseResult {
  headers: string[];
  rows: ParsedRow[];
  totalRows: number;
  sheetName: string;
}

export function parseSpreadsheet(buffer: ArrayBuffer): ParseResult {
  const workbook = XLSX.read(buffer, { type: "array" });
  const sheetName =
    workbook.SheetNames.find((n) => {
      const sheet = workbook.Sheets[n];
      const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });
      return rows.length > 0;
    }) ?? workbook.SheetNames[0];

  const sheet = workbook.Sheets[sheetName];
  const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: "",
  });

  const headers =
    json.length > 0
      ? Object.keys(json[0])
      : (XLSX.utils.sheet_to_json<string[]>(sheet, { header: 1 })[0] as string[]) ?? [];

  const rows: ParsedRow[] = json.map((row, index) => ({
    rowIndex: index + 2,
    data: Object.fromEntries(
      Object.entries(row).map(([key, value]) => [key, String(value ?? "").trim()])
    ),
  }));

  return {
    headers: headers.map(String),
    rows: rows.filter((r) =>
      Object.values(r.data).some((v) => v && v.length > 0)
    ),
    totalRows: rows.length,
    sheetName,
  };
}

export function guessColumnMapping(headers: string[]): ColumnMapping {
  const mapping: ColumnMapping = {};
  const patterns: [RegExp, LeadField | "skip"][] = [
    [/^id$/i, "meta_lead_id"],
    [/^full_?name$/i, "full_name"],
    [/^name$/i, "full_name"],
    [/phone|mobile|whatsapp/i, "phone"],
    [/email|e-mail/i, "email"],
    [/company_?name|^company$/i, "company"],
    [/city|location/i, "city"],
    [/^campaign_?name$/i, "meta_campaign"],
    [/^adset_?name$/i, "meta_ad_set"],
    [/^form_?name$/i, "form_name"],
    [/^platform$/i, "source"],
    [/note|comment/i, "notes"],
    [/^created_?time$|^lead_?created_?at$|^submitted_?at$/i, "meta_created_at"],
    [/^ad_?id$|^adset_?id$|^campaign_?id$|^form_?id$/i, "skip"],
    [/^ad_?name$|^is_organic$|^lead_?status$/i, "skip"],
  ];

  for (const header of headers) {
    let matched: LeadField | "skip" | "custom" = "custom";

    for (const [pattern, field] of patterns) {
      if (pattern.test(header)) {
        matched = field;
        break;
      }
    }

    mapping[header] = matched;
  }

  return mapping;
}

export function countCustomFieldColumns(mapping: ColumnMapping): number {
  return Object.values(mapping).filter((v) => v === "custom").length;
}