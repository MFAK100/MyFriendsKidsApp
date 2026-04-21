import type { ReactNode } from "react";

interface StatCardProps {
  label: string;
  value: string;
  hint?: string;
  icon?: ReactNode;
}

export function StatCard({ label, value, hint, icon }: StatCardProps) {
  return (
    <div
      className="rounded-4xl p-5 shadow-soft"
      style={{
        border: "1px solid #D8DFD1",
        background: "linear-gradient(180deg, #FFFDF8 0%, #F4F0E6 100%)"
      }}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-[#5A725B]">{label}</p>
          <p className="mt-2 font-display text-3xl font-semibold text-ink">{value}</p>
          {hint ? <p className="mt-1 text-sm text-slate-500">{hint}</p> : null}
        </div>
        {icon ? <div className="rounded-2xl p-3 text-[#48614A]" style={{ backgroundColor: "#E3EBDD" }}>{icon}</div> : null}
      </div>
    </div>
  );
}
