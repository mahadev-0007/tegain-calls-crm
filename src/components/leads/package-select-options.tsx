import { SelectItem } from "@/components/ui/select";
import { formatPrice } from "@/lib/format";
import type { Package } from "@/types/database";

export function PackageSelectOptions({
  packages,
  includeEmpty = false,
}: {
  packages: Package[];
  includeEmpty?: boolean;
}) {
  return (
    <>
      {includeEmpty && <SelectItem value="">No package</SelectItem>}
      {packages.map((pkg) => (
        <SelectItem key={pkg.id} value={pkg.id}>
          {pkg.name} · {formatPrice(pkg.price)}
        </SelectItem>
      ))}
    </>
  );
}