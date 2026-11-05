import { Card, btn } from "@/components/ui-kit";
import { cn } from "@/lib/utils";

const OPTIONS: [string, string][] = [
  ["products", "Product records"],
  ["quotes", "Supplier quotes"],
  ["scenarios", "Profit scenarios"],
  ["sources", "Include source dates and assumptions"],
];

/**
 * v2 Reports. SERVER COMPONENT, no client JS: a plain GET form to the
 * /reports/export route handler, which builds the CSV on the server and
 * returns it as a download.
 */
export function ReportsView() {
  return (
    <Card className="flex max-w-[640px] flex-col gap-4 p-5">
      <h2 className="font-semibold">Export research</h2>
      <form method="get" action="/reports/export" className="flex flex-col gap-4">
        <fieldset className="flex flex-col gap-3">
          <legend className="sr-only">Sections to include</legend>
          {OPTIONS.map(([key, labelText]) => (
            <label key={key} className="flex cursor-pointer items-center gap-3 text-sm">
              <input type="checkbox" name={key} value="1" defaultChecked className="size-[18px] accent-lime" />
              {labelText}
            </label>
          ))}
        </fieldset>
        <div className="flex flex-wrap gap-2" aria-label="Formats">
          <span className="flex h-8 items-center rounded-full bg-paper px-3.5 text-xs font-medium text-on-lime">CSV</span>
          <span className="flex h-8 items-center rounded-full border border-line px-3.5 text-xs text-faint">XLSX · later</span>
          <span className="flex h-8 items-center rounded-full border border-line px-3.5 text-xs text-faint">PDF · later</span>
        </div>
        <button type="submit" className={cn(btn.base, btn.lime, "self-start px-5")}>
          Export CSV
        </button>
      </form>
      <p className="text-xs leading-normal text-faint">
        The file is built on the server from the demo workspace and labelled as demo data. Cells that look like
        spreadsheet formulas are neutralised. Choose at least one of the first three sections.
      </p>
    </Card>
  );
}
