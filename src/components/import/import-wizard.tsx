"use client";

import { useCallback, useRef, useState, useTransition } from "react";
import { Upload, FileSpreadsheet, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { importLeadsFromFile, previewImportFile } from "@/lib/actions/import";
import { LEAD_FIELD_OPTIONS } from "@/lib/constants";
import type { ColumnMapping } from "@/lib/import/custom-fields";

type PreviewData = Awaited<ReturnType<typeof previewImportFile>>;

export function ImportWizard() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<PreviewData>(null);
  const [mapping, setMapping] = useState<ColumnMapping>({});
  const [result, setResult] = useState<{
    imported: number;
    skipped: number;
    errors: string[];
  } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isPending, startTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback((selected: File) => {
    const validTypes = [
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-excel",
      "text/csv",
    ];
    const ext = selected.name.split(".").pop()?.toLowerCase();
    const isValid =
      validTypes.includes(selected.type) ||
      ext === "xlsx" ||
      ext === "xls" ||
      ext === "csv";

    if (!isValid) {
      toast.error("Please upload a .xlsx, .xls, or .csv file");
      return;
    }

    setFile(selected);
    setResult(null);

    const formData = new FormData();
    formData.append("file", selected);

    startTransition(async () => {
      try {
        const data = await previewImportFile(formData);
        if (!data) {
          toast.error("Failed to parse file");
          return;
        }
        setPreview(data);
        if (data.suggestedMapping) setMapping(data.suggestedMapping);
      } catch {
        toast.error("Failed to parse file");
      }
    });
  }, []);

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0];
    if (selected) processFile(selected);
    e.target.value = "";
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) processFile(dropped);
  }

  function handleDragOver(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }

  function handleDragLeave(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }

  function handleImport() {
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("mapping", JSON.stringify(mapping));

    startTransition(async () => {
      try {
        const res = await importLeadsFromFile(formData);
        setResult(res);
        if (res.imported > 0) {
          toast.success(`Imported ${res.imported} leads`);
        }
      } catch {
        toast.error("Import failed");
      }
    });
  }

  if (result) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center py-12 text-center">
          <CheckCircle2 className="mb-4 h-12 w-12 text-emerald-500" />
          <h3 className="text-xl font-semibold">Import Complete</h3>
          <p className="mt-2 text-muted-foreground">
            {result.imported} leads imported, {result.skipped} skipped
          </p>
          {result.errors.length > 0 && (
            <div className="mt-4 max-h-40 w-full max-w-md overflow-y-auto rounded-lg bg-slate-50 p-3 text-left text-xs text-muted-foreground">
              {result.errors.map((err, i) => (
                <p key={i}>{err}</p>
              ))}
            </div>
          )}
          <Button
            className="mt-6"
            onClick={() => {
              setResult(null);
              setFile(null);
              setPreview(null);
              setMapping({});
              if (fileInputRef.current) fileInputRef.current.value = "";
            }}
          >
            Import Another File
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <FileSpreadsheet className="h-5 w-5" />
            Upload Spreadsheet
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div
            role="button"
            tabIndex={0}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragEnter={handleDragOver}
            onDragLeave={handleDragLeave}
            className={cn(
              "flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed py-12 transition-colors",
              isDragging
                ? "border-indigo-500 bg-indigo-50"
                : "border-slate-200 bg-slate-50 hover:border-indigo-300 hover:bg-indigo-50/50"
            )}
          >
            <Upload
              className={cn(
                "mb-3 h-8 w-8",
                isDragging ? "text-indigo-500" : "text-slate-400"
              )}
            />
            <p className="text-sm font-medium">
              {isDragging
                ? "Drop file to upload"
                : file
                  ? file.name
                  : "Drop your .xlsx or .csv file here"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              or click to browse · Meta Ads export, Excel, CSV
            </p>
            {isPending && (
              <p className="mt-2 text-xs text-indigo-600">Parsing file...</p>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv"
            className="sr-only"
            onChange={handleFileSelect}
          />
        </CardContent>
      </Card>

      {preview && (
        <>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                Column Mapping ({preview.totalRows} rows)
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Map core fields below. Columns set to{" "}
                <strong>Custom field</strong> save form questions and extra data — works
                across different Meta forms ({preview.customFieldCount ?? 0} auto-detected).
              </p>
            </CardHeader>
            <CardContent className="space-y-3">
              {preview.headers.map((header) => (
                <div
                  key={header}
                  className="flex flex-col gap-2 rounded-lg border bg-slate-50/50 p-3 sm:flex-row sm:items-center sm:gap-4 sm:border-0 sm:bg-transparent sm:p-0"
                >
                  <span className="truncate text-sm font-medium sm:w-48">{header}</span>
                  <span className="hidden text-muted-foreground sm:inline">→</span>
                  <Select
                    value={mapping[header] ?? "skip"}
                    onValueChange={(v) =>
                      v && setMapping((m) => ({ ...m, [header]: v as ColumnMapping[string] }))
                    }
                  >
                    <SelectTrigger className="w-full sm:w-52">
                      <SelectValue>
                        {LEAD_FIELD_OPTIONS.find((o) => o.value === mapping[header])?.label ??
                          (mapping[header] === "custom"
                            ? "Custom field (form data)"
                            : mapping[header] === "skip"
                              ? "Skip"
                              : "Select mapping")}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="custom">Custom field (form data)</SelectItem>
                      <SelectItem value="skip">Skip</SelectItem>
                      {LEAD_FIELD_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Preview (first 5 rows)</CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    {preview.headers.map((h) => (
                      <TableHead key={h}>{h}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {preview.preview.map((row) => (
                    <TableRow key={row.rowIndex}>
                      {preview.headers.map((h) => (
                        <TableCell key={h} className="text-sm">
                          {(row.data as Record<string, string>)[h] ?? "—"}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Button
            size="lg"
            className="w-full"
            onClick={handleImport}
            disabled={
              isPending ||
              !mapping ||
              (Object.values(mapping).every((v) => v === "skip") &&
                !Object.values(mapping).some((v) => v === "custom"))
            }
          >
            {isPending
              ? "Importing..."
              : `Import ${preview.totalRows} Leads`}
          </Button>
        </>
      )}
    </div>
  );
}