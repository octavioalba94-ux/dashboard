import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import type { Task, TaskStatus, TaskPriority, Area } from '../../types';
import { TaskModal } from './TaskModal';
import {
  Plus,
  Tag,
  Clock,
  CheckCircle2,
  Filter,
  Search,
  CheckSquare,
  Link as LinkIcon,
  Check,
  X,
  Users,
  Building2,
} from 'lucide-react';
import confetti from 'canvas-confetti';

const COLUMNS: { id: TaskStatus; title: string; dotColor: string }[] = [
  { id: 'todo', title: 'Por hacer', dotColor: 'bg-slate-400' },
  { id: 'in_progress', title: 'En progreso', dotColor: 'bg-indigo-500' },
  { id: 'done', title: 'Terminado', dotColor: 'bg-emerald-500' },
];

const AREA_BADGE_COLORS: Record<Area['color'], string> = {
  indigo: 'bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 border-indigo-500/25',
  emerald: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
  amber: 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/25',
  rose: 'bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/25',
  sky: 'bg-sky-500/12 text-sky-700 dark:text-sky-300 border-sky-500/25',
  purple: 'bg-purple-500/12 text-purple-700 dark:text-purple-300 border-purple-500/25',
};

export const KanbanBoard: React.FC = () => {
  const { tasks, users, areas, currentUser, moveTask, selectedTaskId, setSelectedTaskId } = useApp();
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalDefaultStatus, setModalDefaultStatus] = useState<TaskStatus>('todo');

  // Scope & Filters (division by user and area)
  const [scope, setScope] = useState<'all' | 'mine' | 'my_area'>('all');
  const [userFilter, setUserFilter] = useState<string>('all');
  const [areaFilter, setAreaFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'all' | TaskPriority>('all');
  const [tagFilter, setTagFilter] = useState<string>('all');
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<TaskStatus | null>(null);

  useEffect(() => {
    if (selectedTaskId) {
      const found = tasks.find(t => t.id === selectedTaskId);
      if (found) {
        setSelectedTask(found);
        setIsModalOpen(true);
      }
      setSelectedTaskId(null);
    }
  }, [selectedTaskId, tasks, setSelectedTaskId]);

  const handleOpenCreateModal = (status: TaskStatus = 'todo') => {
    setSelectedTask(null);
    setModalDefaultStatus(status);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (task: Task) => {
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('text/plain', taskId);
    setDraggedTaskId(taskId);
  };

  const handleDragOver = (e: React.DragEvent, status: TaskStatus) => {
    e.preventDefault();
    if (dragOverColumn !== status) setDragOverColumn(status);
  };

  const handleDrop = (e: React.DragEvent, targetStatus: TaskStatus) => {
    e.preventDefault();
    setDragOverColumn(null);
    const taskId = e.dataTransfer.getData('text/plain') || draggedTaskId;
    if (taskId) {
      const task = tasks.find(t => t.id === taskId);
      if (task && task.status !== targetStatus) {
        moveTask(taskId, targetStatus);
        if (targetStatus === 'done') {
          confetti({ particleCount: 45, spread: 55, origin: { y: 0.8 } });
        }
      }
    }
    setDraggedTaskId(null);
  };

  const allTags = Array.from(new Set(tasks.flatMap(t => t.tags || [])));

  const filteredTasks = tasks.filter(task => {
    if (scope === 'mine' && task.assignedUserId !== currentUser?.id) return false;
    if (scope === 'my_area' && task.areaId !== currentUser?.areaId) return false;

    if (userFilter !== 'all') {
      if (userFilter === 'unassigned' && task.assignedUserId) return false;
      if (userFilter !== 'unassigned' && task.assignedUserId !== userFilter) return false;
    }

    if (areaFilter !== 'all') {
      if (areaFilter === 'unassigned' && task.areaId) return false;
      if (areaFilter !== 'unassigned' && task.areaId !== areaFilter) return false;
    }

    const matchesSearch =
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (task.description && task.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
      task.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
    const matchesTag = tagFilter === 'all' || task.tags.includes(tagFilter);

    return matchesSearch && matchesPriority && matchesTag;
  });

  const getPriorityBadge = (priority: TaskPriority) => {
    switch (priority) {
      case 'high':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-300 bg-rose-500/12 px-2.5 py-0.5 rounded-full border border-rose-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span> Alta
          </span>
        );
      case 'medium':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300 bg-amber-500/12 px-2.5 py-0.5 rounded-full border border-amber-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span> Media
          </span>
        );
      case 'low':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-500/12 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Baja
          </span>
        );
    }
  };

  const myTasksCount = tasks.filter(t => t.assignedUserId === currentUser?.id).length;
  const myAreaCount = currentUser?.areaId
    ? tasks.filter(t => t.areaId === currentUser.areaId).length
    : 0;
  const doneCount = filteredTasks.filter(t => t.status === 'done').length;
  const completionPct = filteredTasks.length > 0 ? Math.round((doneCount / filteredTasks.length) * 100) : 0;

  const hasActiveFilters =
    scope !== 'all' ||
    userFilter !== 'all' ||
    areaFilter !== 'all' ||
    searchQuery !== '' ||
    priorityFilter !== 'all' ||
    tagFilter !== 'all';

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* Top Filter & User/Area Division Bar */}
      <div className="liquid-glass rounded-2xl p-3.5 flex flex-col gap-3">
        {/* Row 1: Scope Division Tabs + Search + New Task */}
        <div className="flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-3">
          {/* User / Area Scope Tabs */}
          <div className="flex items-center flex-wrap gap-1.5 p-1 liquid-glass-subtle rounded-xl text-xs font-semibold self-start">
            <button
              onClick={() => setScope('all')}
              className={`px-3 py-1.5 rounded-lg transition ${
                scope === 'all'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Todas ({tasks.length})
            </button>
            <button
              onClick={() => setScope('mine')}
              className={`px-3 py-1.5 rounded-lg transition ${
                scope === 'mine'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Mis Tareas ({myTasksCount})
            </button>
            {currentUser?.areaId && (
              <button
                onClick={() => setScope('my_area')}
                className={`px-3 py-1.5 rounded-lg transition ${
                  scope === 'my_area'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Mi Área ({myAreaCount})
              </button>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 justify-end">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar título, etiqueta o detalle..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 liquid-glass-subtle rounded-xl text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              />
            </div>

            {filteredTasks.length > 0 && (
              <div className="hidden 2xl:flex items-center gap-2 px-3 py-2 liquid-glass-subtle rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300">
                <span>Progreso:</span>
                <div className="w-16 h-2 rounded-full bg-slate-900/10 dark:bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-300"
                    style={{ width: `${completionPct}%` }}
                  />
                </div>
                <span className="font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                  {completionPct}%
                </span>
              </div>
            )}

            <button
              onClick={() => handleOpenCreateModal('todo')}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white rounded-xl text-xs sm:text-[13px] font-semibold transition active:scale-95 shadow-md shadow-indigo-500/25 ring-1 ring-white/20"
            >
              <Plus className="w-4 h-4" />
              <span>Nueva Tarea</span>
            </button>
          </div>
        </div>

        {/* Row 2: Area, User, Priority & Tag Filters */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-900/5 dark:border-white/10">
          <div className="flex items-center gap-1.5 liquid-glass-subtle rounded-xl px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300">
            <Building2 className="w-3.5 h-3.5 text-slate-400" />
            <span>Área:</span>
            <select
              value={areaFilter}
              onChange={e => setAreaFilter(e.target.value)}
              className="bg-transparent text-slate-900 dark:text-white font-semibold focus:outline-none cursor-pointer"
            >
              <option value="all" className="dark:bg-slate-900">Todas</option>
              {areas.map(a => (
                <option key={a.id} value={a.id} className="dark:bg-slate-900">
                  {a.name}
                </option>
              ))}
              <option value="unassigned" className="dark:bg-slate-900">Sin área</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 liquid-glass-subtle rounded-xl px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300">
            <Users className="w-3.5 h-3.5 text-slate-400" />
            <span>Usuario:</span>
            <select
              value={userFilter}
              onChange={e => setUserFilter(e.target.value)}
              className="bg-transparent text-slate-900 dark:text-white font-semibold focus:outline-none cursor-pointer"
            >
              <option value="all" className="dark:bg-slate-900">Todos</option>
              {users.map(u => (
                <option key={u.id} value={u.id} className="dark:bg-slate-900">
                  {u.fullName} (@{u.username})
                </option>
              ))}
              <option value="unassigned" className="dark:bg-slate-900">Sin asignar</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 liquid-glass-subtle rounded-xl px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span>Prioridad:</span>
            <select
              value={priorityFilter}
              onChange={e => setPriorityFilter(e.target.value as any)}
              className="bg-transparent text-slate-900 dark:text-white font-semibold focus:outline-none cursor-pointer"
            >
              <option value="all" className="dark:bg-slate-900">Todas</option>
              <option value="high" className="dark:bg-slate-900">Alta</option>
              <option value="medium" className="dark:bg-slate-900">Media</option>
              <option value="low" className="dark:bg-slate-900">Baja</option>
            </select>
          </div>

          {allTags.map(tag => (
            <button
              key={tag}
              onClick={() => setTagFilter(tagFilter === tag ? 'all' : tag)}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-mono font-medium transition ${
                tagFilter === tag
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'liquid-glass-subtle text-slate-600 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-white/10'
              }`}
            >
              {tag}
            </button>
          ))}

          {hasActiveFilters && (
            <button
              onClick={() => {
                setScope('all');
                setUserFilter('all');
                setAreaFilter('all');
                setSearchQuery('');
                setPriorityFilter('all');
                setTagFilter('all');
              }}
              className="ml-auto flex items-center gap-1 text-xs text-rose-500 hover:text-rose-400 font-semibold px-2 py-1"
            >
              <X className="w-3.5 h-3.5" />
              Limpiar
            </button>
          )}
        </div>
      </div>

      {/* Global Empty State */}
      {tasks.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center p-12 liquid-glass rounded-2xl text-center">
          <div className="w-16 h-16 rounded-2xl liquid-glass-subtle flex items-center justify-center text-indigo-500 dark:text-indigo-400 mb-4">
            <CheckSquare className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">El tablero está vacío</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mt-1.5 mb-6 leading-relaxed">
            Crea tareas y asígnalas a usuarios y áreas específicas para organizar el trabajo del equipo desde cero.
          </p>
          <button
            onClick={() => handleOpenCreateModal('todo')}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white rounded-xl text-sm font-semibold transition shadow-lg shadow-indigo-500/25 ring-1 ring-white/20 active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Crear Primera Tarea</span>
          </button>
        </div>
      ) : (
        /* Kanban Columns */
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-1 min-h-[520px]">
          {COLUMNS.map(column => {
            const columnTasks = filteredTasks.filter(t => t.status === column.id);
            const isDragTarget = dragOverColumn === column.id;

            return (
              <div
                key={column.id}
                onDragOver={e => handleDragOver(e, column.id)}
                onDragLeave={() => setDragOverColumn(null)}
                onDrop={e => handleDrop(e, column.id)}
                className={`flex flex-col liquid-glass rounded-2xl p-4 transition-all ${
                  isDragTarget ? 'ring-2 ring-indigo-500/50 scale-[1.005]' : ''
                }`}
              >
                {/* Column Header */}
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-900/5 dark:border-white/10">
                  <div className="flex items-center gap-2.5">
                    <span className={`w-2.5 h-2.5 rounded-full ${column.dotColor} shadow-sm`}></span>
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm">{column.title}</h3>
                    <span className="text-xs font-mono font-bold tabular-nums px-2 py-0.5 rounded-full liquid-glass-subtle text-slate-700 dark:text-slate-300">
                      {columnTasks.length}
                    </span>
                  </div>
                  <button
                    onClick={() => handleOpenCreateModal(column.id)}
                    title={`Agregar tarea a ${column.title}`}
                    className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/10 transition"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {/* Column Tasks List */}
                <div className="flex-1 space-y-3 overflow-y-auto pr-1 min-h-[160px]">
                  {columnTasks.length === 0 ? (
                    <button
                      onClick={() => handleOpenCreateModal(column.id)}
                      className="w-full h-28 flex flex-col items-center justify-center border border-dashed border-slate-300 dark:border-white/15 hover:border-indigo-500/50 rounded-xl text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-300 text-xs font-medium text-center p-4 transition group"
                    >
                      <Plus className="w-5 h-5 mb-1.5 opacity-60 group-hover:opacity-100" />
                      <span>Agregar tarea en {column.title}</span>
                    </button>
                  ) : (
                    columnTasks.map(task => {
                      const assignedUser = users.find(u => u.id === task.assignedUserId);
                      const taskArea = areas.find(a => a.id === task.areaId);

                      return (
                        <div
                          key={task.id}
                          draggable
                          onDragStart={e => handleDragStart(e, task.id)}
                          onClick={() => handleOpenEditModal(task)}
                          className="group liquid-card rounded-xl p-4 cursor-grab active:cursor-grabbing space-y-3"
                        >
                          {/* Top: Priority + Quick Complete & Selector */}
                          <div className="flex items-center justify-between gap-2">
                            {getPriorityBadge(task.priority)}

                            <div
                              className="flex items-center gap-1.5"
                              onClick={e => e.stopPropagation()}
                            >
                              {task.status !== 'done' && (
                                <button
                                  onClick={() => {
                                    moveTask(task.id, 'done');
                                    confetti({ particleCount: 35, spread: 50, origin: { y: 0.8 } });
                                  }}
                                  title="Marcar como terminada"
                                  className="p-1 rounded-lg liquid-glass-subtle text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-500/10 transition"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                              )}
                              <select
                                value={task.status}
                                onChange={e => {
                                  const newStatus = e.target.value as TaskStatus;
                                  moveTask(task.id, newStatus);
                                  if (newStatus === 'done') {
                                    confetti({ particleCount: 35, spread: 50, origin: { y: 0.8 } });
                                  }
                                }}
                                className="text-xs liquid-glass-subtle text-slate-700 dark:text-slate-200 rounded-lg px-2 py-1 focus:outline-none cursor-pointer font-medium"
                              >
                                <option value="todo" className="dark:bg-slate-900">Por hacer</option>
                                <option value="in_progress" className="dark:bg-slate-900">En progreso</option>
                                <option value="done" className="dark:bg-slate-900">Terminado</option>
                              </select>
                            </div>
                          </div>

                          {/* Title & Description */}
                          <div>
                            <h4 className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-300 transition line-clamp-2 leading-snug">
                              {task.title}
                            </h4>
                            {task.description && (
                              <p className="text-[13px] text-slate-600 dark:text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">
                                {task.description}
                              </p>
                            )}
                          </div>

                          {/* User & Area Assignment Badges */}
                          {(assignedUser || taskArea) && (
                            <div className="flex flex-wrap items-center gap-1.5">
                              {taskArea && (
                                <span
                                  className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md border ${
                                    AREA_BADGE_COLORS[taskArea.color]
                                  }`}
                                >
                                  <Building2 className="w-3 h-3" />
                                  {taskArea.name}
                                </span>
                              )}
                              {assignedUser && (
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded-md liquid-glass-subtle text-slate-700 dark:text-slate-200">
                                  <span className="w-4 h-4 rounded-full bg-indigo-600 text-white text-[9px] font-bold flex items-center justify-center">
                                    {assignedUser.fullName.charAt(0).toUpperCase()}
                                  </span>
                                  {assignedUser.fullName}
                                </span>
                              )}
                            </div>
                          )}

                          {/* Tags + Linked count */}
                          {((task.tags && task.tags.length > 0) ||
                            (task.linkedResourceIds && task.linkedResourceIds.length > 0)) && (
                            <div className="flex flex-wrap items-center gap-1.5">
                              {task.tags.map(tag => (
                                <span
                                  key={tag}
                                  className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md liquid-glass-subtle text-slate-600 dark:text-slate-300 font-mono"
                                >
                                  <Tag className="w-2.5 h-2.5 text-slate-400" />
                                  {tag}
                                </span>
                              ))}
                              {task.linkedResourceIds && task.linkedResourceIds.length > 0 && (
                                <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-indigo-500/12 text-indigo-600 dark:text-indigo-300 font-mono font-semibold">
                                  <LinkIcon className="w-2.5 h-2.5" />
                                  {task.linkedResourceIds.length}
                                </span>
                              )}
                            </div>
                          )}

                          {/* Dates footer */}
                          <div className="pt-2.5 border-t border-slate-900/5 dark:border-white/10 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-mono">
                            <span className="flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5" />
                              {new Date(task.createdAt).toLocaleDateString()}
                            </span>
                            {task.completedAt && (
                              <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                {new Date(task.completedAt).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Task Modal */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        task={selectedTask}
        defaultStatus={modalDefaultStatus}
      />
    </div>
  );
};
