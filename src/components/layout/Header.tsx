import React from 'react';
import { useApp } from '../../context/AppContext';
import type { ActiveView } from '../../context/AppContext';
import { QuickCaptureBar } from '../inbox/QuickCaptureBar';
import {
  Search,
  ChevronRight,
  Sparkles,
  Kanban,
  FileText,
  Terminal,
  Activity,
  Globe,
  Lock,
  Settings,
  Sun,
  Moon,
  Users,
  LogOut,
} from 'lucide-react';

const VIEW_TITLES: Record<ActiveView, { title: string; subtitle: string; icon: React.FC<{ className?: string }> }> = {
  kanban: { title: 'Tablero Kanban', subtitle: 'Tareas divididas por usuario y área', icon: Kanban },
  notes: { title: 'Base de Conocimiento', subtitle: 'Apuntes Markdown y bitácora de errores', icon: FileText },
  inbox: { title: 'Bandeja de Entrada', subtitle: 'Captura rápida de ideas y links', icon: Sparkles },
  queries: { title: 'Queries & Comandos', subtitle: 'Biblioteca SQL, Git y Docker', icon: Terminal },
  endpoints: { title: 'Monitor de Endpoints', subtitle: 'Catálogo de APIs y pruebas en vivo', icon: Globe },
  vault: { title: 'Bóveda .env', subtitle: 'Credenciales cifradas con PIN maestro', icon: Lock },
  metrics: { title: 'Métricas & Enfoque', subtitle: 'Pomodoro, racha y cierre diario', icon: Activity },
  users: { title: 'Usuarios & Áreas', subtitle: 'Gestión de accesos, roles y departamentos', icon: Users },
  settings: { title: 'Base de Datos & Ajustes', subtitle: 'IndexedDB, respaldo JSON y apariencia', icon: Settings },
};

const MOBILE_NAV: { id: ActiveView; label: string }[] = [
  { id: 'kanban', label: 'Kanban' },
  { id: 'notes', label: 'Apuntes' },
  { id: 'inbox', label: 'Inbox' },
  { id: 'queries', label: 'Queries' },
  { id: 'endpoints', label: 'APIs' },
  { id: 'vault', label: 'Bóveda' },
  { id: 'metrics', label: 'Métricas' },
  { id: 'users', label: 'Usuarios' },
  { id: 'settings', label: 'Ajustes' },
];

export const Header: React.FC = () => {
  const { activeView, setActiveView, setIsSearchOpen, tasks, theme, toggleTheme, logout } = useApp();
  const currentViewMeta = VIEW_TITLES[activeView] || VIEW_TITLES.kanban;
  const ViewIcon = currentViewMeta.icon;

  const activeTasksCount = tasks.filter(t => t.status !== 'done').length;

  return (
    <header className="liquid-glass rounded-2xl px-4 sm:px-5 py-2.5 flex flex-col gap-2.5 shrink-0 z-30">
      <div className="flex items-center justify-between gap-3 sm:gap-4">
        {/* Left: Breadcrumb / View indicator */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="p-2 rounded-xl bg-indigo-500/12 dark:bg-indigo-500/20 border border-indigo-500/20 text-indigo-600 dark:text-indigo-300 shrink-0">
            <ViewIcon className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium hidden lg:inline">
                Workspace
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 hidden lg:inline" />
              <h1 className="text-sm sm:text-[15px] font-bold text-slate-900 dark:text-white tracking-tight truncate">
                {currentViewMeta.title}
              </h1>
              {activeView === 'kanban' && activeTasksCount > 0 && (
                <span className="text-xs font-mono font-semibold tabular-nums px-2 py-0.5 rounded-full bg-indigo-500/12 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300">
                  {activeTasksCount}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 hidden xl:block truncate">
              {currentViewMeta.subtitle}
            </p>
          </div>
        </div>

        {/* Center: Quick Capture Bar (HU-01) */}
        <div className="flex-1 max-w-xl mx-2 hidden md:block">
          <QuickCaptureBar />
        </div>

        {/* Right controls: Search + Theme + Mobile Logout */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setIsSearchOpen(true)}
            className="flex items-center gap-2.5 px-3 py-2 liquid-glass-subtle hover:bg-white/80 dark:hover:bg-white/10 rounded-xl text-slate-600 dark:text-slate-300 text-xs sm:text-[13px] font-medium transition group"
            title="Búsqueda global instantánea (Ctrl+K)"
          >
            <Search className="w-4 h-4 text-slate-500 dark:text-slate-400 group-hover:text-indigo-500 dark:group-hover:text-indigo-400 transition" />
            <span className="hidden sm:inline">Buscar...</span>
            <kbd className="hidden sm:inline-flex items-center text-[11px] font-mono bg-slate-900/5 dark:bg-white/10 px-1.5 py-0.5 rounded-md text-slate-600 dark:text-slate-300">
              ⌘K
            </kbd>
          </button>

          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl liquid-glass-subtle hover:bg-white/80 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 transition"
            title={theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
            aria-label="Cambiar tema"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-600" />
            )}
          </button>

          <button
            onClick={logout}
            className="md:hidden p-2 rounded-xl liquid-glass-subtle text-slate-500 hover:text-rose-500 transition"
            title="Cerrar sesión"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Mobile Navigation Tabs */}
      <div className="flex md:hidden items-center gap-1.5 overflow-x-auto pb-0.5">
        {MOBILE_NAV.map(item => (
          <button
            key={item.id}
            onClick={() => setActiveView(item.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
              activeView === item.id
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'liquid-glass-subtle text-slate-600 dark:text-slate-300'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
    </header>
  );
};
