import React, { useEffect, useRef } from 'react';
import { FileText } from 'lucide-react';
import { Holerite } from '../types';
import { cx } from '../utils/cx';
import { periodLabel } from '../utils/payroll';
import { Card, CardHeader, ConfirmDeleteButton } from './ui';

interface PayrollSidebarProps {
  holerites: Holerite[];
  selectedId: string | undefined;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
}

/** Lista de competencias: barra lateral no desktop, faixa rolavel no mobile. */
export default function PayrollSidebar({ holerites, selectedId, onSelect, onDelete }: PayrollSidebarProps) {
  const chipsRef = useRef<HTMLUListElement>(null);

  // Mantem o chip ativo visivel na faixa rolavel do mobile.
  useEffect(() => {
    const list = chipsRef.current;
    const chip = list?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!list || !chip || list.offsetParent === null) return;
    const scroller = list.parentElement!;
    scroller.scrollTo({ left: chip.offsetLeft - scroller.clientWidth / 2 + chip.clientWidth / 2 });
  }, [selectedId]);

  return (
    <>
      {/* Mobile: chips horizontais */}
      <nav aria-label="Competências" className="relative -mx-4 overflow-x-auto px-4 pb-1 md:hidden">
        <ul ref={chipsRef} className="flex gap-2 after:block after:w-2 after:shrink-0 after:content-['']">
          {holerites.map(h => {
            const active = h.id === selectedId;
            return (
              <li key={h.id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => onSelect(h.id)}
                  aria-current={active ? 'true' : undefined}
                  className={cx(
                    'h-9 rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-colors',
                    'focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:outline-none',
                    active
                      ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900',
                  )}
                >
                  {periodLabel(h)}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Desktop: barra lateral */}
      <Card as="aside" aria-label="Competências" className="sticky top-24 hidden md:block">
        <CardHeader title="Competências" description="Selecione um mês para detalhar." />
        <ul className="max-h-[calc(100vh-14rem)] space-y-0.5 overflow-y-auto p-2">
          {holerites.map(h => {
            const active = h.id === selectedId;
            return (
              <li key={h.id} className="group flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onSelect(h.id)}
                  aria-current={active ? 'true' : undefined}
                  className={cx(
                    'flex h-9 flex-1 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors',
                    'focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none',
                    active ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                  )}
                >
                  <FileText className={cx('size-4 shrink-0', active ? 'text-indigo-200' : 'text-slate-400')} />
                  {periodLabel(h)}
                </button>
                <ConfirmDeleteButton
                  label={`Excluir ${periodLabel(h)}`}
                  confirmLabel="Excluir"
                  onConfirm={() => onDelete(h.id)}
                />
              </li>
            );
          })}
        </ul>
      </Card>
    </>
  );
}
