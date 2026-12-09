import React, { useState, useEffect } from 'react';
import type { QuerySnippet } from '../../types';
import { useApp } from '../../context/AppContext';
import { X, Database, Trash2 } from 'lucide-react';

interface QueryModalProps {
  query: QuerySnippet | null;
  isOpen: boolean;
  onClose: () => void;
}

const COMMON_ENGINES = [
  'PostgreSQL',
  'MySQL',
  'SQLite',
  'Git',
  'Docker',
  'Linux',
  'MongoDB',
  'Redis',
  'Nginx',
];

export const QueryModal: React.FC<QueryModalProps> = ({ query, isOpen, onClose }) => {
  const { addQuery, updateQuery, deleteQuery } = useApp();
  const [name, setName] = useState('');
  const [engine, setEngine] = useState('PostgreSQL');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (query) {
      setName(query.name);
      setEngine(query.engine);
      setCode(query.code);
      setDescription(query.description);
    } else {
      setName('');
      setEngine('PostgreSQL');
      setCode('');
      setDescription('');
    }
  }, [query, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !code.trim()) return;

    if (query) {
      updateQuery(query.id, {
        name: name.trim(),
        engine,
        code: code.trim(),
        description: description.trim(),
      });
    } else {
      addQuery({
        name: name.trim(),
        engine,
        code: code.trim(),
        description: description.trim(),
      });
    }
    onClose();
  };

  const handleDelete = () => {
    if (query && window.confirm('¿Seguro que deseas eliminar esta consulta?')) {
      deleteQuery(query.id);
      onClose();
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-md"
    >
      <div
        onClick={e => e.stopPropagation()}
        className="liquid-glass-elevated rounded-2xl w-full max-w-xl overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-900/10 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-indigo-500/15 border border-indigo-500/20 rounded-xl text-indigo-600 dark:text-indigo-400">
              <Database className="w-4 h-4" />
            </div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {query ? 'Editar Consulta / Comando' : 'Nueva Consulta o Comando'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-900 dark:hover:text-white p-1.5 rounded-lg hover:bg-slate-900/5 dark:hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
              Nombre de la consulta / comando <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              autoFocus
              placeholder="Ej: Listar índices duplicados en Postgres..."
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 liquid-glass-subtle rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                Motor / Herramienta
              </label>
              <select
                value={engine}
                onChange={e => setEngine(e.target.value)}
                className="w-full px-3.5 py-2.5 liquid-glass-subtle rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              >
                {COMMON_ENGINES.map(eng => (
                  <option key={eng} value={eng} className="dark:bg-slate-900">
                    {eng}
                  </option>
                ))}
                <option value="Personalizado" className="dark:bg-slate-900">Otro / Personalizado</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                Herramienta custom
              </label>
              <input
                type="text"
                placeholder="Ej: Redis, Kafka, K8s..."
                value={COMMON_ENGINES.includes(engine) ? '' : engine}
                onChange={e => setEngine(e.target.value)}
                className="w-full px-3.5 py-2.5 liquid-glass-subtle rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
              Descripción
            </label>
            <input
              type="text"
              placeholder="¿Para qué sirve o cuándo usarla?"
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 liquid-glass-subtle rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
              Código / Comando <span className="text-rose-500">*</span>
            </label>
            <textarea
              required
              rows={5}
              placeholder="SELECT ... o docker run ..."
              value={code}
              onChange={e => setCode(e.target.value)}
              className="w-full p-3.5 bg-slate-950 border border-slate-800/80 dark:border-white/10 rounded-xl text-slate-100 font-mono text-[13px] focus:outline-none focus:ring-2 focus:ring-indigo-500/40 resize-none leading-relaxed"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-900/10 dark:border-white/10">
            {query ? (
              <button
                type="button"
                onClick={handleDelete}
                className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 px-3 py-2 rounded-xl transition"
              >
                <Trash2 className="w-4 h-4" />
                Eliminar
              </button>
            ) : (
              <div></div>
            )}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-900/5 dark:hover:bg-white/10 rounded-xl transition"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 rounded-xl shadow-md shadow-indigo-500/25 transition active:scale-95"
              >
                {query ? 'Guardar Cambios' : 'Guardar Consulta'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
