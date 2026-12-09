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
  Users,
  LogOut,
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const {
    activeView,
    setActiveView,
    currentUser,
    logout,
    users,
    areas,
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
  const currentUserArea = areas.find(a => a.id === currentUser?.areaId);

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
      title: 'Equipo & Sistema',
      items: [
        { id: 'metrics', label: 'Métricas & Enfoque', icon: Activity },
        { id: 'users', label: 'Usuarios & Áreas', icon: Users, count: users.length },
        { id: 'settings', label: 'Base de Datos & Ajustes', icon: Settings },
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
              IndexedDB Workspace
            </span>
          </div>
        </div>

        <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded-full liquid-glass-subtle text-emerald-600 dark:text-emerald-400">
          DB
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
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-150 ${isActive
                    ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md shadow-indigo-500/25 ring-1 ring-white/20'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-white/10 hover:text-slate-950 dark:hover:text-white'
                    }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-500 dark:text-slate-400'
                        }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </div>

                  {typeof item.count === 'number' && item.count > 0 && (
                    <span
                      className={`text-[11px] font-mono font-semibold tabular-nums px-2 py-0.5 rounded-full ${isActive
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

      {/* Footer Info: User Session + Streak + Theme */}
      <div className="p-3 border-t border-slate-900/5 dark:border-white/10 space-y-2">
        {currentUser && (
          <div className="p-2.5 rounded-xl liquid-glass-subtle flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                {currentUser.fullName.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {currentUser.fullName}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate font-mono">
                  @{currentUser.username}
                  {currentUserArea ? ` • ${currentUserArea.name}` : ''}
                </div>
              </div>
            </div>
            <button
              onClick={logout}
              title="Cerrar sesión"
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => setActiveView('metrics')}
            className="flex items-center justify-between px-2.5 py-2 rounded-xl liquid-glass-subtle hover:bg-white/70 dark:hover:bg-white/10 transition text-left"
          >
            <Flame className={`w-3.5 h-3.5 ${currentStreak > 0 ? 'text-amber-500' : 'text-slate-400'}`} />
            <span className="text-xs font-mono font-bold tabular-nums text-amber-600 dark:text-amber-400">
              {currentStreak}d
            </span>
          </button>

          <button
            onClick={toggleTheme}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl liquid-glass-subtle hover:bg-white/70 dark:hover:bg-white/10 transition text-xs font-medium text-slate-700 dark:text-slate-300"
            title="Cambiar tema"
          >
            {theme === 'dark' ? (
              <Sun className="w-3.5 h-3.5 text-amber-400" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-indigo-600" />
            )}
            <span>{theme === 'dark' ? 'Claro' : 'Oscuro'}</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
