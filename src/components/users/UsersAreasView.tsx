import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import type { Area, User, UserRole } from '../../types';
import {
  Users,
  Building2,
  Plus,
  Edit2,
  Trash2,
  Shield,
  UserCheck,
  UserX,
  Key,
  X,
  CheckCircle2,
} from 'lucide-react';

const AREA_COLOR_CLASSES: Record<Area['color'], string> = {
  indigo: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/25',
  emerald: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
  amber: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/25',
  rose: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/25',
  sky: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/25',
  purple: 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/25',
};

const AREA_DOT_CLASSES: Record<Area['color'], string> = {
  indigo: 'bg-indigo-500',
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-500',
  rose: 'bg-rose-500',
  sky: 'bg-sky-500',
  purple: 'bg-purple-500',
};

export const UsersAreasView: React.FC = () => {
  const {
    currentUser,
    users,
    areas,
    tasks,
    addUser,
    updateUser,
    deleteUser,
    addArea,
    updateArea,
    deleteArea,
    changeOwnPassword,
    showToast,
  } = useApp();

  const isAdmin = currentUser?.role === 'admin';
  const [activeTab, setActiveTab] = useState<'users' | 'areas' | 'security'>('users');

  // User Modal state
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formUsername, setFormUsername] = useState('');
  const [formFullName, setFormFullName] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formRole, setFormRole] = useState<UserRole>('member');
  const [formAreaId, setFormAreaId] = useState<string>('');
  const [userFormError, setUserFormError] = useState<string | null>(null);
  const [isSavingUser, setIsSavingUser] = useState(false);

  // Area Modal state
  const [isAreaModalOpen, setIsAreaModalOpen] = useState(false);
  const [editingArea, setEditingArea] = useState<Area | null>(null);
  const [areaName, setAreaName] = useState('');
  const [areaColor, setAreaColor] = useState<Area['color']>('indigo');
  const [areaDesc, setAreaDesc] = useState('');

  // Own password state
  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [passMsg, setPassMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const openCreateUser = () => {
    setEditingUser(null);
    setFormUsername('');
    setFormFullName('');
    setFormPassword('');
    setFormRole('member');
    setFormAreaId(areas[0]?.id || '');
    setUserFormError(null);
    setIsUserModalOpen(true);
  };

  const openEditUser = (u: User) => {
    setEditingUser(u);
    setFormUsername(u.username);
    setFormFullName(u.fullName);
    setFormPassword('');
    setFormRole(u.role);
    setFormAreaId(u.areaId || '');
    setUserFormError(null);
    setIsUserModalOpen(true);
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setUserFormError(null);
    setIsSavingUser(true);

    try {
      if (editingUser) {
        const res = await updateUser(editingUser.id, {
          username: formUsername,
          fullName: formFullName,
          role: formRole,
          areaId: formAreaId || null,
          newPassword: formPassword.trim() ? formPassword.trim() : undefined,
        });
        if (!res.ok) {
          setUserFormError(res.error || 'Error al actualizar');
          return;
        }
      } else {
        const res = await addUser({
          username: formUsername,
          fullName: formFullName,
          password: formPassword,
          role: formRole,
          areaId: formAreaId || null,
        });
        if (!res.ok) {
          setUserFormError(res.error || 'Error al crear');
          return;
        }
      }
      setIsUserModalOpen(false);
    } finally {
      setIsSavingUser(false);
    }
  };

  const openCreateArea = () => {
    setEditingArea(null);
    setAreaName('');
    setAreaColor('indigo');
    setAreaDesc('');
    setIsAreaModalOpen(true);
  };

  const openEditArea = (a: Area) => {
    setEditingArea(a);
    setAreaName(a.name);
    setAreaColor(a.color);
    setAreaDesc(a.description || '');
    setIsAreaModalOpen(true);
  };

  const handleSaveArea = (e: React.FormEvent) => {
    e.preventDefault();
    if (!areaName.trim()) return;
    if (editingArea) {
      updateArea(editingArea.id, {
        name: areaName.trim(),
        color: areaColor,
        description: areaDesc.trim(),
      });
    } else {
      addArea({
        name: areaName.trim(),
        color: areaColor,
        description: areaDesc.trim(),
      });
    }
    setIsAreaModalOpen(false);
  };

  const handleChangeOwnPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await changeOwnPassword(currPass, newPass);
    if (res.ok) {
      setPassMsg({ ok: true, text: 'Contraseña actualizada correctamente' });
      setCurrPass('');
      setNewPass('');
    } else {
      setPassMsg({ ok: false, text: res.error || 'No se pudo cambiar la contraseña' });
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      {/* Header Banner */}
      <div className="liquid-glass rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-indigo-500/15 border border-indigo-500/25 rounded-2xl text-indigo-600 dark:text-indigo-400">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Gestión de Usuarios y Áreas
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Administra cuentas, roles, departamentos y la asignación de tareas por usuario y área.
            </p>
          </div>
        </div>

        {/* Sub-navigation Tabs */}
        <div className="flex items-center gap-1 p-1 liquid-glass-subtle rounded-xl text-xs font-semibold self-start sm:self-auto">
          <button
            onClick={() => setActiveTab('users')}
            className={`px-3.5 py-2 rounded-lg transition ${
              activeTab === 'users'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Usuarios ({users.length})
          </button>
          <button
            onClick={() => setActiveTab('areas')}
            className={`px-3.5 py-2 rounded-lg transition ${
              activeTab === 'areas'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Áreas ({areas.length})
          </button>
          <button
            onClick={() => setActiveTab('security')}
            className={`px-3.5 py-2 rounded-lg transition ${
              activeTab === 'security'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Mi Clave
          </button>
        </div>
      </div>

      {/* TAB 1: USERS */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Cuentas registradas en Supabase
            </span>
            {isAdmin && (
              <button
                onClick={openCreateUser}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white rounded-xl text-xs sm:text-sm font-semibold transition active:scale-95 shadow-md shadow-indigo-500/25"
              >
                <Plus className="w-4 h-4" />
                <span>Nuevo Usuario</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {users.map(u => {
              const userArea = areas.find(a => a.id === u.areaId);
              const assignedTasksCount = tasks.filter(t => t.assignedUserId === u.id).length;
              const doneTasksCount = tasks.filter(t => t.assignedUserId === u.id && t.status === 'done').length;

              return (
                <div key={u.id} className="liquid-card rounded-2xl p-5 space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white font-bold text-base flex items-center justify-center shrink-0 shadow-sm">
                        {u.fullName.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                            {u.fullName}
                          </h3>
                          {u.id === currentUser?.id && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">
                              Tú
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                          @{u.username}
                        </p>
                      </div>
                    </div>

                    {isAdmin && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => openEditUser(u)}
                          className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-900/5 dark:hover:bg-white/10 rounded-xl transition"
                          title="Editar usuario"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        {u.id !== currentUser?.id && (
                          <button
                            onClick={() => {
                                void updateUser(u.id, { active: !u.active }).then(result => {
                                  if (!result.ok) showToast(result.error || 'No se pudo actualizar el usuario');
                                });
                            }}
                            className="p-2 text-slate-400 hover:text-amber-500 hover:bg-amber-500/10 rounded-xl transition"
                            title={u.active ? 'Desactivar acceso' : 'Reactivar acceso'}
                          >
                            {u.active ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                          </button>
                        )}
                        {u.id !== currentUser?.id && (
                          <button
                            onClick={() => {
                              if (window.confirm(`¿Eliminar al usuario "${u.username}"?`)) {
                                void deleteUser(u.id);
                              }
                            }}
                            className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-xl transition"
                            title="Eliminar usuario"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Badges */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                        u.role === 'admin'
                          ? 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/25'
                          : 'liquid-glass-subtle text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <Shield className="w-3 h-3" />
                      {u.role === 'admin' ? 'Administrador' : 'Usuario'}
                    </span>

                    {userArea ? (
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                          AREA_COLOR_CLASSES[userArea.color]
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${AREA_DOT_CLASSES[userArea.color]}`} />
                        {userArea.name}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400 font-mono">Sin área</span>
                    )}

                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                        u.active
                          ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                          : 'bg-rose-500/12 text-rose-600 dark:text-rose-300'
                      }`}
                    >
                      {u.active ? 'Activo' : 'Inactivo'}
                    </span>
                  </div>

                  {/* Task Workload summary */}
                  <div className="pt-3 border-t border-slate-900/5 dark:border-white/10 flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400">
                    <span>
                      Tareas asignadas:{' '}
                      <strong className="text-slate-900 dark:text-white">{assignedTasksCount}</strong>
                    </span>
                    <span>
                      Completadas:{' '}
                      <strong className="text-emerald-600 dark:text-emerald-400">{doneTasksCount}</strong>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: AREAS */}
      {activeTab === 'areas' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Áreas y Departamentos
            </span>
            {isAdmin && (
              <button
                onClick={openCreateArea}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white rounded-xl text-xs sm:text-sm font-semibold transition active:scale-95 shadow-md shadow-indigo-500/25"
              >
                <Plus className="w-4 h-4" />
                <span>Nueva Área</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {areas.map(area => {
              const areaUsers = users.filter(u => u.areaId === area.id);
              const areaTasks = tasks.filter(t => t.areaId === area.id);
              const areaPending = areaTasks.filter(t => t.status !== 'done').length;

              return (
                <div key={area.id} className="liquid-card rounded-2xl p-5 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className={`p-2.5 rounded-xl border ${AREA_COLOR_CLASSES[area.color]}`}>
                        <Building2 className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-slate-900 dark:text-white">{area.name}</h3>
                        {area.description && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {area.description}
                          </p>
                        )}
                      </div>
                    </div>

                    {isAdmin && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => openEditArea(area)}
                          className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-900/5 dark:hover:bg-white/10 rounded-xl transition"
                          title="Editar área"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (areas.length <= 1) {
                              showToast('Debe existir al menos un área');
                              return;
                            }
                            if (window.confirm(`¿Eliminar el área "${area.name}"?`)) {
                              deleteArea(area.id);
                            }
                          }}
                          className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-xl transition"
                          title="Eliminar área"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-900/5 dark:border-white/10 grid grid-cols-3 gap-2 text-center">
                    <div className="p-2 liquid-glass-subtle rounded-xl">
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 block">Miembros</span>
                      <strong className="text-base font-mono text-slate-900 dark:text-white">
                        {areaUsers.length}
                      </strong>
                    </div>
                    <div className="p-2 liquid-glass-subtle rounded-xl">
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 block">Tareas</span>
                      <strong className="text-base font-mono text-slate-900 dark:text-white">
                        {areaTasks.length}
                      </strong>
                    </div>
                    <div className="p-2 liquid-glass-subtle rounded-xl">
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 block">Pendientes</span>
                      <strong className="text-base font-mono text-indigo-600 dark:text-indigo-400">
                        {areaPending}
                      </strong>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: OWN PASSWORD */}
      {activeTab === 'security' && (
        <div className="liquid-glass rounded-2xl p-6 max-w-md space-y-4">
          <div className="flex items-center gap-2.5">
            <Key className="w-5 h-5 text-indigo-500" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Cambiar mi Contraseña ({currentUser?.username})
            </h3>
          </div>

          <form onSubmit={handleChangeOwnPassword} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Contraseña actual
              </label>
              <input
                type="password"
                required
                value={currPass}
                onChange={e => setCurrPass(e.target.value)}
                className="w-full px-3.5 py-2.5 liquid-glass-subtle rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Nueva contraseña (mínimo 4 caracteres)
              </label>
              <input
                type="password"
                required
                value={newPass}
                onChange={e => setNewPass(e.target.value)}
                className="w-full px-3.5 py-2.5 liquid-glass-subtle rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              />
            </div>

            {passMsg && (
              <div
                className={`flex items-center gap-2 text-xs font-semibold px-3 py-2 rounded-xl ${
                  passMsg.ok
                    ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-300'
                    : 'bg-rose-500/12 text-rose-600 dark:text-rose-300'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{passMsg.text}</span>
              </div>
            )}

            <button
              type="submit"
              className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white rounded-xl text-sm font-semibold transition active:scale-95 shadow-md shadow-indigo-500/20"
            >
              Actualizar Contraseña
            </button>
          </form>
        </div>
      )}

      {/* USER MODAL */}
      {isUserModalOpen && (
        <div
          onClick={() => setIsUserModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-md"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="liquid-glass-elevated rounded-2xl w-full max-w-md overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-900/10 dark:border-white/10">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {editingUser ? 'Editar Usuario' : 'Nuevo Usuario'}
              </h3>
              <button
                onClick={() => setIsUserModalOpen(false)}
                className="text-slate-400 hover:text-slate-900 dark:hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveUser} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase mb-1">
                  Nombre Completo
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Ana García"
                  value={formFullName}
                  onChange={e => setFormFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 liquid-glass-subtle rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase mb-1">
                  Usuario (login)
                </label>
                <input
                  type="text"
                  required
                  placeholder="ej. agarcia"
                  value={formUsername}
                  onChange={e => setFormUsername(e.target.value)}
                  className="w-full px-3.5 py-2.5 liquid-glass-subtle rounded-xl text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase mb-1">
                  {editingUser ? 'Nueva Contraseña (dejar vacío para mantener)' : 'Contraseña'}
                </label>
                <input
                  type="password"
                  required={!editingUser}
                  placeholder="Mínimo 8 caracteres"
                  value={formPassword}
                  onChange={e => setFormPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 liquid-glass-subtle rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase mb-1">
                    Rol
                  </label>
                  <select
                    value={formRole}
                    onChange={e => setFormRole(e.target.value as UserRole)}
                    className="w-full px-3 py-2.5 liquid-glass-subtle rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="member" className="dark:bg-slate-900">Usuario</option>
                    <option value="admin" className="dark:bg-slate-900">Administrador</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase mb-1">
                    Área
                  </label>
                  <select
                    value={formAreaId}
                    onChange={e => setFormAreaId(e.target.value)}
                    className="w-full px-3 py-2.5 liquid-glass-subtle rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none"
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

              {userFormError && (
                <p className="text-xs text-rose-500 font-semibold">{userFormError}</p>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-900/10 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setIsUserModalOpen(false)}
                  className="px-4 py-2 text-sm text-slate-500 hover:text-slate-900 dark:hover:text-white"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSavingUser}
                  className="px-5 py-2 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-xl text-sm font-semibold shadow-md"
                >
                  {isSavingUser ? 'Guardando...' : editingUser ? 'Guardar Cambios' : 'Crear Usuario'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* AREA MODAL */}
      {isAreaModalOpen && (
        <div
          onClick={() => setIsAreaModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-md"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="liquid-glass-elevated rounded-2xl w-full max-w-md overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-900/10 dark:border-white/10">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {editingArea ? 'Editar Área' : 'Nueva Área'}
              </h3>
              <button
                onClick={() => setIsAreaModalOpen(false)}
                className="text-slate-400 hover:text-slate-900 dark:hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveArea} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase mb-1">
                  Nombre del Área
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Soporte Técnico, Datos, Móvil..."
                  value={areaName}
                  onChange={e => setAreaName(e.target.value)}
                  className="w-full px-3.5 py-2.5 liquid-glass-subtle rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase mb-1">
                  Color identificativo
                </label>
                <div className="flex items-center gap-2.5">
                  {(['indigo', 'sky', 'emerald', 'amber', 'rose', 'purple'] as Area['color'][]).map(c => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setAreaColor(c)}
                      className={`w-8 h-8 rounded-xl ${AREA_DOT_CLASSES[c]} transition ${
                        areaColor === c ? 'ring-2 ring-offset-2 ring-indigo-500 scale-110' : 'opacity-65 hover:opacity-100'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase mb-1">
                  Descripción
                </label>
                <input
                  type="text"
                  placeholder="Responsabilidades del área..."
                  value={areaDesc}
                  onChange={e => setAreaDesc(e.target.value)}
                  className="w-full px-3.5 py-2.5 liquid-glass-subtle rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-900/10 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setIsAreaModalOpen(false)}
                  className="px-4 py-2 text-sm text-slate-500 hover:text-slate-900 dark:hover:text-white"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-xl text-sm font-semibold shadow-md"
                >
                  {editingArea ? 'Guardar Cambios' : 'Crear Área'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
