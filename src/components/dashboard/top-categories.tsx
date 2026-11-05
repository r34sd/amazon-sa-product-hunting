import type { CategoryCount } from "@/lib/dashboard";
import { Panel } from "@/components/dashboard/panel";

/** v2 "Top researched categories": counts of saved products per category. */
export function TopCategories({ categories }: { categories: CategoryCount[] }) {
  const max = Math.max(1, ...categories.map((c) => c.count));
  return (
    <Panel title="Top researched categories" subtitle="Saved products per category">
      <ul className="flex flex-col gap-1">
        {categories.map((c, i) => (
          <li key={c.name} className="grid grid-cols-[minmax(0,140px)_minmax(0,1fr)_24px] items-center gap-3 py-2 text-[13px]">
            <span className="truncate text-ink-2">{c.name}</span>
            <div className="h-2 rounded-full bg-line-soft">
              <div
                className="h-full rounded-full bg-ink anim-grow-x"
                style={{ width: `${(c.count / max) * 100}%`, animationDelay: `${600 + i * 110}ms` }}
              />
            </div>
            <span className="text-right font-mono">{c.count}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
