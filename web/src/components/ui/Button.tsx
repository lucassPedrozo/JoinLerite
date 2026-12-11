import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { cx } from '../../utils/cx';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'inverse';
type Size = 'sm' | 'md';

const base =
  'inline-flex items-center justify-center gap-1.5 rounded-lg font-medium whitespace-nowrap select-none ' +
  'transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ' +
  'focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0';

const variants: Record<Variant, string> = {
  primary: 'bg-indigo-600 text-white shadow-sm hover:bg-indigo-700 active:bg-indigo-800',
  secondary: 'border border-slate-200 bg-white text-slate-700 shadow-xs hover:bg-slate-50 hover:text-slate-900 active:bg-slate-100',
  ghost: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 active:bg-slate-200',
  danger: 'bg-rose-600 text-white shadow-sm hover:bg-rose-700 active:bg-rose-800',
  inverse: 'text-slate-300 hover:bg-white/10 hover:text-white active:bg-white/15 focus-visible:ring-offset-slate-900',
};

const sizes: Record<Size, string> = {
  sm: 'h-8 px-3 text-xs',
  md: 'h-10 px-4 text-sm',
};

const iconSizes: Record<Size, string> = {
  sm: 'size-8',
  md: 'size-9',
};

export function buttonClasses(variant: Variant = 'primary', size: Size = 'md', className?: string) {
  return cx(base, variants[variant], sizes[size], className);
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export function Button({ variant, size, className, type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={buttonClasses(variant, size, className)} {...props} />;
}

interface ButtonLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: Variant;
  size?: Size;
}

export function ButtonLink({ variant, size, className, ...props }: ButtonLinkProps) {
  return <a className={buttonClasses(variant, size, className)} {...props} />;
}

interface IconButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Nome acessivel; tambem exibido como dica ao passar o mouse. */
  label: string;
  icon: React.ReactNode;
  variant?: Extract<Variant, 'ghost' | 'inverse'>;
  size?: Size;
}

export function IconButton({ label, icon, variant = 'ghost', size = 'md', className, type = 'button', ...props }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cx(base, variants[variant], iconSizes[size], className)}
      {...props}
    >
      {icon}
    </button>
  );
}

interface ConfirmDeleteButtonProps {
  onConfirm: () => void;
  /** Nome acessivel no estado inicial, ex.: "Excluir Março/2026". */
  label: string;
  confirmLabel?: string;
  className?: string;
}

/**
 * Exclusao em dois cliques: o primeiro arma o botao, o segundo confirma.
 * Desarma ao perder o foco, com Esc ou apos alguns segundos.
 */
export function ConfirmDeleteButton({ onConfirm, label, confirmLabel = 'Excluir?', className }: ConfirmDeleteButtonProps) {
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(t);
  }, [armed]);

  return (
    <button
      type="button"
      aria-label={armed ? `Confirmar: ${label}` : label}
      title={armed ? 'Clique novamente para confirmar' : label}
      onClick={() => {
        if (armed) {
          setArmed(false);
          onConfirm();
        } else {
          setArmed(true);
        }
      }}
      onBlur={() => setArmed(false)}
      onKeyDown={e => e.key === 'Escape' && setArmed(false)}
      className={cx(
        base,
        'h-8',
        armed
          ? 'bg-rose-600 px-2.5 text-xs text-white shadow-sm hover:bg-rose-700'
          : 'w-8 text-slate-400 hover:bg-rose-50 hover:text-rose-600',
        className,
      )}
    >
      {armed ? confirmLabel : <Trash2 />}
    </button>
  );
}
