import React, { useState, useEffect } from 'react';
import type { Task, TaskPriority, TaskStatus } from '../../types';
import { useApp } from '../../context/AppContext';
import {
  X,
  Tag,
  Clock,
  CheckCircle2,
  Trash2,
  Link as LinkIcon,
  FileText,
  Terminal,
  ExternalLink,
  Plus,
  Search,
  Users,
  Building2,
} from 'lucide-react';

interface TaskModalProps {
  task: Task | null;
  isOpen: boolean;
  onClose: () => void;
  defaultStatus?: TaskStatus;
}

export const TaskModal: React.FC<TaskModalProps> = ({ task, isOpen, onClose, defaultStatus = 'todo' }) => {
  const {
    currentUser,
    users,
    areas,
    addTask,
    updateTask,
    deleteTask,
    notes,
    queries,
    setActiveView,
    setSelectedNoteId,
  } = useApp();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [status, setStatus] = useState<TaskStatus>(defaultStatus);
  const [assignedUserId, setAssignedUserId] = useState<string>('');
  const [areaId, setAreaId] = useState<string>('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [linkedResourceIds, setLinkedResourceIds] = useState<string[]>([]);

  const [isAttaching, setIsAttaching] = useState(false);
  const [attachSearchQuery, setAttachSearchQuery] = useState('');

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description || '');
      setPriority(task.priority);
      setStatus(task.status);
      setAssignedUserId(task.assignedUserId || '');
      setAreaId(task.areaId || '');
      setTags(task.tags || []);
      setLinkedResourceIds(task.linkedResourceIds || []);
    } else {
      setTitle('');
      setDescription('');
      setPriority('medium');
      setStatus(defaultStatus);
      setAssignedUserId(currentUser?.id || '');
      setAreaId(currentUser?.areaId || areas[0]?.id || '');
      setTags(['#Feature']);
      setLinkedResourceIds([]);
    }
    setTagInput('');
    setIsAttaching(false);
    setAttachSearchQuery('');
  }, [task, defaultStatus, isOpen, currentUser, areas]);

  if (!isOpen) return null;

  const handleAssigneeChange = (newUserId: string) => {
    setAssignedUserId(newUserId);
    if (newUserId) {
      const found = users.find(u => u.id === newUserId);
      if (found?.areaId) {
        setAreaId(found.areaId);
      }
    }
  };

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const trimmed = tagInput.trim();
      if (!trimmed) return;
      const formatted = trimmed.startsWith('#') ? trimmed : `#${trimmed}`;
      if (!tags.includes(formatted)) {
        setTags([...tags, formatted]);
      }
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  const handleAttachResource = (id: string) => {
    if (!linkedResourceIds.includes(id)) {
      const nextLinked = [...linkedResourceIds, id];
      setLinkedResourceIds(nextLinked);
      if (task) {
        updateTask(task.id, { linkedResourceIds: nextLinked });
      }
    }
    setIsAttaching(false);
    setAttachSearchQuery('');
  };

  const handleUnlinkResource = (id: string) => {
    const nextLinked = linkedResourceIds.filter(item => item !== id);
    setLinkedResourceIds(nextLinked);
    if (task) {
      updateTask(task.id, { linkedResourceIds: nextLinked });
    }
  };

  const handleOpenLinkedResource = (resource: { id: string; type: 'note' | 'query' }) => {
    onClose();
    if (resource.type === 'note') {
      setSelectedNoteId(resource.id);
      setActiveView('notes');
    } else {
      setActiveView('queries');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (task) {
      updateTask(task.id, {
        title: title.trim(),
        description: description.trim(),
        priority,
        status,
        assignedUserId: assignedUserId || null,
        areaId: areaId || null,
        tags,
        linkedResourceIds,
      });
    } else {
      addTask({
        title: title.trim(),
        description: description.trim(),
        priority,
        status,
        assignedUserId: assignedUserId || null,
        areaId: areaId || null,
        tags,
        linkedResourceIds,
      });
    }
    onClose();
  };

  const handleDelete = () => {
    if (task && window.confirm('¿Seguro que deseas eliminar esta tarea?')) {
      deleteTask(task.id);
      onClose();
    }
  };

  const linkedItems = linkedResourceIds
    .map(id => {
      const note = notes.find(n => n.id === id);
      if (note) {
        return {
          id: note.id,
          type: 'note' as const,
          title: note.title,
          badge: note.type === 'error_log' ? 'Bitácora Error' : 'Apunte',
        };
      }
      const query = queries.find(q => q.id === id);
      if (query) {
        return {
          id: query.id,
          type: 'query' as const,
          title: `${query.name} (${query.engine})`,
          badge: 'Query / Cmd',
        };
      }
      return null;
    })
    .filter(Boolean) as { id: string; type: 'note' | 'query'; title: string; badge: string }[];

  const availableResources = [
    ...notes.map(n => ({
      id: n.id,
      type: 'note' as const,
      title: n.title,
      badge: n.type === 'error_log' ? 'Bitácora Error' : 'Apunte',
    })),
    ...queries.map(q => ({
      id: q.id,
      type: 'query' as const,
      title: `${q.name} (${q.engine})`,
      badge: 'Query / Cmd',
    })),
  ].filter(item => {
    const isAlreadyLinked = linkedResourceIds.includes(item.id);
    const matchesSearch = item.title.toLowerCase().includes(attachSearchQuery.toLowerCase());
    return !isAlreadyLinked && matchesSearch;
  });

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-md"
    >
      <div
        onClick={e => e.stopPropagation()}
        className="liquid-glass-elevated rounded-2xl w-full max-w-xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-900/10 dark:border-white/10">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>
            {task ? 'Detalle de Tarea' : 'Nueva Tarea'}
          </h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-900 dark:hover:text-white p-1.5 rounded-lg hover:bg-slate-900/5 dark:hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
              Título <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              autoFocus
              placeholder="Ej: Implementar autenticación JWT..."
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 liquid-glass-subtle rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
              Descripción
            </label>
            <textarea
              rows={3}
              placeholder="Detalles adicionales, contexto o criterios..."
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 liquid-glass-subtle rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 resize-none"
            />
          </div>

          {/* Division by User & Area */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                <Users className="w-3.5 h-3.5 text-indigo-500" />
                Usuario asignado
              </label>
              <select
                value={assignedUserId}
                onChange={e => handleAssigneeChange(e.target.value)}
                className="w-full px-3.5 py-2.5 liquid-glass-subtle rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              >
                <option value="" className="dark:bg-slate-900">Sin asignar</option>
                {users.map(u => (
                  <option key={u.id} value={u.id} className="dark:bg-slate-900">
                    {u.fullName} (@{u.username})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                <Building2 className="w-3.5 h-3.5 text-indigo-500" />
                Área responsable
              </label>
              <select
                value={areaId}
                onChange={e => setAreaId(e.target.value)}
                className="w-full px-3.5 py-2.5 liquid-glass-subtle rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              >
                <option value="" className="dark:bg-slate-900">Sin área</option>
                {areas.map(a => (
                  <option key={a.id} value={a.id} className="dark:bg-slate-900">
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                Prioridad
              </label>
              <select
                value={priority}
                onChange={e => setPriority(e.target.value as TaskPriority)}
                className="w-full px-3.5 py-2.5 liquid-glass-subtle rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              >
                <option value="high" className="dark:bg-slate-900">Alta</option>
                <option value="medium" className="dark:bg-slate-900">Media</option>
                <option value="low" className="dark:bg-slate-900">Baja</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                Estado
              </label>
              <select
                value={status}
                onChange={e => setStatus(e.target.value as TaskStatus)}
                className="w-full px-3.5 py-2.5 liquid-glass-subtle rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              >
                <option value="todo" className="dark:bg-slate-900">Por hacer</option>
                <option value="in_progress" className="dark:bg-slate-900">En progreso</option>
                <option value="done" className="dark:bg-slate-900">Terminado</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
              Etiquetas (presiona Enter)
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {tags.map(tag => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono liquid-glass-subtle text-slate-700 dark:text-slate-200"
                >
                  <Tag className="w-3 h-3 text-slate-400" />
                  {tag}
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="text-slate-400 hover:text-rose-500 ml-0.5"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
            <input
              type="text"
              placeholder="#Bug, #Feature, #Estudio..."
              value={tagInput}
              onChange={e => setTagInput(e.target.value)}
              onKeyDown={handleAddTag}
              className="w-full px-3.5 py-2 liquid-glass-subtle rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
          </div>

          {/* HU-03: Vinculación Cruzada */}
          <div className="pt-3 border-t border-slate-900/10 dark:border-white/10 space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <LinkIcon className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
                <span>Recursos Enlazados (Apuntes & Queries)</span>
              </label>

              {!isAttaching && (
                <button
                  type="button"
                  onClick={() => setIsAttaching(true)}
                  className="flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Enlazar recurso</span>
                </button>
              )}
            </div>

            {isAttaching && (
              <div className="p-3 liquid-glass-subtle rounded-xl space-y-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    autoFocus
                    placeholder="Buscar apunte o query para enlazar..."
                    value={attachSearchQuery}
                    onChange={e => setAttachSearchQuery(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 liquid-glass-subtle rounded-lg text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
                  />
                </div>

                <div className="max-h-32 overflow-y-auto space-y-1 pr-1">
                  {availableResources.length === 0 ? (
                    <div className="text-slate-500 text-center py-2 text-xs">
                      No hay recursos disponibles
                    </div>
                  ) : (
                    availableResources.map(res => (
                      <button
                        key={res.id}
                        type="button"
                        onClick={() => handleAttachResource(res.id)}
                        className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-white/70 dark:hover:bg-white/10 text-left transition"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {res.type === 'note' ? (
                            <FileText className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                          ) : (
                            <Terminal className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                          )}
                          <span className="truncate text-slate-800 dark:text-slate-100 text-xs font-medium">
                            {res.title}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-500 shrink-0 ml-2">{res.badge}</span>
                      </button>
                    ))
                  )}
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setIsAttaching(false)}
                    className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white"
                  >
                    Cerrar
                  </button>
                </div>
              </div>
            )}

            {linkedItems.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                Sin recursos vinculados.
              </p>
            ) : (
              <div className="space-y-1.5">
                {linkedItems.map(item => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-2.5 rounded-xl liquid-glass-subtle text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => handleOpenLinkedResource(item)}
                      className="flex items-center gap-2 text-indigo-600 dark:text-indigo-300 hover:underline font-medium truncate text-left"
                      title="Abrir recurso"
                    >
                      {item.type === 'note' ? (
                        <FileText className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      ) : (
                        <Terminal className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      )}
                      <span className="truncate">{item.title}</span>
                      <ExternalLink className="w-3 h-3 text-slate-400 shrink-0" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleUnlinkResource(item.id)}
                      className="text-slate-400 hover:text-rose-500 p-1"
                      title="Desvincular"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Timestamps */}
          {task && (
            <div className="pt-3 border-t border-slate-900/10 dark:border-white/10 space-y-1 text-xs text-slate-500 dark:text-slate-400 font-mono">
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5" />
                <span>Creada: {new Date(task.createdAt).toLocaleString()}</span>
              </div>
              {task.completedAt && (
                <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Terminada: {new Date(task.completedAt).toLocaleString()}</span>
                </div>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-900/10 dark:border-white/10">
            {task ? (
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
                {task ? 'Guardar Cambios' : 'Crear Tarea'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
