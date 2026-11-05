/** Page-level loading placeholder: three metric tiles plus one chart panel (v2). */
export function LoadingSkeleton({ label = "Loading" }: { label?: string }) {
  const tile = "rounded-[14px] border border-line bg-panel anim-pulse-soft";
  return (
    <div role="status" aria-busy="true" className="flex flex-col gap-4">
      <span className="sr-only">{label}…</span>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-4">
        <div className={`h-[110px] ${tile}`} />
        <div className={`h-[110px] ${tile}`} />
        <div className={`h-[110px] ${tile}`} />
      </div>
      <div className={`h-[280px] ${tile}`} />
    </div>
  );
}
