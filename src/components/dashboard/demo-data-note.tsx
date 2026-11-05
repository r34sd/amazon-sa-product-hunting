import { FlaskConical } from "lucide-react";

import { formatDate } from "@/lib/format";

/** States plainly that the dashboard runs on a fictional workspace (PRD §4, seed-spec §2). */
export function DemoDataNote({ asOf }: { asOf: string }) {
  return (
    <div
      role="note"
      className="flex items-start gap-3 rounded-[10px] border border-amber-line bg-amber/7 px-3.5 py-3"
    >
      <FlaskConical aria-hidden="true" className="mt-px size-4 flex-none text-amber" strokeWidth={1.75} />
      <p className="text-[13px] leading-normal text-[#d9c79f]">
        <strong className="font-medium text-amber">Sample data.</strong> This is a fictional workspace: invented
        products, demo suppliers and illustrative costs. Figures are computed from these records as of{" "}
        {formatDate(asOf)}. Nothing here is live Amazon.sa or supplier data. Changes you make are kept on this
        server until you reset the demo in Settings.
      </p>
    </div>
  );
}
