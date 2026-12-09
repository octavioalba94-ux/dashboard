import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { Toast } from './components/layout/Toast';
import { KanbanBoard } from './components/kanban/KanbanBoard';
import { NotesView } from './components/notes/NotesView';
import { InboxView } from './components/inbox/InboxView';
import { QueriesView } from './components/queries/QueriesView';
import { MetricsView } from './components/metrics/MetricsView';
import { EndpointsView } from './components/endpoints/EndpointsView';
import { VaultView } from './components/vault/VaultView';
import { SettingsView } from './components/settings/SettingsView';
import { GlobalSearchModal } from './components/search/GlobalSearchModal';

const MainLayout: React.FC = () => {
  const { activeView } = useApp();

  return (
    <div className="ambient-canvas relative flex h-screen overflow-hidden text-slate-900 dark:text-slate-100 transition-colors duration-300">
      {/* Subtle architectural background mesh + luminous orbs for Liquid Glass depth */}
      <div className="pointer-events-none fixed inset-0 ambient-grid z-0" />
      <div className="pointer-events-none fixed -top-32 -left-24 w-[460px] h-[460px] rounded-full bg-indigo-400/20 dark:bg-indigo-600/20 blur-[110px] z-0" />
      <div className="pointer-events-none fixed top-1/3 -right-32 w-[420px] h-[420px] rounded-full bg-sky-400/20 dark:bg-sky-500/15 blur-[110px] z-0" />
      <div className="pointer-events-none fixed -bottom-36 left-1/3 w-[500px] h-[380px] rounded-full bg-violet-400/15 dark:bg-violet-600/15 blur-[120px] z-0" />

      {/* App Shell Container */}
      <div className="relative z-10 flex w-full h-full p-2.5 sm:p-3.5 gap-3 sm:gap-4 overflow-hidden">
        {/* Floating Liquid Glass Sidebar */}
        <Sidebar />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden gap-3 sm:gap-4">
          {/* Floating Liquid Glass Header */}
          <Header />

          {/* Main Scrollable Stage */}
          <main className="flex-1 overflow-y-auto px-1 sm:px-1.5 pb-4">
            {activeView === 'kanban' && <KanbanBoard />}
            {activeView === 'notes' && <NotesView />}
            {activeView === 'inbox' && <InboxView />}
            {activeView === 'queries' && <QueriesView />}
            {activeView === 'endpoints' && <EndpointsView />}
            {activeView === 'vault' && <VaultView />}
            {activeView === 'metrics' && <MetricsView />}
            {activeView === 'settings' && <SettingsView />}
          </main>
        </div>
      </div>

      {/* Global Spotlight Search Modal (Ctrl + K) */}
      <GlobalSearchModal />

      {/* Notification Toast */}
      <Toast />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}

export default App;
