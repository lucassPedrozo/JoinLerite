import React from 'react';
import { cx } from '../../utils/cx';

type Align = 'left' | 'right' | 'center';
const alignClass: Record<Align, string> = { left: 'text-left', right: 'text-right', center: 'text-center' };

export function Table({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className={cx('w-full text-sm', className)}>{children}</table>
    </div>
  );
}

export function THead({ children }: { children: React.ReactNode }) {
  return (
    <thead className="border-b border-slate-100 bg-slate-50 text-xs text-slate-500">
      <tr>{children}</tr>
    </thead>
  );
}

export function TBody({ children }: { children: React.ReactNode }) {
  return <tbody className="divide-y divide-slate-100">{children}</tbody>;
}

export function Tr({ className, children }: { className?: string; children: React.ReactNode }) {
  return <tr className={cx('transition-colors hover:bg-slate-50/70', className)}>{children}</tr>;
}

interface CellProps extends React.TdHTMLAttributes<HTMLTableCellElement> {
  align?: Align;
}

export function Th({ align = 'left', className, ...props }: CellProps) {
  return <th scope="col" className={cx('px-5 py-2.5 font-medium whitespace-nowrap', alignClass[align], className)} {...props} />;
}

export function Td({ align = 'left', className, ...props }: CellProps) {
  return <td className={cx('px-5 py-3', alignClass[align], className)} {...props} />;
}
