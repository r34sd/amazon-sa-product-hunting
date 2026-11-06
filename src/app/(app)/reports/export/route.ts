import { buildExportCsv } from "@/lib/export";
import { getWorkspace } from "@/server/workspace-store";

/**
 * GET /reports/export?products=1&quotes=1&scenarios=1&sources=1
 * Builds the CSV on the server (formula-injection-safe, labelled DEMO DATA) and
 * returns it as a download. Authorisation (workspace membership) is added with Clerk + Convex in Phase 4.
 */
export async function GET(request: Request) {
  const q = new URL(request.url).searchParams;
  const on = (k: string) => q.get(k) === "1";
  const opts = { products: on("products"), quotes: on("quotes"), scenarios: on("scenarios"), sources: on("sources") };

  if (!opts.products && !opts.quotes && !opts.scenarios) {
    return new Response("Choose at least one section (products, quotes or scenarios) to export.", {
      status: 400,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const data = await getWorkspace();
  const { csv } = buildExportCsv(data, opts);
  // BOM so Excel opens UTF-8 (Arabic text, "—") correctly.
  return new Response("﻿" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="product-hunting-demo-export-${data.asOf}.csv"`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
