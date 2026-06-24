import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface CustomFieldsCardProps {
  customFields: Record<string, string>;
  formName?: string | null;
}

export function CustomFieldsCard({ customFields, formName }: CustomFieldsCardProps) {
  const entries = Object.entries(customFields).filter(([, v]) => v?.trim());

  if (entries.length === 0 && !formName) return null;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Form Responses</CardTitle>
          {formName && (
            <Badge variant="secondary" className="text-xs">
              {formName}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {entries.length === 0 ? (
          <p className="text-sm text-muted-foreground">No additional form data</p>
        ) : (
          <dl className="grid gap-3 sm:grid-cols-2">
            {entries.map(([key, value]) => (
              <div key={key} className="rounded-lg border bg-slate-50/50 p-3">
                <dt className="text-xs font-medium text-muted-foreground">{key}</dt>
                <dd className="mt-1 text-sm font-medium">{formatFieldValue(value)}</dd>
              </div>
            ))}
          </dl>
        )}
      </CardContent>
    </Card>
  );
}

function formatFieldValue(value: string): string {
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}