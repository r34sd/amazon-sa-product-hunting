"use client";

import { useState } from "react";

import { buildExportCsv, type ExportOptions } from "@/lib/export";
import { useWorkspace } from "@/components/workspace/workspace-provider";
import { Button, Card } from "@/components/ui-kit";

const OPTIONS: [keyof ExportOptions, string][] = [
  ["products", "Product records"],
  ["quotes", "Supplier quotes"],
  ["scenarios", "Profit scenarios"],
  ["sources", "Include source dates and assumptions"],
];

/** v2 Reports: real CSV download of the demo workspace (built in the browser; nothing is uploaded). */
export function ReportsView() {
  const { data, notify } = useWorkspace();
  const [opts, setOpts] = useState<ExportOptions>({ products: true, quotes: true, scenarios: true, sources: true });
  const nothing = !opts.products && !opts.quotes && !opts.scenarios;

  const download = () => {
    const { csv, sections } = buildExportCsv(data, opts);
    // BOM so Excel opens UTF-8 (Arabic text, "—") correctly.
    const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `product-hunting-demo-export-${data.asOf}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify(`CSV downloaded with ${sections} section${sections === 1 ? "" : "s"} (demo data).`);
  };

  return (
    <Card className="flex max-w-[640px] flex-col gap-4 p-5">
      <h2 className="font-semibold">Export research</h2>
      <fieldset className="flex flex-col gap-3">
        <legend className="sr-only">Sections to include</legend>
        {OPTIONS.map(([key, labelText]) => (
          <label key={key} className="flex cursor-pointer items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={opts[key]}
              onChange={() => setOpts((o) => ({ ...o, [key]: !o[key] }))}
              className="size-[18px] accent-lime"
            />
            {labelText}
          </label>
        ))}
      </fieldset>
      <div className="flex flex-wrap gap-2" aria-label="Formats">
        <span className="flex h-8 items-center rounded-full bg-paper px-3.5 text-xs font-medium text-on-lime">CSV</span>
        <span className="flex h-8 items-center rounded-full border border-line px-3.5 text-xs text-faint">XLSX · later</span>
        <span className="flex h-8 items-center rounded-full border border-line px-3.5 text-xs text-faint">PDF · later</span>
      </div>
      <Button className="self-start px-5" onClick={download} disabled={nothing}>
        Export CSV
      </Button>
      <p className="text-xs leading-normal text-faint">
        {nothing
          ? "Choose at least one section to export."
          : "The file is built in your browser from the demo workspace and labelled as demo data. Cells that look like spreadsheet formulas are neutralised."}
      </p>
    </Card>
  );
}
