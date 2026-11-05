type PageHeaderProps = {
  crumb: string;
  title: string;
  subtitle?: string;
};

/** Mono breadcrumb, page title and subtitle (v2 prototype heading block). */
export function PageHeader({ crumb, title, subtitle }: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-1">
        <p className="font-mono text-[11px] tracking-[0.06em] text-dim uppercase">{crumb}</p>
        <h1 className="text-[30px] leading-tight font-semibold tracking-[-0.03em]">{title}</h1>
      </div>
      {subtitle ? <p className="max-w-[460px] leading-normal text-pretty text-dim">{subtitle}</p> : null}
    </div>
  );
}
