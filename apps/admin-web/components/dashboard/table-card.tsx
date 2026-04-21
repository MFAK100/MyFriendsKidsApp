import type { ReactNode } from "react";

interface TableCardProps {
  columns: string[];
  children: ReactNode;
}

export function TableCard({ columns, children }: TableCardProps) {
  return (
    <div className="overflow-hidden rounded-4xl border border-brand-100 bg-white shadow-soft">
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-brand-50/80">
            <tr>
              {columns.map((column) => (
                <th key={column} className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-brand-700">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>{children}</tbody>
        </table>
      </div>
    </div>
  );
}

