import React from 'react';
import { Briefcase, Calendar, FileCode, FileDown, FileText, TrendingDown, TrendingUp, User } from 'lucide-react';
import { Holerite, Lancamento } from '../types';
import { getPdfUrl, getXmlUrl } from '../services/api';
import { usePrivacy } from '../context/PrivacyContext';
import { MASKED_MONEY, pluralize } from '../utils/format';
import { getAdvance, getNetPay, periodLabel } from '../utils/payroll';
import PayrollChart from './PayrollChart';
import {
  Badge, ButtonLink, Card, CardFooter, CardHeader, EmptyState, PageHeader, StatGrid, StatTile,
  Table, TBody, Td, Th, THead, Tone, toneText, Tr,
} from './ui';

interface PayrollDetailProps {
  holerite: Holerite;
}

function LedgerCard({ title, icon, tone, items, total }: {
  title: string;
  icon: React.ReactNode;
  tone: Tone;
  items: Lancamento[];
  total: string;
}) {
  const { hidden } = usePrivacy();
  return (
    <Card className="flex flex-col">
      <CardHeader
        title={title}
        icon={icon}
        iconTone={tone}
        action={<Badge>{pluralize(items.length, 'item', 'itens')}</Badge>}
      />
      <div className="flex-1">
        {items.length === 0 ? (
          <EmptyState compact title="Nenhum lançamento" />
        ) : (
          <Table>
            <THead>
              <Th className="hidden w-16 sm:table-cell">Cód.</Th>
              <Th>Descrição</Th>
              <Th align="right" className="w-20">Ref.</Th>
              <Th align="right" className="w-28">Valor</Th>
            </THead>
            <TBody>
              {items.map((item, idx) => (
                <Tr key={`${item.codigo}-${idx}`}>
                  <Td className="hidden font-mono text-xs text-slate-500 sm:table-cell">{item.codigo}</Td>
                  <Td className="font-medium text-slate-700">{item.descricao}</Td>
                  <Td align="right" className="font-mono text-xs text-slate-500">
                    {item.referencia !== '0,00' ? item.referencia : ''}
                  </Td>
                  <Td align="right" className={`font-semibold whitespace-nowrap tabular-nums ${toneText[tone]}`}>
                    {hidden ? MASKED_MONEY : item.valorOriginal}
                  </Td>
                </Tr>
              ))}
            </TBody>
          </Table>
        )}
      </div>
      <CardFooter>
        <span className="text-sm font-medium text-slate-600">Subtotal</span>
        <span className={`text-base font-semibold tabular-nums ${toneText[tone]}`}>{total}</span>
      </CardFooter>
    </Card>
  );
}

const PayrollDetail: React.FC<PayrollDetailProps> = ({ holerite }) => {
  const { money, text, percent } = usePrivacy();
  const vencimentos = holerite.lancamentos.filter(l => l.tipo === 'vencimento');
  const descontos = holerite.lancamentos.filter(l => l.tipo === 'desconto');

  const bruto = holerite.totais.bruto || 0;
  const totalDesc = holerite.totais.totalDescontos || 0;
  const effectiveRate = bruto > 0 ? (totalDesc / bruto) * 100 : 0;
  const advance = getAdvance(holerite);
  const period = periodLabel(holerite);

  return (
    <div className="space-y-6">
      <Card>
        <PageHeader
          icon={<FileText />}
          title="Demonstrativo de pagamento"
          subtitle={`Referência: ${period}`}
          actions={holerite.fileId && (
            <>
              <ButtonLink variant="inverse" size="sm" href={getPdfUrl(holerite.fileId)} aria-label={`Baixar PDF de ${period}`}>
                <FileDown /> PDF
              </ButtonLink>
              <ButtonLink variant="inverse" size="sm" href={getXmlUrl(holerite.fileId)} aria-label={`Baixar XML de ${period}`}>
                <FileCode /> XML
              </ButtonLink>
            </>
          )}
        />

        <dl className="grid grid-cols-1 gap-x-6 gap-y-2 border-b border-slate-200 bg-slate-50 px-5 py-3.5 text-sm sm:px-6 md:grid-cols-3">
          <div className="flex min-w-0 items-center gap-2">
            <dt><User className="size-4 text-slate-400" /><span className="sr-only">Funcionário</span></dt>
            <dd className="truncate font-semibold text-slate-800">{text(holerite.funcionario.nome)}</dd>
          </div>
          <div className="flex min-w-0 items-center gap-2">
            <dt><Briefcase className="size-4 text-slate-400" /><span className="sr-only">Cargo</span></dt>
            <dd className="truncate text-slate-600">{text(holerite.funcionario.cargo)}</dd>
          </div>
          <div className="flex items-center gap-2 md:justify-end">
            <dt className="flex items-center gap-2 text-slate-500"><Calendar className="size-4 text-slate-400" />Admissão</dt>
            <dd className="text-slate-700 tabular-nums">{holerite.funcionario.admissao}</dd>
          </div>
        </dl>

        <StatGrid columns={3}>
          <StatTile label="Total de vencimentos" tone="income" value={money(bruto)} />
          <StatTile
            label="Total de descontos"
            tone="expense"
            value={
              <span className="flex flex-wrap items-baseline gap-2">
                {money(totalDesc)}
                <Badge tone="expense">{percent(effectiveRate)} do bruto</Badge>
              </span>
            }
          />
          <StatTile
            label="Valor líquido"
            emphasis
            value={money(getNetPay(holerite))}
            meta={advance && `${money(holerite.totais.liquido)} + adiantamento ${money(advance.valor)}`}
          />
        </StatGrid>
      </Card>

      <PayrollChart holerite={holerite} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <LedgerCard title="Vencimentos" icon={<TrendingUp />} tone="income" items={vencimentos} total={money(bruto)} />
        <LedgerCard title="Descontos" icon={<TrendingDown />} tone="expense" items={descontos} total={money(totalDesc)} />
      </div>
    </div>
  );
};

export default PayrollDetail;
