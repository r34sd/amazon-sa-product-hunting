import Link from "next/link";

import { formatDayMonth } from "@/lib/format";
import { cn } from "@/lib/utils";
import { getWorkspace } from "@/server/workspace-store";
import { NewCollectionButton } from "@/components/collections/new-collection-button";

/** v2 Collections grid. SERVER COMPONENT; the "+ New collection" dialog is the only client island. */
export async function CollectionsView() {
  const data = await getWorkspace();
  return (
    <>
      <div className="flex justify-end">
        <NewCollectionButton />
      </div>
      <ul className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(min(260px,100%),1fr))]">
        {data.collections.map((c) => (
          <li key={c.id}>
            <Link
              href={`/collections/${c.id}`}
              className={cn(
                "flex h-full flex-col gap-3.5 rounded-2xl border border-line bg-panel p-5 text-ink transition-[transform,border-color] duration-[180ms] hover:-translate-y-0.5 hover:border-lime hover:text-ink",
                c.archived && "opacity-55",
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-[15px] font-semibold">{c.name}</h2>
                <span className="font-mono text-[11px] text-dim">{c.archived ? "Archived" : "Active"}</span>
              </div>
              <div aria-hidden="true" className="flex h-11 gap-1.5">
                {c.productIds.slice(0, 3).map((id) => (
                  <div key={id} className="size-11 rounded-lg img-placeholder" />
                ))}
              </div>
              <div className="flex justify-between text-xs text-dim">
                <span>
                  {c.productIds.length} product{c.productIds.length === 1 ? "" : "s"}
                </span>
                <span>Updated {formatDayMonth(c.updatedOn)}</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
