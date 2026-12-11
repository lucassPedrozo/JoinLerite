import React from 'react';
import { FileCode, FileText, FileDown } from 'lucide-react';
import { Holerite } from '../types';
import { getPdfUrl, getXmlUrl } from '../services/api';
import { usePrivacy } from '../context/PrivacyContext';
import { pluralize } from '../utils/format';
import { getAdvance, getNetPay, periodLabel } from '../utils/payroll';
import {
  Badge, Button, ButtonLink, Card, CardHeader, ConfirmDeleteButton, Table, TBody, Td, Th, THead, Tr,
} from './ui';

interface FileHistoryProps {
  holerites: Holerite[];
  onView: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function FileHistory({ holerites, onView, onDelete }: FileHistoryProps) {
  const { money, text } = usePrivacy();

  return (
    <Card>
      <CardHeader
        icon={<FileText />}
        title="Histórico de arquivos"
        description="Holerites importados, por competência."
        action={<Badge>{pluralize(holerites.length, 'registro', 'registros')}</Badge>}
      />
      <Table>
        <THead>
          <Th>Período</Th>
          <Th className="hidden lg:table-cell">Funcionário</Th>
          <Th align="right" className="hidden sm:table-cell">Bruto</Th>
          <Th align="right" className="hidden sm:table-cell">Líquido</Th>
          <Th align="center" className="hidden md:table-cell">Arquivos</Th>
          <Th align="right"><span className="sr-only">Ações</span></Th>
        </THead>
        <TBody>
          {holerites.map(h => {
            const advance = getAdvance(h);
            return (
              <Tr key={h.id}>
                <Td className="whitespace-nowrap">
                  <div className="font-medium text-slate-900">{periodLabel(h)}</div>
                  <div className="mt-0.5 text-xs text-slate-500 tabular-nums sm:hidden">Líquido {money(getNetPay(h))}</div>
                </Td>
                <Td className="hidden max-w-56 truncate text-slate-600 lg:table-cell">{text(h.funcionario.nome)}</Td>
                <Td align="right" className="hidden font-medium whitespace-nowrap text-emerald-700 tabular-nums sm:table-cell">
                  {money(h.totais.bruto)}
                </Td>
                <Td align="right" className="hidden whitespace-nowrap tabular-nums sm:table-cell">
                  <div className="font-semibold text-slate-900">{money(getNetPay(h))}</div>
                  {advance && (
                    <div className="mt-0.5 text-xs text-slate-500">
                      {money(h.totais.liquido)} + adiant. {money(advance.valor)}
                    </div>
                  )}
                </Td>
                <Td align="center" className="hidden md:table-cell">
                  {h.fileId ? (
                    <div className="inline-flex items-center gap-1">
                      <ButtonLink variant="ghost" size="sm" href={getPdfUrl(h.fileId)} aria-label={`Baixar PDF de ${periodLabel(h)}`}>
                        <FileDown /> PDF
                      </ButtonLink>
                      <ButtonLink variant="ghost" size="sm" href={getXmlUrl(h.fileId)} aria-label={`Baixar XML de ${periodLabel(h)}`}>
                        <FileCode /> XML
                      </ButtonLink>
                    </div>
                  ) : (
                    <span className="text-slate-400" aria-label="Sem arquivos no servidor">—</span>
                  )}
                </Td>
                <Td align="right">
                  <div className="inline-flex items-center gap-1">
                    <Button variant="secondary" size="sm" onClick={() => onView(h.id)}>
                      Visualizar
                    </Button>
                    <ConfirmDeleteButton label={`Excluir ${periodLabel(h)}`} onConfirm={() => onDelete(h.id)} />
                  </div>
                </Td>
              </Tr>
            );
          })}
        </TBody>
      </Table>
    </Card>
  );
}
