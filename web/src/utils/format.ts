const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const percent = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export const MASKED_MONEY = 'R$ ••••••';
export const MASKED_TEXT = '••••••';
export const MASKED_PERCENT = '••%';

export function formatCurrency(value: number | undefined): string {
  return currency.format(value || 0);
}

export function formatPercent(value: number): string {
  return `${percent.format(value)}%`;
}

export function formatCompact(value: number): string {
  if (Math.abs(value) < 1000) return String(Math.round(value));
  return `${(value / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}k`;
}

export function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}
