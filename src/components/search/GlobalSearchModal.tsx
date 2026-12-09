import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { Search, X, CheckSquare, FileText, Terminal, CornerDownLeft } from 'lucide-react';

export const GlobalSearchModal: React.FC = () => {
  const {
    isSearchOpen,
    setIsSearchOpen,
    tasks,
    notes,
    queries,
    setActiveView,
    setSelectedNoteId,
    setSelectedTaskId,
  } = useApp();

  const [query, setQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'tasks' | 'notes' | 'queries'>('all');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isSearchOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isSearchOpen]);

  if (!isSearchOpen) return null;

  const taskResults = tasks
    .filter(t => {
      if (filterType !== 'all' && filterType !== 'tasks') return false;
      const q = query.toLowerCase().trim();
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        (t.description && t.description.toLowerCase().includes(q)) ||
        t.tags.some(tag => tag.toLowerCase().includes(q))
      );
    })
    .map(t => ({
      id: t.id,
      type: 'task' as const,
      title: t.title,
      subtitle: t.description || `Prioridad: ${t.priority} • Estado: ${t.status}`,
      tags: t.tags,
      badge: 'Tarea',
    }));

  const noteResults = notes
    .filter(n => {
      if (filterType !== 'all' && filterType !== 'notes') return false;
      const q = query.toLowerCase().trim();
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        n.tags.some(tag => tag.toLowerCase().includes(q))
      );
    })
    .map(n => ({
      id: n.id,
      type: 'note' as const,
      title: n.title,
      subtitle: n.content.replace(/#|\*|`|>|\[|\]/g, '').slice(0, 110),
      tags: n.tags,
      badge: n.type === 'error_log' ? 'Bitácora Error' : 'Apunte',
    }));

  const queryResults = queries
    .filter(snippet => {
      if (filterType !== 'all' && filterType !== 'queries') return false;
      const q = query.toLowerCase().trim();
      if (!q) return true;
      return (
        snippet.name.toLowerCase().includes(q) ||
        snippet.description.toLowerCase().includes(q) ||
        snippet.code.toLowerCase().includes(q) ||
        snippet.engine.toLowerCase().includes(q)
      );
    })
    .map(snippet => ({
      id: snippet.id,
      type: 'query' as const,
      title: snippet.name,
      subtitle: `${snippet.engine}: ${snippet.description || snippet.code.slice(0, 80)}`,
      tags: [snippet.engine],
      badge: 'Query / Cmd',
    }));

  const allResults = [...taskResults, ...noteResults, ...queryResults];

  const handleSelect = (item: (typeof allResults)[0]) => {
    if (item.type === 'task') {
      setSelectedTaskId(item.id);
      setActiveView('kanban');
    } else if (item.type === 'note') {
      setSelectedNoteId(item.id);
      setActiveView('notes');
    } else if (item.type === 'query') {
      setActiveView('queries');
    }
    setIsSearchOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1 < allResults.length ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 >= 0 ? prev - 1 : allResults.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (allResults[selectedIndex]) {
        handleSelect(allResults[selectedIndex]);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setIsSearchOpen(false);
    }
  };

  return (
    <div
      onClick={() => setIsSearchOpen(false)}
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 p-4 bg-slate-950/50 backdrop-blur-md"
    >
      <div
        onClick={e => e.stopPropagation()}
        className="w-full max-w-2xl liquid-glass-elevated rounded-2xl overflow-hidden flex flex-col"
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-900/10 dark:border-white/10">
          <Search className="w-5 h-5 text-indigo-500 dark:text-indigo-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Buscar por título, contenido, comando o #etiqueta..."
            value={query}
            onChange={e => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            className="w-full bg-transparent text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-sm focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <span className="hidden sm:inline-block text-[11px] font-mono text-slate-500 dark:text-slate-400 bg-slate-900/5 dark:bg-white/10 px-2 py-0.5 rounded-md">
            ESC
          </span>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 px-4 py-2 border-b border-slate-900/5 dark:border-white/10 bg-slate-900/[0.02] dark:bg-white/[0.02] text-xs overflow-x-auto">
          {[
            { id: 'all', label: `Todos (${tasks.length + notes.length + queries.length})` },
            { id: 'tasks', label: `Tareas (${tasks.length})` },
            { id: 'notes', label: `Apuntes (${notes.length})` },
            { id: 'queries', label: `Queries (${queries.length})` },
          ].map(pill => (
            <button
              key={pill.id}
              onClick={() => setFilterType(pill.id as any)}
              className={`px-3 py-1 rounded-lg transition whitespace-nowrap font-medium ${
                filterType === pill.id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-900/5 dark:hover:bg-white/10'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>

        {/* Results List */}
        <div className="max-h-[380px] overflow-y-auto p-2 space-y-1">
          {allResults.length === 0 ? (
            <div className="p-10 text-center text-slate-500 dark:text-slate-400 text-sm">
              {query ? `Sin resultados para "${query}"` : 'Escribe algo para buscar en tu workspace'}
            </div>
          ) : (
            allResults.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={`${item.type}-${item.id}`}
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`flex items-start gap-3 p-3 rounded-xl cursor-pointer transition ${
                    isSelected
                      ? 'bg-indigo-600/12 dark:bg-indigo-500/20 ring-1 ring-indigo-500/30'
                      : 'hover:bg-slate-900/5 dark:hover:bg-white/5'
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {item.type === 'task' ? (
                      <CheckSquare className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
                    ) : item.type === 'query' ? (
                      <Terminal className="w-4 h-4 text-amber-500 dark:text-amber-400" />
                    ) : (
                      <FileText className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="font-semibold text-sm text-slate-900 dark:text-white line-clamp-1">
                        {item.title}
                      </span>
                      <span
                        className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${
                          item.badge === 'Bitácora Error'
                            ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
                            : item.badge === 'Tarea'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : item.badge === 'Query / Cmd'
                            ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                            : 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300'
                        }`}
                      >
                        {item.badge}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 font-mono">
                      {item.subtitle}
                    </p>
                  </div>

                  {isSelected && (
                    <div className="self-center flex items-center text-indigo-600 dark:text-indigo-300 text-xs gap-1 font-mono font-medium">
                      <span>Abrir</span>
                      <CornerDownLeft className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer hints */}
        <div className="flex items-center justify-between px-4 py-2 border-t border-slate-900/5 dark:border-white/10 text-[11px] text-slate-500 dark:text-slate-400 font-mono">
          <div className="flex items-center gap-3">
            <span>↑↓ navegar</span>
            <span>↵ seleccionar</span>
            <span>ESC cerrar</span>
          </div>
          <span>Búsqueda instantánea</span>
        </div>
      </div>
    </div>
  );
};
