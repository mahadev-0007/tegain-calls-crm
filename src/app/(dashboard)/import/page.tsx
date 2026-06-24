import { ImportWizard } from "@/components/import/import-wizard";

export default function ImportPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Import Leads</h1>
        <p className="text-muted-foreground">
          Upload your Meta Ads lead export or any spreadsheet. Each lead gets an
          initial follow-up activity for today.
        </p>
      </div>
      <ImportWizard />
    </div>
  );
}