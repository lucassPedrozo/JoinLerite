import React, { useId, useMemo, useState } from 'react';
import {
  AlertCircle, Banknote, ChevronLeft, ChevronRight, Plus, Receipt, Repeat, TrendingDown, TrendingUp, Wallet,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { FinancialEntry, Holerite, MonthFinancial, RecurringEntry } from '../types';
import { usePrivacy } from '../context/PrivacyContext';
import { formatCompact, pluralize } from '../utils/format';
import { findByPeriod, getNetPay, MONTHS } from '../utils/payroll';
import {
  axisTick, chartInitialSize, Badge, Button, Card, CardBody, CardHeader, chartColors, ChartLegend, ChartTooltipCard,
  ConfirmDeleteButton, EmptyState, Field, IconButton, Input, PageHeader, SegmentedControl, StatGrid,
  StatTile, Switch, Tone, toneText,
} from './ui';

interface FinancialControlProps {
  holerites: Holerite[];
  financialData: MonthFinancial[];
  setFinancialData: React.Dispatch<React.SetStateAction<MonthFinancial[]>>;
  recurringData: RecurringEntry[];
  setRecurringData: React.Dispatch<React.SetStateAction<RecurringEntry[]>>;
}

type EntryType = 'income' | 'expense';
type ActiveRecurring = RecurringEntry & { currentInstallment: number };

const sum = (list: { value: number }[]) => list.reduce((s, e) => s + e.value, 0);

function recurringForMonth(recurring: RecurringEntry[], monthIdx: number, year: number): ActiveRecurring[] {
  const currentAbs = year * 12 + monthIdx;
  return recurring
    .map(r => {
      const diff = currentAbs - (r.startYear * 12 + r.startMonth);
      if (diff < 0 || diff >= r.installments) return null;
      return { ...r, currentInstallment: diff + 1 };
    })
    .filter((r): r is ActiveRecurring => r !== null);
}

function EntryList({ title, icon, tone, entries, recurring, total, emptyText, onRemove, onRemoveRecurring }: {
  title: string;
  icon: React.ReactNode;
  tone: Tone;
  entries: FinancialEntry[];
  recurring: ActiveRecurring[];
  total: number;
  emptyText: string;
  onRemove: (id: string) => void;
  onRemoveRecurring: (id: string) => void;
}) {
  const { money } = usePrivacy();
  const isEmpty = entries.length === 0 && recurring.length === 0;

  const row = (key: string, description: string, value: number, meta: React.ReactNode, remove: React.ReactNode) => (
    <li key={key} className="flex items-center justify-between gap-3 px-5 py-3 transition-colors hover:bg-slate-50/70">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-slate-800">{description}</p>
        {meta}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <span className={`text-sm font-semibold tabular-nums ${toneText[tone]}`}>{money(value)}</span>
        {remove}
      </div>
    </li>
  );

  return (
    <Card className="flex flex-col">
      <CardHeader title={title} icon={icon} iconTone={tone} action={<Badge tone={tone}>{money(total)}</Badge>} />
      {isEmpty ? (
        <EmptyState compact title={emptyText} description="Use o formulário acima para adicionar." />
      ) : (
        <ul className="divide-y divide-slate-100">
          {entries.map(e =>
            row(e.id, e.description, e.value, null,
              <ConfirmDeleteButton label={`Excluir ${e.description}`} onConfirm={() => onRemove(e.id)} />),
          )}
          {recurring.map(r =>
            row(r.id, r.description, r.value,
              <Badge tone="brand" icon={<Repeat />} className="mt-1">
                Parcela {r.currentInstallment}/{r.installments}
              </Badge>,
              <ConfirmDeleteButton
                label={`Excluir todas as parcelas de ${r.description}`}
                confirmLabel="Excluir todas?"
                onConfirm={() => onRemoveRecurring(r.id)}
              />),
          )}
        </ul>
      )}
    </Card>
  );
}

const FinancialControl: React.FC<FinancialControlProps> = ({
  holerites, financialData, setFinancialData, recurringData, setRecurringData,
}) => {
  const { money, hidden } = usePrivacy();
  const formId = useId();
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth());
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [newDesc, setNewDesc] = useState('');
  const [newValue, setNewValue] = useState('');
  const [newType, setNewType] = useState<EntryType>('income');
  const [isRecurring, setIsRecurring] = useState(false);
  const [newInstallments, setNewInstallments] = useState('');
  const [error, setError] = useState<{ field: 'desc' | 'value' | 'installments'; message: string } | null>(null);

  const monthName = MONTHS[selectedMonth];
  const yearStr = String(selectedYear);
  const period = `${monthName}/${yearStr}`;

  const navigate = (dir: -1 | 1) => {
    let m = selectedMonth + dir;
    let y = selectedYear;
    if (m < 0) { m = 11; y--; }
    if (m > 11) { m = 0; y++; }
    setSelectedMonth(m);
    setSelectedYear(y);
  };

  const monthHolerite = findByPeriod(holerites, monthName, yearStr);
  const salary = monthHolerite ? getNetPay(monthHolerite) : 0;

  const entries = financialData.find(d => d.month === monthName && d.year === yearStr)?.entries || [];
  const activeRecurring = recurringForMonth(recurringData, selectedMonth, selectedYear);

  const incomes = entries.filter(e => e.type === 'income');
  const expenses = entries.filter(e => e.type === 'expense');
  const recurringIncomes = activeRecurring.filter(r => r.type === 'income');
  const recurringExpenses = activeRecurring.filter(r => r.type === 'expense');
  const totalIncome = sum(incomes) + sum(recurringIncomes);
  const totalExpense = sum(expenses) + sum(recurringExpenses);
  const balance = salary + totalIncome - totalExpense;

  const addEntry = (event: React.FormEvent) => {
    event.preventDefault();
    const description = newDesc.trim();
    const raw = newValue.trim();
    // "1.234,56" (pt-BR) ou "1234.56"
    const parsed = parseFloat(raw.includes(',') ? raw.replace(/\./g, '').replace(',', '.') : raw);

    if (!description) {
      setError({ field: 'desc', message: 'Informe uma descrição para o lançamento.' });
      return;
    }
    if (isNaN(parsed) || parsed <= 0) {
      setError({ field: 'value', message: 'Informe um valor maior que zero, ex.: 150,90.' });
      return;
    }

    if (isRecurring) {
      const installments = parseInt(newInstallments);
      if (isNaN(installments) || installments < 2 || installments > 120) {
        setError({ field: 'installments', message: 'Recorrências precisam ter entre 2 e 120 parcelas.' });
        return;
      }
      setRecurringData(prev => [...prev, {
        id: crypto.randomUUID(),
        description,
        value: parsed,
        type: newType,
        startMonth: selectedMonth,
        startYear: selectedYear,
        installments,
      }]);
    } else {
      const entry: FinancialEntry = { id: crypto.randomUUID(), description, value: parsed, type: newType };
      setFinancialData(prev => {
        const exists = prev.some(d => d.month === monthName && d.year === yearStr);
        if (!exists) return [...prev, { month: monthName, year: yearStr, entries: [entry] }];
        return prev.map(d =>
          d.month === monthName && d.year === yearStr ? { ...d, entries: [...d.entries, entry] } : d,
        );
      });
    }
    setError(null);
    setNewDesc('');
    setNewValue('');
    setNewInstallments('');
  };

  const removeEntry = (entryId: string) => {
    setFinancialData(prev =>
      prev
        .map(d => (d.month === monthName && d.year === yearStr ? { ...d, entries: d.entries.filter(e => e.id !== entryId) } : d))
        .filter(d => d.entries.length > 0),
    );
  };

  const removeRecurring = (recurringId: string) => {
    setRecurringData(prev => prev.filter(r => r.id !== recurringId));
  };

  const chartData = useMemo(() => {
    const data: { name: string; label: string; receita: number; gasto: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      let m = selectedMonth - i;
      let y = selectedYear;
      if (m < 0) { m += 12; y--; }
      const mName = MONTHS[m];
      const yStr = String(y);
      const h = findByPeriod(holerites, mName, yStr);
      const monthEntries = financialData.find(d => d.month === mName && d.year === yStr)?.entries || [];
      const monthRecurring = recurringForMonth(recurringData, m, y);
      const income = sum(monthEntries.filter(e => e.type === 'income')) + sum(monthRecurring.filter(r => r.type === 'income'));
      const expense = sum(monthEntries.filter(e => e.type === 'expense')) + sum(monthRecurring.filter(r => r.type === 'expense'));
      data.push({
        name: `${mName.substring(0, 3)}/${yStr.slice(2)}`,
        label: `${mName}/${yStr}`,
        receita: (h ? getNetPay(h) : 0) + income,
        gasto: expense,
      });
    }
    return data;
  }, [selectedMonth, selectedYear, holerites, financialData, recurringData]);

  const ChartTooltip = ({ active, payload }: any) => {
    if (!active || !payload?.length) return null;
    const d = payload[0].payload;
    return (
      <ChartTooltipCard
        title={d.label}
        rows={[
          { label: 'Receita', value: money(d.receita), color: chartColors.income },
          { label: 'Gastos', value: money(d.gasto), color: chartColors.expense },
        ]}
      />
    );
  };

  const errorId = `${formId}-error`;
  const fieldError = (field: 'desc' | 'value' | 'installments') =>
    error?.field === field ? { 'aria-invalid': true as const, 'aria-describedby': errorId } : {};

  return (
    <div className="space-y-6">
      <Card>
        <PageHeader
          icon={<Wallet />}
          title="Controle financeiro"
          subtitle="Gestão mensal de receitas e despesas"
          actions={
            <div className="flex w-full items-center justify-between gap-1 rounded-lg bg-white/5 p-1 ring-1 ring-white/10 ring-inset sm:w-auto">
              <IconButton variant="inverse" size="sm" label="Mês anterior" icon={<ChevronLeft />} onClick={() => navigate(-1)} />
              <span aria-live="polite" className="min-w-36 text-center text-sm font-semibold tabular-nums">
                {monthName} {yearStr}
              </span>
              <IconButton variant="inverse" size="sm" label="Próximo mês" icon={<ChevronRight />} onClick={() => navigate(1)} />
            </div>
          }
        />
        <StatGrid columns={4}>
          <StatTile
            label="Salário líquido"
            icon={<Banknote />}
            tone={monthHolerite ? 'brand' : 'neutral'}
            value={monthHolerite ? money(salary) : <span className="text-slate-400">—</span>}
            meta={monthHolerite ? `Do holerite de ${period}` : 'Importe o holerite deste mês'}
          />
          <StatTile
            label="Receitas extras"
            icon={<TrendingUp className="text-emerald-600" />}
            tone="income"
            value={money(totalIncome)}
            meta={pluralize(incomes.length + recurringIncomes.length, 'lançamento', 'lançamentos')}
          />
          <StatTile
            label="Total de gastos"
            icon={<TrendingDown className="text-rose-600" />}
            tone="expense"
            value={money(totalExpense)}
            meta={pluralize(expenses.length + recurringExpenses.length, 'lançamento', 'lançamentos')}
          />
          <StatTile
            label="Saldo do mês"
            icon={<Wallet />}
            tone={balance >= 0 ? 'income' : 'expense'}
            emphasis
            value={money(balance)}
            meta="Salário + receitas − gastos"
          />
        </StatGrid>
      </Card>

      <Card>
        <CardHeader
          title="Últimos 6 meses"
          description="Receita total (salário + extras) comparada aos gastos."
          action={
            <span className="hidden sm:block">
              <ChartLegend items={[
                { label: 'Receita', color: chartColors.income },
                { label: 'Gastos', color: chartColors.expense },
              ]} />
            </span>
          }
        />
        <div className="h-64 px-3 pt-5 pb-3">
          <ResponsiveContainer initialDimension={chartInitialSize} width="100%" height="100%">
            <BarChart data={chartData} barGap={4} margin={{ top: 0, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke={chartColors.grid} strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={axisTick} axisLine={false} tickLine={false} />
              <YAxis
                width={44}
                tick={axisTick}
                axisLine={false}
                tickLine={false}
                tickFormatter={v => (hidden ? '••' : formatCompact(v))}
              />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: chartColors.cursor }} />
              <Bar dataKey="receita" fill={chartColors.income} radius={[4, 4, 0, 0]} maxBarSize={28} />
              <Bar dataKey="gasto" fill={chartColors.expense} radius={[4, 4, 0, 0]} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="flex justify-center pb-4 sm:hidden">
          <ChartLegend items={[
            { label: 'Receita', color: chartColors.income },
            { label: 'Gastos', color: chartColors.expense },
          ]} />
        </div>
      </Card>

      <Card>
        <CardHeader title="Novo lançamento" description={`Será registrado em ${period}.`} />
        <CardBody>
          <form onSubmit={addEntry} noValidate className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:flex lg:items-end">
              <Field label="Tipo" className="lg:w-56">
                <SegmentedControl<EntryType>
                  label="Tipo do lançamento"
                  value={newType}
                  onChange={setNewType}
                  options={[
                    { value: 'income', label: 'Receita', icon: <TrendingUp />, activeClass: 'text-emerald-700' },
                    { value: 'expense', label: 'Gasto', icon: <Receipt />, activeClass: 'text-rose-700' },
                  ]}
                  className="w-full"
                />
              </Field>
              <Field label="Descrição" htmlFor={`${formId}-desc`} className="lg:flex-1">
                <Input
                  id={`${formId}-desc`}
                  placeholder={newType === 'expense' ? 'Ex.: Aluguel, mercado' : 'Ex.: Freelance, bônus'}
                  value={newDesc}
                  onChange={e => setNewDesc(e.target.value)}
                  {...fieldError('desc')}
                />
              </Field>
              <Field label="Valor (R$)" htmlFor={`${formId}-value`} className="lg:w-36">
                <Input
                  id={`${formId}-value`}
                  inputMode="decimal"
                  placeholder="0,00"
                  value={newValue}
                  onChange={e => setNewValue(e.target.value)}
                  className="tabular-nums"
                  {...fieldError('value')}
                />
              </Field>
              {isRecurring && (
                <Field label="Parcelas" htmlFor={`${formId}-installments`} className="lg:w-28">
                  <Input
                    id={`${formId}-installments`}
                    inputMode="numeric"
                    placeholder="2 a 120"
                    value={newInstallments}
                    onChange={e => setNewInstallments(e.target.value)}
                    className="tabular-nums"
                    {...fieldError('installments')}
                  />
                </Field>
              )}
              <Button type="submit" className="sm:col-span-2 lg:col-span-1">
                <Plus /> Adicionar
              </Button>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
              <Switch checked={isRecurring} onChange={setIsRecurring} label="Lançamento recorrente" />
              {isRecurring && (
                <p className="text-sm text-slate-500">
                  Repete mensalmente a partir de {period}, pelo número de parcelas informado.
                </p>
              )}
            </div>

            {error && (
              <p id={errorId} role="alert" className="flex items-center gap-1.5 text-sm text-rose-700">
                <AlertCircle className="size-4 shrink-0" /> {error.message}
              </p>
            )}
          </form>
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <EntryList
          title="Receitas extras"
          icon={<TrendingUp />}
          tone="income"
          entries={incomes}
          recurring={recurringIncomes}
          total={totalIncome}
          emptyText="Nenhuma receita extra neste mês"
          onRemove={removeEntry}
          onRemoveRecurring={removeRecurring}
        />
        <EntryList
          title="Gastos"
          icon={<TrendingDown />}
          tone="expense"
          entries={expenses}
          recurring={recurringExpenses}
          total={totalExpense}
          emptyText="Nenhum gasto neste mês"
          onRemove={removeEntry}
          onRemoveRecurring={removeRecurring}
        />
      </div>
    </div>
  );
};

export default FinancialControl;
