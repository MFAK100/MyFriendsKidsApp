import type { ReactNode } from "react";

interface SectionShellProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}

export function SectionShell({ title, description, actions, children }: SectionShellProps) {
  return (
    <section
      className="rounded-4xl p-6 shadow-soft"
      style={{
        border: "1px solid #D8DFD1",
        background: "linear-gradient(180deg, #FFFDF8 0%, #F7F3EA 100%)"
      }}
    >
      <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-ink">{title}</h2>
          {description ? <p className="mt-1 text-sm text-slate-500">{description}</p> : null}
        </div>
        {actions}
      </div>
      {children}
    </section>
  );
}
