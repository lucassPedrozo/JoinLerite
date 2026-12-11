import React, { createContext, useCallback, useContext, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import {
  formatCurrency, formatPercent, MASKED_MONEY, MASKED_PERCENT, MASKED_TEXT,
} from '../utils/format';

interface PrivacyValue {
  hidden: boolean;
  toggle: () => void;
  money: (value: number | undefined) => string;
  text: (value: string) => string;
  percent: (value: number) => string;
}

const PrivacyContext = createContext<PrivacyValue | null>(null);

export function PrivacyProvider({ children }: { children: React.ReactNode }) {
  const [hidden, setHidden] = useLocalStorage<boolean>('hideValues', false);
  const toggle = useCallback(() => setHidden(v => !v), [setHidden]);

  const value = useMemo<PrivacyValue>(() => ({
    hidden,
    toggle,
    money: v => (hidden ? MASKED_MONEY : formatCurrency(v)),
    text: v => (hidden ? MASKED_TEXT : v),
    percent: v => (hidden ? MASKED_PERCENT : formatPercent(v)),
  }), [hidden, toggle]);

  return <PrivacyContext.Provider value={value}>{children}</PrivacyContext.Provider>;
}

export function usePrivacy(): PrivacyValue {
  const ctx = useContext(PrivacyContext);
  if (!ctx) throw new Error('usePrivacy deve ser usado dentro de <PrivacyProvider>');
  return ctx;
}
