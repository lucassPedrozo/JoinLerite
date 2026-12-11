export type Tone = 'neutral' | 'brand' | 'income' | 'expense';

/** Texto pequeno (contraste >= 4.5:1 sobre branco). */
export const toneText: Record<Tone, string> = {
  neutral: 'text-slate-500',
  brand: 'text-indigo-600',
  income: 'text-emerald-700',
  expense: 'text-rose-600',
};

/** Valores em destaque (texto grande). */
export const toneValue: Record<Tone, string> = {
  neutral: 'text-slate-900',
  brand: 'text-indigo-600',
  income: 'text-emerald-600',
  expense: 'text-rose-600',
};

export const toneSurface: Record<Tone, string> = {
  neutral: 'bg-slate-50',
  brand: 'bg-indigo-50/60',
  income: 'bg-emerald-50/70',
  expense: 'bg-rose-50/70',
};

export const toneBadge: Record<Tone, string> = {
  neutral: 'bg-slate-100 text-slate-600',
  brand: 'bg-indigo-50 text-indigo-700',
  income: 'bg-emerald-50 text-emerald-700',
  expense: 'bg-rose-50 text-rose-700',
};
