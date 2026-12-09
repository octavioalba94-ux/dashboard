import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Inbox,
  CheckSquare,
  FileText,
  Trash2,
  Clock,
  Plus,
  Sparkles,
  ExternalLink,
  Edit2,
  Check,
  X,
} from 'lucide-react';

const extractFirstUrl = (text: string): string | null => {
  const match = text.match(/https?:\/\/[^\s]+/i);
  return match ? match[0] : null;
};

export const InboxView: React.FC = () => {
  const {
    inbox,
    addInboxItem,
    updateInboxItem,
    convertInboxToTask,
    convertInboxToNote,
    deleteInboxItem,
  } = useApp();

  const [inputText, setInputText] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    addInboxItem(inputText.trim());
    setInputText('');
  };

  const startEditing = (id: string, currentText: string) => {
    setEditingId(id);
    setEditingText(currentText);
  };

  const saveEdit = (id: string) => {
    if (editingText.trim()) {
      updateInboxItem(id, editingText.trim());
    }
    setEditingId(null);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Header Info */}
      <div className="liquid-glass rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/12 dark:bg-indigo-500/20 border border-indigo-500/20 text-indigo-600 dark:text-indigo-300">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Bandeja de Entrada (Inbox)
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Anota rápidamente ideas, links o pendientes y conviértelos con un clic.
              </p>
            </div>
          </div>
          <span className="text-xs font-mono font-bold tabular-nums px-3 py-1 rounded-full liquid-glass-subtle text-slate-700 dark:text-slate-200">
            {inbox.length} {inbox.length === 1 ? 'pendiente' : 'pendientes'}
          </span>
        </div>

        {/* Input */}
        <form onSubmit={handleSubmit} className="flex gap-2.5">
          <input
            type="text"
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            placeholder="Anota una idea, pendiente o link y presiona Enter..."
            className="flex-1 px-4 py-2.5 liquid-glass-subtle rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
          />
          <button
            type="submit"
            className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white rounded-xl text-sm font-semibold transition active:scale-95 shadow-md shadow-indigo-500/25 flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Guardar</span>
          </button>
        </form>
      </div>

      {/* Inbox List */}
      <div className="space-y-3">
        {inbox.length === 0 ? (
          <div className="text-center py-16 liquid-glass rounded-2xl p-8">
            <Inbox className="w-12 h-12 text-slate-400 dark:text-slate-500 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Bandeja vacía</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 max-w-md mx-auto">
              Usa el campo superior o la barra de captura rápida del encabezado para anotar ideas al instante.
            </p>
          </div>
        ) : (
          inbox.map(item => {
            const url = extractFirstUrl(item.text);
            const isEditing = editingId === item.id;

            return (
              <div
                key={item.id}
                className="liquid-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1 min-w-0 w-full">
                  {isEditing ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={editingText}
                        onChange={e => setEditingText(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === 'Enter') saveEdit(item.id);
                          if (e.key === 'Escape') setEditingId(null);
                        }}
                        autoFocus
                        className="flex-1 px-3 py-1.5 liquid-glass-subtle rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                      />
                      <button
                        onClick={() => saveEdit(item.id)}
                        className="p-1.5 bg-emerald-600 text-white rounded-lg"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="p-1.5 liquid-glass-subtle text-slate-500 rounded-lg"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <p className="text-sm text-slate-900 dark:text-slate-100 font-medium break-words leading-relaxed">
                      {item.text}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400 font-mono">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(item.createdAt).toLocaleString()}
                    </span>
                    {url && (
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:underline font-sans font-semibold"
                      >
                        <ExternalLink className="w-3 h-3" />
                        Abrir enlace
                      </a>
                    )}
                  </div>
                </div>

                {/* Conversion Buttons */}
                <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                  <button
                    onClick={() => convertInboxToTask(item.id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/12 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 rounded-xl text-xs font-semibold transition"
                    title="Convertir a tarea en el tablero Kanban"
                  >
                    <CheckSquare className="w-3.5 h-3.5" />
                    <span>A Tarea</span>
                  </button>

                  <button
                    onClick={() => convertInboxToNote(item.id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-500/12 hover:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-500/25 rounded-xl text-xs font-semibold transition"
                    title="Convertir a apunte en la base de conocimiento"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>A Apunte</span>
                  </button>

                  {!isEditing && (
                    <button
                      onClick={() => startEditing(item.id, item.text)}
                      className="p-1.5 text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-900/5 dark:hover:bg-white/10 rounded-lg transition"
                      title="Editar"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  )}

                  <button
                    onClick={() => deleteInboxItem(item.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-lg transition"
                    title="Eliminar"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
