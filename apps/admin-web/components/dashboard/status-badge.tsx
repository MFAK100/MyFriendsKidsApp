import clsx from "clsx";

const toneMap = {
  success: "bg-emerald-100 text-emerald-800",
  warning: "bg-amber-100 text-amber-800",
  danger: "bg-rose-100 text-rose-800",
  info: "bg-brand-100 text-brand-800"
};

interface StatusBadgeProps {
  label: string;
  tone?: keyof typeof toneMap;
}

export function StatusBadge({ label, tone = "info" }: StatusBadgeProps) {
  return <span className={clsx("rounded-full px-3 py-1 text-xs font-semibold", toneMap[tone])}>{label}</span>;
}

