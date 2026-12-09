import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import type { NoteType } from '../../types';
import { MarkdownRenderer } from './MarkdownRenderer';
import {
  Plus,
  Search,
  Tag,
  Save,
  Trash2,
  Eye,
  Edit3,
  Columns,
  Bold,
  Heading1,
  List,
  Link as LinkIcon,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Copy,
} from 'lucide-react';

export const NotesView: React.FC = () => {
  const { notes, addNote, updateNote, deleteNote, selectedNoteId, setSelectedNoteId, showToast } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState<'all' | NoteType>('all');
  const [viewMode, setViewMode] = useState<'split' | 'edit' | 'preview'>('split');
  const [tagInput, setTagInput] = useState('');
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'dirty'>('saved');
  const [lastSavedTime, setLastSavedTime] = useState<string>('');

  const currentNote = notes.find(n => n.id === selectedNoteId) || (notes.length > 0 ? notes[0] : null);

  // Local editing states
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [errorDetails, setErrorDetails] = useState({
    errorMessage: '',
    cause: '',
    solution: '',
  });

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const autoSaveTimerRef = useRef<any>(null);

  useEffect(() => {
    if (currentNote) {
      setTitle(currentNote.title);
      setContent(currentNote.content);
      setTags(currentNote.tags || []);
      if (currentNote.errorDetails) {
        setErrorDetails(currentNote.errorDetails);
      } else {
        setErrorDetails({ errorMessage: '', cause: '', solution: '' });
      }
      setSaveStatus('saved');
      setLastSavedTime(new Date(currentNote.updatedAt).toLocaleTimeString());
    }
  }, [currentNote?.id]);

  const triggerAutoSave = (newTitle: string, newContent: string, newTags: string[], newErrorDetails?: any) => {
    if (!currentNote) return;
    setSaveStatus('dirty');

    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }

    autoSaveTimerRef.current = setTimeout(() => {
      setSaveStatus('saving');
      updateNote(currentNote.id, {
        title: newTitle,
        content: newContent,
        tags: newTags,
        errorDetails: newErrorDetails,
      });
      setSaveStatus('saved');
      setLastSavedTime(new Date().toLocaleTimeString());
    }, 900);
  };

  const handleTitleChange = (val: string) => {
    setTitle(val);
    triggerAutoSave(val, content, tags, currentNote?.type === 'error_log' ? errorDetails : undefined);
  };

  const handleContentChange = (val: string) => {
    setContent(val);
    triggerAutoSave(title, val, tags, currentNote?.type === 'error_log' ? errorDetails : undefined);
  };

  const handleErrorFieldChange = (field: 'errorMessage' | 'cause' | 'solution', val: string) => {
    const updated = { ...errorDetails, [field]: val };
    setErrorDetails(updated);

    const generatedMarkdown = `# Error: ${title || 'Sin Título'}\n\n### Mensaje de Error Exacto:\n\`\`\`\n${updated.errorMessage}\n\`\`\`\n\n### Causa del Problema:\n${updated.cause}\n\n### Solución Aplicada:\n${updated.solution}\n`;
    setContent(generatedMarkdown);
    triggerAutoSave(title, generatedMarkdown, tags, updated);
  };

  const handleManualSave = () => {
    if (!currentNote) return;
    if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    updateNote(currentNote.id, {
      title,
      content,
      tags,
      errorDetails: currentNote.type === 'error_log' ? errorDetails : undefined,
    });
    setSaveStatus('saved');
    setLastSavedTime(new Date().toLocaleTimeString());
    showToast('¡Apunte guardado con éxito!');
  };

  const handleCopyMarkdown = () => {
    if (!currentNote) return;
    navigator.clipboard.writeText(content);
    showToast('Markdown copiado al portapapeles');
  };

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const trimmed = tagInput.trim();
      if (!trimmed) return;
      const formatted = trimmed.startsWith('#') ? trimmed : `#${trimmed}`;
      if (!tags.includes(formatted)) {
        const nextTags = [...tags, formatted];
        setTags(nextTags);
        triggerAutoSave(title, content, nextTags, currentNote?.type === 'error_log' ? errorDetails : undefined);
      }
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    const nextTags = tags.filter(t => t !== tagToRemove);
    setTags(nextTags);
    triggerAutoSave(title, content, nextTags, currentNote?.type === 'error_log' ? errorDetails : undefined);
  };

  const insertText = (before: string, after: string = '', defaultText: string = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = textarea.value.substring(start, end) || defaultText;

    const replacement = before + selectedText + after;
    const newContent =
      textarea.value.substring(0, start) +
      replacement +
      textarea.value.substring(end);

    setContent(newContent);
    triggerAutoSave(title, newContent, tags, currentNote?.type === 'error_log' ? errorDetails : undefined);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(
        start + before.length,
        start + before.length + selectedText.length
      );
    }, 0);
  };

  const insertCodeBlock = (lang: string) => {
    insertText(`\n\`\`\`${lang}\n`, '\n```\n', '// Código aquí...');
  };

  const handleCreateNote = (type: NoteType = 'note') => {
    if (type === 'error_log') {
      const note = addNote({
        title: 'Nuevo Registro de Error',
        tags: ['#Error'],
        type: 'error_log',
        errorDetails: {
          errorMessage: 'Pega el error exacto aquí...',
          cause: 'Explica la causa...',
          solution: 'Explica la solución...',
        },
        content: `# Registro de Error: Nuevo Registro\n\n### Mensaje de Error Exacto:\n\`\`\`\nError...\n\`\`\`\n\n### Causa del Problema:\n...\n\n### Solución Aplicada:\n...\n`,
      });
      setSelectedNoteId(note.id);
    } else {
      const note = addNote({
        title: 'Nuevo Apunte Técnico',
        tags: ['#Docs'],
        type: 'note',
        content: '# Nuevo Apunte\n\nComienza a redactar tu documentación, snippets o notas aquí...',
      });
      setSelectedNoteId(note.id);
    }
  };

  const allTags = Array.from(new Set(notes.flatMap(n => n.tags || [])));

  const filteredNotes = notes.filter(n => {
    const matchesSearch =
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesTag = selectedTag ? n.tags.includes(selectedTag) : true;
    const matchesType = typeFilter === 'all' || n.type === typeFilter;

    return matchesSearch && matchesTag && matchesType;
  });

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const charCount = content.length;

  return (
    <div className="flex flex-col lg:flex-row h-full gap-4">
      {/* Left Pane: Notes list */}
      <div className="w-full lg:w-80 flex flex-col liquid-glass rounded-2xl p-4 shrink-0 max-h-[calc(100vh-120px)]">
        <div className="space-y-3 pb-3 border-b border-slate-900/10 dark:border-white/10">
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
              Documentación
            </span>
            <span className="text-xs font-mono font-bold tabular-nums liquid-glass-subtle text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded-full">
              {notes.length}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleCreateNote('note')}
              className="flex items-center justify-center gap-1.5 px-3 py-2 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white rounded-xl text-xs font-semibold transition active:scale-95 shadow-md shadow-indigo-500/20"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Apunte</span>
            </button>
            <button
              onClick={() => handleCreateNote('error_log')}
              className="flex items-center justify-center gap-1.5 px-3 py-2 liquid-glass-subtle hover:bg-rose-500/10 text-slate-800 dark:text-slate-100 rounded-xl text-xs font-semibold transition active:scale-95"
              title="HU-05: Bitácora de Errores con plantilla estructurada"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
              <span>Error</span>
            </button>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar en apuntes..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 liquid-glass-subtle rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
          </div>

          {/* Type filter */}
          <div className="grid grid-cols-3 gap-1 p-1 liquid-glass-subtle rounded-xl text-xs">
            {[
              { id: 'all', label: 'Todos' },
              { id: 'note', label: 'Apuntes' },
              { id: 'error_log', label: 'Errores' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setTypeFilter(tab.id as any)}
                className={`py-1 rounded-lg font-medium transition ${
                  typeFilter === tab.id
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tag filters */}
          {allTags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 max-h-16 overflow-y-auto pr-1">
              <button
                onClick={() => setSelectedTag(null)}
                className={`text-[11px] px-2 py-0.5 rounded-md font-medium transition ${
                  selectedTag === null
                    ? 'bg-indigo-600 text-white'
                    : 'liquid-glass-subtle text-slate-600 dark:text-slate-300'
                }`}
              >
                Todas
              </button>
              {allTags.map(tag => (
                <button
                  key={tag}
                  onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
                  className={`text-[11px] px-2 py-0.5 rounded-md font-mono transition ${
                    selectedTag === tag
                      ? 'bg-indigo-600 text-white'
                      : 'liquid-glass-subtle text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Note Items List */}
        <div className="flex-1 overflow-y-auto pt-3 space-y-2 pr-1">
          {notes.length === 0 ? (
            <div className="text-center py-10 px-3 text-slate-500 dark:text-slate-400 text-xs">
              Sin apuntes aún. Usa los botones superiores para redactar el primero.
            </div>
          ) : filteredNotes.length === 0 ? (
            <div className="text-center py-8 text-slate-500 dark:text-slate-400 text-xs">
              No hay coincidencias
            </div>
          ) : (
            filteredNotes.map(note => {
              const isSelected = note.id === currentNote?.id;
              const isError = note.type === 'error_log';

              return (
                <div
                  key={note.id}
                  onClick={() => setSelectedNoteId(note.id)}
                  className={`p-3 rounded-xl cursor-pointer transition border text-left space-y-1.5 ${
                    isSelected
                      ? 'bg-indigo-600/12 dark:bg-indigo-500/20 border-indigo-500/50 shadow-sm'
                      : 'liquid-glass-subtle border-transparent hover:border-indigo-500/30'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                        isError
                          ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
                          : 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300'
                      }`}
                    >
                      {isError ? 'Bitácora Error' : 'Markdown'}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      {new Date(note.updatedAt).toLocaleDateString()}
                    </span>
                  </div>

                  <h4 className="text-sm font-semibold text-slate-900 dark:text-white line-clamp-1">
                    {note.title || 'Sin título'}
                  </h4>

                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                    {note.content.replace(/#|\*|`|>|\[|\]/g, '').slice(0, 70)}
                  </p>

                  {note.tags && note.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {note.tags.map(tag => (
                        <span
                          key={tag}
                          className="text-[10px] font-mono text-slate-600 dark:text-slate-300 bg-slate-900/5 dark:bg-white/10 px-1.5 py-0.5 rounded"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right Pane: Editor & Preview */}
      {currentNote ? (
        <div className="flex-1 flex flex-col liquid-glass rounded-2xl overflow-hidden">
          {/* Top Note Bar */}
          <div className="p-4 border-b border-slate-900/10 dark:border-white/10 flex flex-col gap-3">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <input
                type="text"
                placeholder="Título del apunte..."
                value={title}
                onChange={e => handleTitleChange(e.target.value)}
                className="text-lg font-bold text-slate-900 dark:text-white bg-transparent border-b border-transparent hover:border-slate-300 dark:hover:border-white/20 focus:border-indigo-500 focus:outline-none transition pb-0.5 flex-1"
              />

              <div className="flex items-center flex-wrap gap-2 self-end sm:self-auto">
                <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mr-1 font-mono">
                  {saveStatus === 'saving' ? (
                    <span className="text-amber-500">Guardando...</span>
                  ) : saveStatus === 'saved' ? (
                    <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{lastSavedTime ? `Guardado ${lastSavedTime}` : 'Guardado'}</span>
                    </span>
                  ) : (
                    <span className="text-slate-400">Editando...</span>
                  )}
                </div>

                <div className="flex items-center liquid-glass-subtle rounded-xl p-0.5">
                  {[
                    { id: 'edit', icon: Edit3, title: 'Solo editor' },
                    { id: 'split', icon: Columns, title: 'Vista dividida' },
                    { id: 'preview', icon: Eye, title: 'Solo vista previa' },
                  ].map(m => {
                    const ModeIcon = m.icon;
                    return (
                      <button
                        key={m.id}
                        onClick={() => setViewMode(m.id as any)}
                        title={m.title}
                        className={`p-1.5 rounded-lg transition ${
                          viewMode === m.id
                            ? 'bg-indigo-600 text-white shadow-sm'
                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        <ModeIcon className="w-4 h-4" />
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={handleCopyMarkdown}
                  className="p-2 liquid-glass-subtle hover:bg-white/80 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 rounded-xl transition"
                  title="Copiar Markdown completo"
                >
                  <Copy className="w-4 h-4" />
                </button>

                <button
                  onClick={handleManualSave}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white text-xs font-semibold rounded-xl transition active:scale-95 shadow-sm"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Guardar</span>
                </button>

                <button
                  onClick={() => {
                    if (window.confirm('¿Eliminar este apunte?')) {
                      deleteNote(currentNote.id);
                    }
                  }}
                  className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-xl transition"
                  title="Eliminar apunte"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Tags section */}
            <div className="flex items-center flex-wrap gap-1.5">
              <Tag className="w-3.5 h-3.5 text-slate-400 mr-0.5" />
              {tags.map(tag => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-xs font-mono liquid-glass-subtle text-slate-700 dark:text-slate-200"
                >
                  {tag}
                  <button
                    onClick={() => handleRemoveTag(tag)}
                    className="text-slate-400 hover:text-rose-500"
                  >
                    ×
                  </button>
                </span>
              ))}
              <input
                type="text"
                placeholder="+ Etiqueta (Enter)"
                value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                onKeyDown={handleAddTag}
                className="px-2.5 py-1 liquid-glass-subtle rounded-lg text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 w-36"
              />
            </div>
          </div>

          {/* Structured Error Fields (HU-05) */}
          {currentNote.type === 'error_log' && (
            <div className="p-4 bg-rose-500/8 dark:bg-rose-950/25 border-b border-rose-500/20 space-y-3">
              <div className="flex items-center gap-2 text-rose-600 dark:text-rose-300 text-xs font-bold uppercase tracking-wider">
                <AlertTriangle className="w-4 h-4" />
                Plantilla Estructurada de Error (Mi StackOverflow)
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    1. Mensaje de Error Exacto:
                  </label>
                  <textarea
                    rows={2}
                    value={errorDetails.errorMessage}
                    onChange={e => handleErrorFieldChange('errorMessage', e.target.value)}
                    placeholder="Pega el mensaje de error o stack trace..."
                    className="w-full font-mono text-xs p-2.5 liquid-glass-subtle rounded-xl text-rose-600 dark:text-rose-300 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/40 resize-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    2. Causa del Problema:
                  </label>
                  <textarea
                    rows={2}
                    value={errorDetails.cause}
                    onChange={e => handleErrorFieldChange('cause', e.target.value)}
                    placeholder="¿Por qué ocurrió el problema?"
                    className="w-full text-xs p-2.5 liquid-glass-subtle rounded-xl text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/40 resize-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    3. Solución Aplicada:
                  </label>
                  <textarea
                    rows={2}
                    value={errorDetails.solution}
                    onChange={e => handleErrorFieldChange('solution', e.target.value)}
                    placeholder="¿Cómo se solucionó?"
                    className="w-full text-xs p-2.5 liquid-glass-subtle rounded-xl text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/40 resize-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Markdown Quick Toolbar */}
          {(viewMode === 'edit' || viewMode === 'split') && (
            <div className="px-4 py-2 border-b border-slate-900/5 dark:border-white/10 flex items-center flex-wrap gap-1.5 text-xs">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mr-1">
                Insertar:
              </span>
              <button
                onClick={() => insertText('# ', '', 'Título')}
                className="p-1.5 hover:bg-slate-900/5 dark:hover:bg-white/10 rounded-lg text-slate-600 dark:text-slate-300"
                title="Título H1"
              >
                <Heading1 className="w-4 h-4" />
              </button>
              <button
                onClick={() => insertText('**', '**', 'negrita')}
                className="p-1.5 hover:bg-slate-900/5 dark:hover:bg-white/10 rounded-lg text-slate-600 dark:text-slate-300"
                title="Negrita"
              >
                <Bold className="w-4 h-4" />
              </button>
              <button
                onClick={() => insertText('- ', '', 'Elemento')}
                className="p-1.5 hover:bg-slate-900/5 dark:hover:bg-white/10 rounded-lg text-slate-600 dark:text-slate-300"
                title="Lista"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                onClick={() => insertText('[', '](https://url.com)', 'enlace')}
                className="p-1.5 hover:bg-slate-900/5 dark:hover:bg-white/10 rounded-lg text-slate-600 dark:text-slate-300"
                title="Enlace"
              >
                <LinkIcon className="w-4 h-4" />
              </button>

              <div className="h-4 w-px bg-slate-900/10 dark:bg-white/10 mx-1"></div>

              <span className="text-[11px] text-slate-500 font-mono">Bloque:</span>
              {['javascript', 'typescript', 'sql', 'python', 'bash', 'json'].map(lang => (
                <button
                  key={lang}
                  onClick={() => insertCodeBlock(lang)}
                  className="px-2 py-0.5 liquid-glass-subtle hover:bg-indigo-600 hover:text-white text-[11px] rounded-md font-mono uppercase transition"
                >
                  {lang === 'javascript' ? 'JS' : lang === 'typescript' ? 'TS' : lang}
                </button>
              ))}
            </div>
          )}

          {/* Main Content Area */}
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-900/10 dark:divide-white/10 min-h-[420px]">
            {(viewMode === 'edit' || viewMode === 'split') && (
              <div className={`p-5 flex flex-col h-full ${viewMode === 'edit' ? 'col-span-2' : ''}`}>
                <textarea
                  ref={textareaRef}
                  value={content}
                  onChange={e => handleContentChange(e.target.value)}
                  placeholder="Redacta en Markdown... (# títulos, **negrita**, - listas, ``` código)..."
                  className="w-full flex-1 min-h-[380px] bg-transparent text-slate-800 dark:text-slate-100 font-mono text-sm leading-relaxed placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none resize-none"
                />
              </div>
            )}

            {(viewMode === 'preview' || viewMode === 'split') && (
              <div
                className={`p-6 overflow-y-auto bg-white/30 dark:bg-slate-950/25 h-full ${
                  viewMode === 'preview' ? 'col-span-2' : ''
                }`}
              >
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold mb-3">
                  Vista Previa
                </div>
                <MarkdownRenderer content={content} />
              </div>
            )}
          </div>

          {/* Editor Footer Stats */}
          <div className="px-5 py-2 border-t border-slate-900/5 dark:border-white/10 flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400">
            <span>{wordCount} palabras • {charCount} caracteres</span>
            <span>Actualizado: {new Date(currentNote.updatedAt).toLocaleString()}</span>
          </div>
        </div>
      ) : (
        /* Empty State */
        <div className="flex-1 flex flex-col items-center justify-center p-12 liquid-glass rounded-2xl text-center">
          <FileText className="w-12 h-12 text-slate-400 dark:text-slate-500 mb-3" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Base de conocimiento vacía</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mt-1.5 mb-6 leading-relaxed">
            Crea tu primer apunte técnico o registra una bitácora de error para tener tus soluciones siempre a mano.
          </p>
          <div className="flex flex-wrap justify-center items-center gap-3">
            <button
              onClick={() => handleCreateNote('note')}
              className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white rounded-xl text-sm font-semibold transition active:scale-95 shadow-md shadow-indigo-500/20"
            >
              + Nuevo Apunte Markdown
            </button>
            <button
              onClick={() => handleCreateNote('error_log')}
              className="px-5 py-2.5 liquid-glass-subtle hover:bg-rose-500/10 text-slate-800 dark:text-slate-100 rounded-xl text-sm font-semibold transition active:scale-95"
            >
              + Bitácora de Error
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
