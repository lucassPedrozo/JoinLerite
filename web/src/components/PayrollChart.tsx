import React from 'react';
import {
  Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import { Holerite } from '../types';
import { usePrivacy } from '../context/PrivacyContext';
import {
  axisTick, chartInitialSize, Card, CardHeader, chartColors, ChartLegend, ChartTooltipCard, EmptyState,
} from './ui';

interface PayrollChartProps {
  holerite: Holerite;
}

const truncate = (s: string, max = 18) => (s.length > max ? `${s.substring(0, max - 1)}…` : s);

const PayrollChart: React.FC<PayrollChartProps> = ({ holerite }) => {
  const { money, percent } = usePrivacy();
  const bruto = holerite.totais.bruto || 0;

  const breakdownData = [
    { name: 'Líquido', value: holerite.totais.liquido || 0, color: chartColors.income },
    { name: 'Descontos', value: holerite.totais.totalDescontos || 0, color: chartColors.expense },
  ];

  const allDeductions = holerite.lancamentos
    .filter(l => l.tipo === 'desconto' && l.valor > 0)
    .sort((a, b) => b.valor - a.valor);

  const topDeductions = allDeductions.slice(0, 5).map(l => ({
    name: truncate(l.descricao),
    fullDesc: l.descricao,
    value: l.valor,
  }));

  const otherValue = allDeductions.slice(5).reduce((acc, curr) => acc + curr.valor, 0);
  if (otherValue > 0) {
    topDeductions.push({ name: 'Outros', fullDesc: 'Outros descontos', value: otherValue });
  }

  const shareOfGross = (v: number) => percent(bruto > 0 ? (v / bruto) * 100 : 0);

  const DonutTooltip = ({ active, payload }: any) => {
    if (!active || !payload?.length) return null;
    const item = payload[0];
    return (
      <ChartTooltipCard
        rows={[{ label: item.name, value: money(item.value), color: item.payload.color }]}
        note={`${shareOfGross(item.value)} do bruto`}
      />
    );
  };

  const BarTooltip = ({ active, payload }: any) => {
    if (!active || !payload?.length) return null;
    const data = payload[0].payload;
    return (
      <ChartTooltipCard
        title={data.fullDesc}
        rows={[{ label: 'Valor', value: money(data.value), color: chartColors.expense }]}
        note={`${shareOfGross(data.value)} do bruto`}
      />
    );
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <Card className="flex flex-col">
        <CardHeader title="Destinação do bruto" description="Quanto do bruto virou líquido e quanto foi descontado." />
        <div className="flex flex-1 flex-col justify-center px-5 pt-2 pb-5">
          <div className="relative h-56 w-full">
            <ResponsiveContainer initialDimension={chartInitialSize} width="100%" height="100%">
              <PieChart>
                <Pie
                  data={breakdownData}
                  cx="50%"
                  cy="50%"
                  innerRadius={64}
                  outerRadius={84}
                  paddingAngle={3}
                  dataKey="value"
                  stroke="none"
                  cornerRadius={4}
                >
                  {breakdownData.map(entry => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<DonutTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xs text-slate-500">Bruto total</span>
              <span className="text-lg font-semibold text-slate-900 tabular-nums">{money(bruto)}</span>
            </div>
          </div>
          <div className="mt-2 flex justify-center">
            <ChartLegend items={breakdownData.map(d => ({ label: `${d.name} · ${shareOfGross(d.value)}`, color: d.color }))} />
          </div>
        </div>
      </Card>

      <Card className="flex flex-col lg:col-span-2">
        <CardHeader title="Maiores descontos" description="Itens que mais pesam na folha deste mês." />
        <div className="min-h-64 flex-1 px-3 py-4">
          {topDeductions.length > 0 ? (
            <ResponsiveContainer initialDimension={chartInitialSize} width="100%" height="100%" minHeight={240}>
              <BarChart data={topDeductions} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }} barSize={18}>
                <CartesianGrid horizontal={false} stroke={chartColors.grid} strokeDasharray="3 3" />
                <XAxis type="number" hide />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={136}
                  tick={axisTick}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<BarTooltip />} cursor={{ fill: chartColors.cursor }} />
                <Bar
                  dataKey="value"
                  fill={chartColors.expense}
                  radius={[0, 4, 4, 0]}
                  background={{ fill: chartColors.track, radius: 4 }}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState compact icon={<BarChart3 />} title="Sem descontos neste holerite" />
          )}
        </div>
      </Card>
    </div>
  );
};

export default PayrollChart;
