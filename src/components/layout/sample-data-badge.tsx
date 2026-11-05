/** Always-visible notice that nothing on screen is live marketplace data (PRD §4). */
export function SampleDataBadge() {
  return (
    <span
      title="Sample data · no marketplace API connected"
      className="inline-flex h-[30px] items-center rounded-full border border-amber-line px-3 text-xs whitespace-nowrap text-amber"
    >
      Sample data
      <span className="sr-only"> (no marketplace API connected)</span>
    </span>
  );
}
