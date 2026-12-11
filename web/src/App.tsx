import React, { useState } from 'react';
import { FolderOpen, LayoutDashboard, UploadCloud } from 'lucide-react';
import AppHeader, { Tab } from './components/layout/AppHeader';
import FileUploader from './components/FileUploader';
import FileHistory from './components/FileHistory';
import PayrollSidebar from './components/PayrollSidebar';
import PayrollDetail from './components/PayrollDetail';
import FinancialControl from './components/FinancialControl';
import { Button, Card, CardBody, EmptyState, PageHeader } from './components/ui';
import { useLocalStorage } from './hooks/useLocalStorage';
import { deleteServerFile } from './services/api';
import { Holerite, MonthFinancial, RecurringEntry } from './types';
import { sortByPeriod } from './utils/payroll';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('upload');
  const [holerites, setHolerites] = useLocalStorage<Holerite[]>('holerites', []);
  const [financialData, setFinancialData] = useLocalStorage<MonthFinancial[]>('financialData', []);
  const [recurringData, setRecurringData] = useLocalStorage<RecurringEntry[]>('recurringData', []);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const sortedHolerites = sortByPeriod(holerites);
  // Sem seleção explícita, abre a competência mais recente.
  const selected = holerites.find(h => h.id === selectedId) ?? sortedHolerites[sortedHolerites.length - 1];

  const handleDataLoaded = (data: Holerite[]) => {
    setHolerites(prev => {
      const newKeys = new Set(data.map(h => `${h.mes}-${h.ano}`));
      return [...prev.filter(h => !newKeys.has(`${h.mes}-${h.ano}`)), ...data];
    });
    if (holerites.length === 0 && data.length > 0) {
      setSelectedId(data[0].id);
      setActiveTab('analysis');
    }
  };

  const handleDelete = async (id: string) => {
    const h = holerites.find(x => x.id === id);
    if (h?.fileId) {
      try { await deleteServerFile(h.fileId); } catch { /* best-effort */ }
    }
    setHolerites(prev => prev.filter(x => x.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const openHolerite = (id: string) => {
    setSelectedId(id);
    setActiveTab('analysis');
  };

  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader
        activeTab={activeTab}
        onTabChange={setActiveTab}
        disabledTabs={holerites.length === 0 ? ['analysis'] : []}
      />

      <main key={activeTab} className="mx-auto w-full max-w-7xl flex-1 animate-fade-in px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {activeTab === 'upload' && (
          <div className="space-y-6">
            <Card>
              <PageHeader
                icon={<FolderOpen />}
                title="Importação de dados"
                subtitle="Envie holerites em PDF ou XML para alimentar o painel."
              />
              <CardBody className="py-8 sm:py-10">
                <FileUploader onDataLoaded={handleDataLoaded} />
              </CardBody>
            </Card>

            {holerites.length > 0 && (
              <FileHistory holerites={sortedHolerites} onView={openHolerite} onDelete={handleDelete} />
            )}
          </div>
        )}

        {activeTab === 'analysis' && (
          selected ? (
            <div className="flex flex-col gap-6 md:flex-row">
              <div className="md:w-60 md:shrink-0">
                <PayrollSidebar
                  holerites={sortedHolerites}
                  selectedId={selected.id}
                  onSelect={setSelectedId}
                  onDelete={handleDelete}
                />
              </div>
              <div className="min-w-0 flex-1">
                <PayrollDetail holerite={selected} />
              </div>
            </div>
          ) : (
            <Card>
              <EmptyState
                icon={<LayoutDashboard />}
                title="Nenhum holerite importado"
                description="Importe um holerite em PDF ou XML para ver o demonstrativo e os gráficos."
                action={
                  <Button onClick={() => setActiveTab('upload')}>
                    <UploadCloud /> Ir para importação
                  </Button>
                }
              />
            </Card>
          )
        )}

        {activeTab === 'financial' && (
          <FinancialControl
            holerites={holerites}
            financialData={financialData}
            setFinancialData={setFinancialData}
            recurringData={recurringData}
            setRecurringData={setRecurringData}
          />
        )}
      </main>
    </div>
  );
}

export default App;
