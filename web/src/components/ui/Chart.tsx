import React from 'react';

/** Paleta e estilos compartilhados pelos graficos (Recharts recebe cores literais). */
export const chartColors = {
  income: '#10b981', // emerald-500
  expense: '#f43f5e', // rose-500
  grid: '#e2e8f0', // slate-200
  track: '#f1f5f9', // slate-100
  cursor: '#f8fafc', // slate-50
} as const;

/** Evita o aviso de dimensao -1 do ResponsiveContainer antes da primeira medicao. */
export const chartInitialSize = { width: 320, height: 220 } as const;

export const axisTick = { fontSize: 12, fill: '#64748b' } as const; // slate-500

interface TooltipRow {
  label: string;
  value: string;
  color?: string;
}

export function ChartTooltipCard({ title, rows, note }: { title?: string; rows: TooltipRow[]; note?: string }) {
  return (
    <div className="min-w-40 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm shadow-lg">
      {title && <p className="mb-1.5 text-xs font-medium text-slate-500">{title}</p>}
      <div className="space-y-1">
        {rows.map(row => (
          <div key={row.label} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-slate-600">
              {row.color && <span className="size-2 rounded-full" style={{ backgroundColor: row.color }} />}
              {row.label}
            </span>
            <span className="font-semibold text-slate-900 tabular-nums">{row.value}</span>
          </div>
        ))}
      </div>
      {note && <p className="mt-1.5 text-xs text-slate-500">{note}</p>}
    </div>
  );
}

export function ChartLegend({ items }: { items: { label: string; color: string }[] }) {
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
      {items.map(item => (
        <li key={item.label} className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full" style={{ backgroundColor: item.color }} />
          {item.label}
        </li>
      ))}
    </ul>
  );
}
