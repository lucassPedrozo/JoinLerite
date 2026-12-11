import { Holerite, Lancamento } from '../types';

export const MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

const ADVANCE_LABEL = 'ADIANTAMENTO SALARIAL';

export function periodLabel(h: Pick<Holerite, 'mes' | 'ano'>): string {
  return `${h.mes}/${h.ano}`;
}

/** Ordena por competência (ano, depois mês). */
export function sortByPeriod(list: Holerite[]): Holerite[] {
  return [...list].sort((a, b) => {
    const yearDiff = parseInt(a.ano) - parseInt(b.ano);
    if (yearDiff !== 0) return yearDiff;
    return MONTHS.indexOf(a.mes) - MONTHS.indexOf(b.mes);
  });
}

export function findByPeriod(list: Holerite[], mes: string, ano: string): Holerite | undefined {
  return list.find(h => h.mes === mes && h.ano === ano);
}

export function getAdvance(h: Holerite): Lancamento | undefined {
  return h.lancamentos.find(l => l.descricao.trim().toUpperCase() === ADVANCE_LABEL);
}

/** Valor efetivamente recebido no mês: líquido + adiantamento salarial, quando houver. */
export function getNetPay(h: Holerite): number {
  return (h.totais.liquido || 0) + (getAdvance(h)?.valor || 0);
}
