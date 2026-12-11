import React from 'react';
import { cx } from '../../utils/cx';
import { Tone, toneBadge } from './tone';

interface BadgeProps {
  tone?: Tone;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function Badge({ tone = 'neutral', icon, children, className }: BadgeProps) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap tabular-nums [&_svg]:size-3',
        toneBadge[tone],
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}
