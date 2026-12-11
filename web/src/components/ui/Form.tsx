import React from 'react';
import { cx } from '../../utils/cx';

export function Field({ label, htmlFor, className, children }: {
  label: string;
  /** Id do controle; omita para grupos que ja tem aria-label proprio. */
  htmlFor?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const labelClass = 'text-xs font-medium text-slate-600';
  return (
    <div className={cx('flex flex-col gap-1.5', className)}>
      {htmlFor
        ? <label htmlFor={htmlFor} className={labelClass}>{label}</label>
        : <span aria-hidden="true" className={labelClass}>{label}</span>}
      {children}
    </div>
  );
}

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cx(
        'h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 shadow-xs',
        'transition-colors placeholder:text-slate-500 hover:border-slate-300',
        'focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/20 focus:outline-none',
        'aria-invalid:border-rose-400 aria-invalid:focus:ring-rose-500/20',
        className,
      )}
      {...props}
    />
  );
}

interface SegmentOption<T extends string> {
  value: T;
  label: string;
  icon?: React.ReactNode;
  /** Classe de cor aplicada quando a opcao esta ativa. */
  activeClass?: string;
}

interface SegmentedControlProps<T extends string> {
  label: string;
  value: T;
  options: SegmentOption<T>[];
  onChange: (value: T) => void;
  className?: string;
}

export function SegmentedControl<T extends string>({ label, value, options, onChange, className }: SegmentedControlProps<T>) {
  return (
    <div role="group" aria-label={label} className={cx('inline-flex h-10 rounded-lg bg-slate-100 p-1', className)}>
      {options.map(opt => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={cx(
              'inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors',
              'focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none [&_svg]:size-4',
              active ? cx('bg-white shadow-sm', opt.activeClass ?? 'text-slate-900') : 'text-slate-600 hover:text-slate-900',
            )}
          >
            {opt.icon}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function Switch({ checked, onChange, label, id }: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  id?: string;
}) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="group inline-flex items-center gap-2.5 rounded-md text-sm font-medium text-slate-700 focus-visible:outline-none"
    >
      <span
        className={cx(
          'relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors duration-200',
          'group-focus-visible:ring-2 group-focus-visible:ring-indigo-500 group-focus-visible:ring-offset-2',
          checked ? 'bg-indigo-600' : 'bg-slate-300 group-hover:bg-slate-400',
        )}
      >
        <span
          className={cx(
            'absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow-sm transition-transform duration-200',
            checked && 'translate-x-4',
          )}
        />
      </span>
      {label}
    </button>
  );
}
