import React, { useRef, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Download,
  Upload,
  Database,
  HardDrive,
  FileJson,
  Trash2,
  Sun,
  Moon,
  Palette,
} from 'lucide-react';

export const SettingsView: React.FC = () => {
  const {
    theme,
    setTheme,
    users,
    areas,
    tasks,
    notes,
    queries,
    inbox,
    dailyStandups,
    pomodoroSessions,
    endpoints,
    secrets,
    exportDatabase,
    importDatabase,
    importLocalTasks,
    wipeWorkspaceData,
    showToast,
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportBackup = async () => {
    const backupData = await exportDatabase();
    const jsonString = JSON.stringify(backupData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const dateStr = new Date().toISOString().split('T')[0];
    const a = document.createElement('a');
    a.href = url;
    a.download = `devhub_backup_${dateStr}.json`;
    a.click();

    URL.revokeObjectURL(url);
    showToast('Copia de seguridad descargada (.json)');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async event => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (!parsed || typeof parsed !== 'object') {
          throw new Error('Formato inválido');
        }

        await importDatabase(parsed);
        showToast('¡Base de datos restaurada correctamente!');
      } catch (err: any) {
        showToast('Error al importar archivo: ' + (err.message || 'JSON inválido'));
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleImportLocalTasks = async () => {
    try {
      const count = await importLocalTasks();
      showToast(
        count
          ? `Se importaron ${count} tareas locales al workspace compartido`
          : 'No hay tareas locales nuevas para importar en este equipo'
      );
    } catch (error) {
      showToast(
        `No se pudieron importar las tareas locales: ${
          error instanceof Error ? error.message : 'Error desconocido'
        }`
      );
    }
  };

  const handleWipeAllData = async () => {
    if (
      window.confirm(
        '¿Confirmas que deseas limpiar todos los datos operativos (tareas, apuntes, queries, etc.)? Los usuarios y áreas se conservarán.'
      )
    ) {
      await wipeWorkspaceData();
    }
  };

  const approxKb = useMemo(() => {
    const payload = JSON.stringify({
      users,
      areas,
      tasks,
      notes,
      queries,
      inbox,
      dailyStandups,
      pomodoroSessions,
      endpoints,
      secrets,
    });
    return (new Blob([payload]).size / 1024).toFixed(1);
  }, [users, areas, tasks, notes, queries, inbox, dailyStandups, pomodoroSessions, endpoints, secrets]);

  const summaryItems = [
    { label: 'Usuarios', count: users.length },
    { label: 'Áreas', count: areas.length },
    { label: 'Tareas', count: tasks.length },
    { label: 'Apuntes', count: notes.length },
    { label: 'Queries', count: queries.length },
    { label: 'Inbox', count: inbox.length },
    { label: 'Endpoints', count: endpoints.length },
    { label: 'Secretos', count: secrets.length },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Header Info */}
      <div className="liquid-glass rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-indigo-500/15 border border-indigo-500/25 rounded-2xl text-indigo-600 dark:text-indigo-400">
            <Database className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Base de Datos Compartida y Respaldo
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Datos compartidos en <strong>Supabase</strong> con exportación/importación JSON.
            </p>
          </div>
        </div>

        <span className="text-xs font-mono font-semibold px-3 py-1.5 rounded-full bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 self-start sm:self-auto">
          ● Supabase activo
        </span>
      </div>

      {/* Theme Selector */}
      <div className="liquid-glass rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
          <Palette className="w-4.5 h-4.5 text-indigo-500 dark:text-indigo-400" />
          <span>Apariencia (Liquid Glass)</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <button
            onClick={() => setTheme('light')}
            className={`p-4 rounded-2xl border text-left transition flex items-center justify-between ${
              theme === 'light'
                ? 'bg-white/90 border-indigo-500 ring-2 ring-indigo-500/30 shadow-md'
                : 'liquid-glass-subtle hover:bg-white/70 dark:hover:bg-white/10'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-amber-500/15 text-amber-500">
                <Sun className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">Tema Blanco / Claro</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Cristal traslúcido luminoso
                </div>
              </div>
            </div>
            {theme === 'light' && (
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-600 text-white">
                Activo
              </span>
            )}
          </button>

          <button
            onClick={() => setTheme('dark')}
            className={`p-4 rounded-2xl border text-left transition flex items-center justify-between ${
              theme === 'dark'
                ? 'bg-slate-900/90 border-indigo-500 ring-2 ring-indigo-500/30 shadow-md'
                : 'liquid-glass-subtle hover:bg-white/70 dark:hover:bg-white/10'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-indigo-500/20 text-indigo-400">
                <Moon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">Tema Oscuro</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Cristal nocturno profundo
                </div>
              </div>
            </div>
            {theme === 'dark' && (
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-600 text-white">
                Activo
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Backup and Restore Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <div className="liquid-card rounded-2xl p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-bold text-sm">
              <Download className="w-4.5 h-4.5" />
              <span>Exportar Respaldo (HU-13)</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Descarga toda la base de datos (<code className="font-mono">.json</code>), incluyendo usuarios, áreas, tareas, apuntes, queries y métricas.
            </p>
          </div>

          <button
            onClick={handleExportBackup}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white rounded-xl text-sm font-semibold transition active:scale-95 shadow-md shadow-indigo-500/25"
          >
            <FileJson className="w-4 h-4" />
            <span>Descargar Copia (.json)</span>
          </button>
        </div>

        <div className="liquid-card rounded-2xl p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-sm">
              <Upload className="w-4.5 h-4.5" />
              <span>Restaurar Copia</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Carga un respaldo <code className="font-mono">.json</code> para restaurar datos en el workspace compartido.
            </p>
          </div>

          <div>
            <input
              type="file"
              ref={fileInputRef}
              accept=".json"
              onChange={handleImportFile}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 liquid-glass-subtle hover:bg-white/80 dark:hover:bg-white/10 text-slate-800 dark:text-slate-100 rounded-xl text-sm font-semibold transition active:scale-95"
            >
              <Upload className="w-4 h-4" />
              <span>Seleccionar Archivo</span>
            </button>
          </div>
        </div>

        <div className="liquid-card rounded-2xl p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold text-sm">
              <HardDrive className="w-4.5 h-4.5" />
              <span>Migrar tareas de este equipo</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Agrega al workspace las tareas guardadas localmente en este navegador. Las tareas compartidas existentes se conservan.
            </p>
          </div>

          <button
            onClick={() => void handleImportLocalTasks()}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 liquid-glass-subtle hover:bg-white/80 dark:hover:bg-white/10 text-slate-800 dark:text-slate-100 rounded-xl text-sm font-semibold transition active:scale-95"
          >
            <HardDrive className="w-4 h-4" />
            <span>Importar tareas locales</span>
          </button>
        </div>
      </div>

      {/* Storage Breakdown Summary */}
      <div className="liquid-glass rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <HardDrive className="w-4.5 h-4.5 text-indigo-500 dark:text-indigo-400" />
            <span>Datos en Supabase</span>
          </h3>
          <span className="text-xs font-mono font-semibold px-2.5 py-1 rounded-full liquid-glass-subtle text-slate-600 dark:text-slate-300">
            Tamaño: {approxKb} KB
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {summaryItems.map(item => (
            <div key={item.label} className="p-3.5 liquid-glass-subtle rounded-xl">
              <span className="text-slate-500 dark:text-slate-400 text-xs uppercase font-semibold">
                {item.label}
              </span>
              <p className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
                {item.count}
              </p>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-slate-900/10 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-sm font-bold text-rose-600 dark:text-rose-400">Limpiar Datos Operativos</span>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Vacía para todos los usuarios las tareas, apuntes, queries y métricas, conservando las cuentas y áreas.
            </p>
          </div>

          <button
            onClick={handleWipeAllData}
            className="flex items-center gap-2 px-4 py-2 bg-rose-500/12 hover:bg-rose-600 text-rose-600 dark:text-rose-400 hover:text-white border border-rose-500/25 rounded-xl text-xs font-semibold transition self-start sm:self-auto"
          >
            <Trash2 className="w-4 h-4" />
            <span>Limpiar Datos</span>
          </button>
        </div>
      </div>
    </div>
  );
};
