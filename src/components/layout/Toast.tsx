import React from 'react';
import { useApp } from '../../context/AppContext';
import { CheckCircle } from 'lucide-react';

export const Toast: React.FC = () => {
  const { toastMessage } = useApp();

  if (!toastMessage) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <div className="flex items-center gap-2.5 px-4 py-3 liquid-glass-elevated border-emerald-500/30 rounded-2xl">
        <CheckCircle className="w-4.5 h-4.5 text-emerald-500 dark:text-emerald-400 shrink-0" />
        <span className="text-sm font-medium text-slate-800 dark:text-slate-100">{toastMessage}</span>
      </div>
    </div>
  );
};
