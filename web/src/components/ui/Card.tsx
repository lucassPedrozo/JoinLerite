import React from 'react';
import { cx } from '../../utils/cx';
import { Tone, toneText } from './tone';

interface CardProps extends React.HTMLAttributes<HTMLElement> {
  as?: 'section' | 'div' | 'article' | 'aside';
}

export function Card({ as: Tag = 'section', className, ...props }: CardProps) {
  return (
    <Tag
      className={cx('overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm', className)}
      {...props}
    />
  );
}

interface CardHeaderProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  iconTone?: Tone;
  action?: React.ReactNode;
  className?: string;
}

export function CardHeader({ title, description, icon, iconTone = 'neutral', action, className }: CardHeaderProps) {
  return (
    <div className={cx('flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4', className)}>
      <div className="flex min-w-0 items-start gap-2.5">
        {icon && <span className={cx('mt-0.5 shrink-0 [&_svg]:size-4', toneText[iconTone])}>{icon}</span>}
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
          {description && <p className="mt-0.5 text-sm text-slate-500">{description}</p>}
        </div>
      </div>
      {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
    </div>
  );
}

export function CardBody({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cx('p-5', className)} {...props} />;
}

export function CardFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cx('flex items-center justify-between gap-4 border-t border-slate-100 bg-slate-50/70 px-5 py-3', className)}
      {...props}
    />
  );
}

interface PageHeaderProps {
  icon: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
}

/** Faixa escura que abre o card principal de cada tela. */
export function PageHeader({ icon, title, subtitle, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-3 bg-slate-900 px-5 py-4 text-white sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-white/10 text-indigo-300 ring-1 ring-white/10 ring-inset [&_svg]:size-5">
          {icon}
        </span>
        <div className="min-w-0">
          <h2 className="truncate text-base font-semibold tracking-tight sm:text-lg">{title}</h2>
          {subtitle && <p className="text-sm text-slate-400 sm:truncate">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex shrink-0 items-center gap-1">{actions}</div>}
    </div>
  );
}
