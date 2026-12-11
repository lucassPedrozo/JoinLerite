import React from 'react';
import { cx } from '../../utils/cx';
import { Tone, toneSurface, toneValue } from './tone';

const cols = {
  3: 'sm:grid-cols-3',
  4: 'sm:grid-cols-2 lg:grid-cols-4',
} as const;

/** Grade de indicadores separados por linhas finas; funciona em qualquer quebra. */
export function StatGrid({ columns, children }: { columns: keyof typeof cols; children: React.ReactNode }) {
  return <div className={cx('grid grid-cols-1 gap-px bg-slate-200', cols[columns])}>{children}</div>;
}

interface StatTileProps {
  label: string;
  value: React.ReactNode;
  icon?: React.ReactNode;
  tone?: Tone;
  meta?: React.ReactNode;
  /** Destaca o indicador principal da grade com fundo tingido. */
  emphasis?: boolean;
}

export function StatTile({ label, value, icon, tone = 'neutral', meta, emphasis = false }: StatTileProps) {
  return (
    <div className={cx('px-5 py-4 sm:py-5', emphasis ? toneSurface[tone] : 'bg-white')}>
      <p className={cx('flex items-center gap-1.5 text-xs font-medium [&_svg]:size-3.5', emphasis ? 'text-slate-600' : 'text-slate-500')}>
        {icon}
        {label}
      </p>
      <div className={cx('mt-1.5 text-2xl font-semibold tracking-tight tabular-nums', toneValue[tone])}>{value}</div>
      {meta && <div className="mt-1 text-xs text-slate-500">{meta}</div>}
    </div>
  );
}
