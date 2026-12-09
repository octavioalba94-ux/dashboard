import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import type { QuerySnippet } from '../../types';
import { QueryModal } from './QueryModal';
import {
  Copy,
  Check,
  Plus,
  Search,
  Terminal,
  Database,
  Edit2,
  Trash2,
} from 'lucide-react';

export const QueriesView: React.FC = () => {
  const { queries, deleteQuery, showToast } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEngine, setSelectedEngine] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedQueryForEdit, setSelectedQueryForEdit] = useState<QuerySnippet | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleCopy = (snippet: QuerySnippet) => {
    navigator.clipboard.writeText(snippet.code);
    setCopiedId(snippet.id);
    showToast('¡Copiado al portapapeles!');
    setTimeout(() => {
      setCopiedId(null);
    }, 2000);
  };

  const handleOpenCreateModal = () => {
    setSelectedQueryForEdit(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (snippet: QuerySnippet) => {
    setSelectedQueryForEdit(snippet);
    setIsModalOpen(true);
  };

  const handleDelete = (snippet: QuerySnippet) => {
    if (window.confirm(`¿Eliminar la consulta "${snippet.name}"?`)) {
      deleteQuery(snippet.id);
    }
  };

  const allEngines = Array.from(new Set(queries.map(q => q.engine)));

  const filteredQueries = queries.filter(q => {
    const matchesSearch =
      q.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.engine.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesEngine = selectedEngine === 'all' || q.engine === selectedEngine;

    return matchesSearch && matchesEngine;
  });

  const getEngineBadgeColor = (engine: string) => {
    switch (engine.toLowerCase()) {
      case 'postgresql':
        return 'bg-sky-500/12 text-sky-700 dark:text-sky-300 border-sky-500/25';
      case 'mysql':
        return 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/25';
      case 'git':
        return 'bg-orange-500/12 text-orange-700 dark:text-orange-300 border-orange-500/25';
      case 'docker':
        return 'bg-blue-500/12 text-blue-700 dark:text-blue-300 border-blue-500/25';
      case 'linux':
        return 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25';
      case 'sqlite':
        return 'bg-purple-500/12 text-purple-700 dark:text-purple-300 border-purple-500/25';
      default:
        return 'bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 border-indigo-500/25';
    }
  };

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* Top Filter Bar */}
      <div className="liquid-glass rounded-2xl p-3.5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-1 max-w-lg">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar por comando, nombre, motor o descripción..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 liquid-glass-subtle rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
          </div>
        </div>

        <button
          onClick={handleOpenCreateModal}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white rounded-xl text-xs sm:text-sm font-semibold transition active:scale-95 shadow-md shadow-indigo-500/25"
        >
          <Plus className="w-4 h-4" />
          <span>Nueva Consulta</span>
        </button>
      </div>

      {/* Engine Filter Pills */}
      {allEngines.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5 text-xs">
          <button
            onClick={() => setSelectedEngine('all')}
            className={`px-3 py-1.5 rounded-xl font-semibold transition whitespace-nowrap ${
              selectedEngine === 'all'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'liquid-glass-subtle text-slate-600 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-white/10'
            }`}
          >
            Todos ({queries.length})
          </button>
          {allEngines.map(eng => (
            <button
              key={eng}
              onClick={() => setSelectedEngine(eng)}
              className={`px-3 py-1.5 rounded-xl font-semibold transition whitespace-nowrap ${
                selectedEngine === eng
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'liquid-glass-subtle text-slate-600 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-white/10'
              }`}
            >
              {eng} ({queries.filter(q => q.engine === eng).length})
            </button>
          ))}
        </div>
      )}

      {/* Queries Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1 overflow-y-auto pr-1">
        {queries.length === 0 ? (
          <div className="col-span-full py-16 text-center liquid-glass rounded-2xl p-8">
            <Terminal className="w-12 h-12 text-slate-400 dark:text-slate-500 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Biblioteca sin consultas</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto mt-1.5 mb-6 leading-relaxed">
              Guarda tus consultas SQL (PostgreSQL, MySQL) o comandos de consola (Git, Docker) frecuentes para copiarlos con un clic.
            </p>
            <button
              onClick={handleOpenCreateModal}
              className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white rounded-xl text-sm font-semibold transition active:scale-95 shadow-md shadow-indigo-500/25"
            >
              + Agregar Primera Consulta
            </button>
          </div>
        ) : filteredQueries.length === 0 ? (
          <div className="col-span-full py-12 text-center text-slate-500 dark:text-slate-400 text-sm">
            No hay consultas que coincidan con la búsqueda
          </div>
        ) : (
          filteredQueries.map(snippet => {
            const isCopied = copiedId === snippet.id;

            return (
              <div
                key={snippet.id}
                className="group liquid-card rounded-2xl p-5 flex flex-col justify-between space-y-3.5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold font-mono px-2.5 py-0.5 rounded-lg border ${getEngineBadgeColor(
                        snippet.engine
                      )}`}
                    >
                      {snippet.engine.toLowerCase().includes('sql') ||
                      snippet.engine.toLowerCase().includes('postgres') ||
                      snippet.engine.toLowerCase().includes('mysql') ? (
                        <Database className="w-3.5 h-3.5" />
                      ) : (
                        <Terminal className="w-3.5 h-3.5" />
                      )}
                      {snippet.engine}
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenEditModal(snippet)}
                        className="text-slate-400 hover:text-slate-900 dark:hover:text-white p-1.5 rounded-lg hover:bg-slate-900/5 dark:hover:bg-white/10 transition"
                        title="Editar consulta"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(snippet)}
                        className="text-slate-400 hover:text-rose-500 p-1.5 rounded-lg hover:bg-rose-500/10 transition"
                        title="Eliminar consulta"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-300 transition">
                    {snippet.name}
                  </h3>

                  {snippet.description && (
                    <p className="text-[13px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                      {snippet.description}
                    </p>
                  )}
                </div>

                {/* Code box */}
                <div className="relative rounded-xl overflow-hidden bg-slate-950 border border-slate-800/80 dark:border-white/10 shadow-inner">
                  <pre className="p-4 pr-24 text-[13px] text-slate-100 font-mono overflow-x-auto max-h-48 leading-relaxed">
                    <code>{snippet.code}</code>
                  </pre>

                  <div className="absolute top-2.5 right-2.5 flex items-center">
                    <button
                      onClick={() => handleCopy(snippet)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition shadow-sm ${
                        isCopied
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-800/90 hover:bg-indigo-600 text-slate-200 hover:text-white border border-slate-700'
                      }`}
                      title="Copiar al portapapeles"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>¡Copiado!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copiar</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="text-xs text-slate-500 dark:text-slate-400 font-mono pt-1.5 border-t border-slate-900/5 dark:border-white/10 flex items-center justify-between">
                  <span>Creado: {new Date(snippet.createdAt).toLocaleDateString()}</span>
                  <span>{snippet.code.split('\n').length} líneas</span>
                </div>
              </div>
            );
          })
        )}
      </div>

      <QueryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        query={selectedQueryForEdit}
      />
    </div>
  );
};
