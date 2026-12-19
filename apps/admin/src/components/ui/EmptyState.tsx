import type { ReactNode } from 'react';

export function EmptyState({
  icon,
  title,
  children,
  action,
}: {
  icon?: ReactNode;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-panel border border-dashed border-line px-6 py-12 text-center">
      {icon ? <div className="grid size-11 place-items-center rounded-full bg-accent-soft text-accent-deep">{icon}</div> : null}
      <h3 className="font-display text-xl">{title}</h3>
      {children ? <p className="max-w-md text-sm leading-relaxed text-muted">{children}</p> : null}
      {action}
    </div>
  );
}
