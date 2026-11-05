import { cn } from "@/lib/utils";

type Integration = { name: string; status: string; tone: "off" | "pending"; desc: string };

/**
 * v2 Integrations with honest states: nothing is shown as Connected unless it is.
 * (The prototype's "Supabase · Connected" card is replaced: the confirmed stack is
 * Prisma 7 + Neon + Auth.js, and none of it is set up yet.)
 */
const INTEGRATIONS: Integration[] = [
  { name: "Amazon Selling Partner API", status: "Not connected", tone: "off", desc: "Needs seller authorisation. Confirm amazon.sa marketplace coverage and permitted fields before enabling." },
  { name: "Alibaba", status: "Not connected", tone: "off", desc: "Quotes are entered manually until an approved integration is available." },
  { name: "Made-in-China", status: "Not connected", tone: "off", desc: "Quotes are entered manually until an approved integration is available." },
  { name: "AliExpress", status: "Not connected", tone: "off", desc: "Quotes are entered manually until an approved integration is available." },
  { name: "Database (Neon PostgreSQL + Prisma)", status: "Not set up", tone: "pending", desc: "Saved research will live here, isolated per workspace. Needs owner approval of the Neon project and migrations." },
  { name: "Sign-in (Auth.js)", status: "Not set up", tone: "pending", desc: "Sign-in on this demo is a front-end prototype. Provider choice (email, Google…) needs owner approval." },
  { name: "AI service", status: "Not connected", tone: "off", desc: "Will read stored records only. It won’t fetch URLs, contact suppliers or edit data. Provider needs approval." },
];

export function IntegrationsList() {
  return (
    <ul className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(min(280px,100%),1fr))]">
      {INTEGRATIONS.map((i) => (
        <li key={i.name} className="flex flex-col gap-3 rounded-[14px] border border-line bg-panel p-5">
          <div className="flex items-start justify-between gap-2">
            <h2 className="font-semibold">{i.name}</h2>
            <span
              className={cn(
                "inline-flex h-[22px] flex-none items-center rounded-full px-2 font-mono text-[11px] whitespace-nowrap",
                i.tone === "pending" ? "bg-amber/14 text-amber" : "bg-line-soft text-dim",
              )}
            >
              {i.status}
            </span>
          </div>
          <p className="flex-1 text-[13px] leading-normal text-dim">{i.desc}</p>
          <button
            type="button"
            disabled
            title="Available once this integration is approved"
            className="h-8 cursor-not-allowed self-start rounded-lg border border-line px-3.5 text-xs text-faint"
          >
            Coming later
          </button>
        </li>
      ))}
    </ul>
  );
}
