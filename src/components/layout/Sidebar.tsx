import React from 'react';
import { useApp } from '../../context/AppContext';
import type { ActiveView } from '../../context/AppContext';
import {
  Kanban,
  FileText,
  Inbox,
  Terminal,
  Activity,
  Globe,
  Lock,
  Settings,
  Flame,
  Layers,
  Sun,
  Moon,
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const {
    activeView,
    setActiveView,
    tasks,
    notes,
    inbox,
    queries,
    endpoints,
    secrets,
    currentStreak,
    theme,
    toggleTheme,
  } = useApp();

  const activeTasksCount = tasks.filter(t => t.status !== 'done').length;

  const sections: {
    title: string;
    items: { id: ActiveView; label: string; icon: React.FC<{ className?: string }>; count?: number }[];
  }[] = [
    {
      title: 'Flujo Diario',
      items: [
        { id: 'kanban', label: 'Tablero Kanban', icon: Kanban, count: activeTasksCount },
        { id: 'notes', label: 'Conocimiento', icon: FileText, count: notes.length },
        { id: 'inbox', label: 'Bandeja Inbox', icon: Inbox, count: inbox.length },
      ],
    },
    {
      title: 'Herramientas Dev',
      items: [
        { id: 'queries', label: 'Queries & CLI', icon: Terminal, count: queries.length },
        { id: 'endpoints', label: 'Monitor APIs', icon: Globe, count: endpoints.length },
        { id: 'vault', label: 'Bóveda .env', icon: Lock, count: secrets.length },
      ],
    },
    {
      title: 'Productividad',
      items: [
        { id: 'metrics', label: 'Métricas & Enfoque', icon: Activity },
        { id: 'settings', label: 'Respaldo & Ajustes', icon: Settings },
      ],
    },
  ];

  return (
    <aside className="hidden md:flex w-64 liquid-glass rounded-2xl flex-col shrink-0 h-full select-none overflow-hidden">
      {/* Brand Header */}
      <div className="h-16 px-4 border-b border-slate-900/5 dark:border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 via-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/30 ring-1 ring-white/25">
            <Layers className="w-4.5 h-4.5" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-sm text-slate-900 dark:text-white tracking-tight leading-none">
              DevHub
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-tight mt-1">
              Liquid Workspace
            </span>
          </div>
        </div>

        <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded-full liquid-glass-subtle text-slate-600 dark:text-slate-300">
          Local
        </span>
      </div>

      {/* Navigation Groups */}
      <nav className="p-3 space-y-5 flex-1 overflow-y-auto">
        {sections.map(section => (
          <div key={section.title} className="space-y-1">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400/80 uppercase tracking-wider px-3 py-1">
              {section.title}
            </div>

            {section.items.map(item => {
              const Icon = item.icon;
              const isActive = activeView === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => setActiveView(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-150 ${
                    isActive
                      ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md shadow-indigo-500/25 ring-1 ring-white/20'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-white/10 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-white' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </div>

                  {typeof item.count === 'number' && item.count > 0 && (
                    <span
                      className={`text-[11px] font-mono font-semibold tabular-nums px-2 py-0.5 rounded-full ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-slate-900/5 dark:bg-white/10 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Footer Info: Theme switcher + Streak */}
      <div className="p-3 border-t border-slate-900/5 dark:border-white/10 space-y-2.5">
        <button
          onClick={() => setActiveView('metrics')}
          className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl liquid-glass-subtle hover:bg-white/70 dark:hover:bg-white/10 transition text-left"
        >
          <div className="flex items-center gap-2">
            <Flame className={`w-4 h-4 ${currentStreak > 0 ? 'text-amber-500' : 'text-slate-400'}`} />
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Racha activa
            </span>
          </div>
          <span className="text-xs font-mono font-bold tabular-nums text-amber-600 dark:text-amber-400">
            {currentStreak} {currentStreak === 1 ? 'día' : 'días'}
          </span>
        </button>

        <button
          onClick={toggleTheme}
          className="w-full flex items-center justify-between px-3 py-2 rounded-xl liquid-glass-subtle hover:bg-white/70 dark:hover:bg-white/10 transition text-xs font-medium text-slate-700 dark:text-slate-300"
        >
          <span className="flex items-center gap-2">
            {theme === 'dark' ? (
              <Moon className="w-3.5 h-3.5 text-indigo-400" />
            ) : (
              <Sun className="w-3.5 h-3.5 text-amber-500" />
            )}
            <span>{theme === 'dark' ? 'Modo Oscuro' : 'Modo Claro'}</span>
          </span>
          <span className="text-[11px] font-mono px-1.5 py-0.5 rounded-md bg-slate-900/5 dark:bg-white/10 text-slate-600 dark:text-slate-300">
            Cambiar
          </span>
        </button>
      </div>
    </aside>
  );
};
