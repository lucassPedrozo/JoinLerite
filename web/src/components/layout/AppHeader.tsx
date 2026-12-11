import React from 'react';
import { Eye, EyeOff, FolderOpen, LayoutDashboard, Wallet } from 'lucide-react';
import { usePrivacy } from '../../context/PrivacyContext';
import { cx } from '../../utils/cx';
import { Badge, IconButton } from '../ui';

export type Tab = 'upload' | 'analysis' | 'financial';

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'upload', label: 'Arquivos', icon: <FolderOpen /> },
  { id: 'analysis', label: 'Dashboard', icon: <LayoutDashboard /> },
  { id: 'financial', label: 'Financeiro', icon: <Wallet /> },
];

interface AppHeaderProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
  /** Abas indisponiveis no momento (ex.: Dashboard sem holerites importados). */
  disabledTabs?: Tab[];
}

export default function AppHeader({ activeTab, onTabChange, disabledTabs = [] }: AppHeaderProps) {
  const { hidden, toggle } = usePrivacy();

  const renderTabs = (mobile: boolean) =>
    TABS.map(tab => {
      const active = tab.id === activeTab;
      const disabled = disabledTabs.includes(tab.id);
      return (
        <button
          key={tab.id}
          type="button"
          onClick={() => onTabChange(tab.id)}
          disabled={disabled}
          aria-current={active ? 'page' : undefined}
          title={disabled ? 'Importe um holerite para liberar o dashboard' : undefined}
          className={cx(
            'inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium transition-colors',
            'focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none [&_svg]:size-4',
            'disabled:cursor-not-allowed disabled:opacity-40',
            mobile ? 'h-9 flex-1' : 'h-9 px-3.5',
            active ? 'bg-slate-100 text-slate-900' : 'text-slate-500 enabled:hover:bg-slate-50 enabled:hover:text-slate-800',
          )}
        >
          {tab.icon}
          {tab.label}
        </button>
      );
    });

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-8">
            <button
              type="button"
              onClick={() => onTabChange('upload')}
              className="flex items-center gap-2.5 rounded-lg focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              <img src="/assets/favicon.png" alt="" width={36} height={36} className="size-9 rounded-lg" />
              <span className="text-lg font-bold tracking-tight text-indigo-700">JoinLerite</span>
            </button>
            <nav aria-label="Principal" className="hidden items-center gap-1 sm:flex">
              {renderTabs(false)}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <IconButton
              label={hidden ? 'Mostrar valores' : 'Ocultar valores'}
              aria-pressed={hidden}
              onClick={toggle}
              icon={hidden ? <EyeOff /> : <Eye />}
              className={hidden ? 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100 hover:text-indigo-700' : undefined}
            />
            <Badge className="border border-slate-200 bg-white text-slate-500">v1.0</Badge>
          </div>
        </div>

        <nav aria-label="Principal" className="-mx-1 flex gap-1 pb-2 sm:hidden">
          {renderTabs(true)}
        </nav>
      </div>
    </header>
  );
}
