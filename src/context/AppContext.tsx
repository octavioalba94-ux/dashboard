import React, { createContext, useContext, useState, useEffect, useMemo, useRef } from 'react';
import type { ReactNode } from 'react';
import type {
  Task,
  Note,
  InboxItem,
  QuerySnippet,
  DailyStandup,
  PomodoroSession,
  EndpointItem,
  EnvSecret,
  TaskStatus,
  TaskPriority,
  User,
  UserRole,
  Area,
} from '../types';
import { db, STORE_NAMES, hashPassword } from '../services/database';

export type ActiveView =
  | 'kanban'
  | 'notes'
  | 'inbox'
  | 'queries'
  | 'metrics'
  | 'endpoints'
  | 'vault'
  | 'users'
  | 'settings';

export type ThemeMode = 'dark' | 'light';

interface AppContextType {
  isDbReady: boolean;
  activeView: ActiveView;
  setActiveView: (view: ActiveView) => void;
  // Theme
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  // Auth & Session
  currentUser: User | null;
  login: (username: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;
  changeOwnPassword: (currentPass: string, newPass: string) => { ok: boolean; error?: string };
  // Users & Areas
  users: User[];
  addUser: (data: { username: string; fullName: string; password: string; role: UserRole; areaId: string | null }) => {
    ok: boolean;
    error?: string;
  };
  updateUser: (
    id: string,
    updates: Partial<Omit<User, 'passwordHash'>> & { newPassword?: string }
  ) => { ok: boolean; error?: string };
  deleteUser: (id: string) => void;
  areas: Area[];
  addArea: (data: { name: string; color: Area['color']; description?: string }) => Area;
  updateArea: (id: string, updates: Partial<Area>) => void;
  deleteArea: (id: string) => void;
  // Tasks
  tasks: Task[];
  addTask: (data: {
    title: string;
    description?: string;
    priority: TaskPriority;
    status?: TaskStatus;
    tags: string[];
    linkedResourceIds?: string[];
    assignedUserId?: string | null;
    areaId?: string | null;
  }) => Task;
  updateTask: (id: string, updates: Partial<Task>) => void;
  moveTask: (id: string, newStatus: TaskStatus) => void;
  deleteTask: (id: string) => void;
  selectedTaskId: string | null;
  setSelectedTaskId: (id: string | null) => void;
  // Notes
  notes: Note[];
  addNote: (data?: Partial<Note>) => Note;
  updateNote: (id: string, updates: Partial<Note>) => void;
  deleteNote: (id: string) => void;
  selectedNoteId: string | null;
  setSelectedNoteId: (id: string | null) => void;
  // Inbox
  inbox: InboxItem[];
  addInboxItem: (text: string) => InboxItem;
  updateInboxItem: (id: string, text: string) => void;
  convertInboxToTask: (inboxId: string) => void;
  convertInboxToNote: (inboxId: string) => void;
  deleteInboxItem: (id: string) => void;
  // Queries & Commands (HU-07)
  queries: QuerySnippet[];
  addQuery: (data: { name: string; engine: string; code: string; description: string }) => QuerySnippet;
  updateQuery: (id: string, updates: Partial<QuerySnippet>) => void;
  deleteQuery: (id: string) => void;
  // Metrics & Habits (HU-10, HU-11, HU-12)
  pomodoroSessions: PomodoroSession[];
  addPomodoroSession: (data: { taskId?: string; taskTitle?: string; durationMinutes: number }) => void;
  dailyStandups: DailyStandup[];
  saveDailyStandup: (data: { date: string; achievements: string; learnings: string; blockers: string }) => void;
  currentStreak: number;
  // Endpoints (HU-08)
  endpoints: EndpointItem[];
  addEndpoint: (data: Omit<EndpointItem, 'id'>) => EndpointItem;
  updateEndpoint: (id: string, updates: Partial<EndpointItem>) => void;
  deleteEndpoint: (id: string) => void;
  // Vault Secrets (HU-09)
  secrets: EnvSecret[];
  addSecret: (data: Omit<EnvSecret, 'id' | 'createdAt'>) => EnvSecret;
  addManySecrets: (items: Omit<EnvSecret, 'id' | 'createdAt'>[]) => void;
  updateSecret: (id: string, updates: Partial<EnvSecret>) => void;
  deleteSecret: (id: string) => void;
  vaultPin: string;
  changeVaultPin: (newPin: string) => void;
  isVaultUnlocked: boolean;
  setIsVaultUnlocked: (unlocked: boolean) => void;
  // Backup & Reload (HU-13)
  exportDatabase: () => Promise<any>;
  importDatabase: (data: any) => Promise<void>;
  wipeWorkspaceData: () => Promise<void>;
  // Global search modal
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  // Toast notifications
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isDbReady, setIsDbReady] = useState(false);
  const dbReadyRef = useRef(false);

  const [activeView, setActiveView] = useState<ActiveView>('kanban');
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem('devhub_theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // ignore
    }
    return 'dark';
  });

  const [users, setUsers] = useState<User[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  const [tasks, setTasks] = useState<Task[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [inbox, setInbox] = useState<InboxItem[]>([]);
  const [queries, setQueries] = useState<QuerySnippet[]>([]);
  const [pomodoroSessions, setPomodoroSessions] = useState<PomodoroSession[]>([]);
  const [dailyStandups, setDailyStandups] = useState<DailyStandup[]>([]);
  const [endpoints, setEndpoints] = useState<EndpointItem[]>([]);
  const [secrets, setSecrets] = useState<EnvSecret[]>([]);
  const [vaultPin, setVaultPinState] = useState<string>('1234');
  const [isVaultUnlocked, setIsVaultUnlocked] = useState<boolean>(false);
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Initialize IndexedDB once
  useEffect(() => {
    let cancelled = false;
    db.init()
      .then(data => {
        if (cancelled) return;
        setUsers(data.users);
        setAreas(data.areas);
        setTasks(data.tasks);
        setNotes(data.notes);
        setInbox(data.inbox);
        setQueries(data.queries);
        setDailyStandups(data.dailyStandups);
        setPomodoroSessions(data.pomodoroSessions);
        setEndpoints(data.endpoints);
        setSecrets(data.secrets);
        setVaultPinState(data.vaultPin);
        setSelectedNoteId(data.notes.length > 0 ? data.notes[0].id : null);

        const savedSessionId = db.getSessionUserId();
        if (savedSessionId) {
          const validUser = data.users.find(u => u.id === savedSessionId && u.active);
          if (validUser) {
            setCurrentUserId(validUser.id);
          } else {
            db.setSessionUserId(null);
          }
        }

        dbReadyRef.current = true;
        setIsDbReady(true);
      })
      .catch(err => {
        console.error('Error initializing IndexedDB:', err);
        dbReadyRef.current = true;
        setIsDbReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Sync theme to document root & localStorage
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('devhub_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const setTheme = (next: ThemeMode) => setThemeState(next);
  const toggleTheme = () => setThemeState(prev => (prev === 'dark' ? 'light' : 'dark'));

  // Sync stores to IndexedDB once ready
  useEffect(() => {
    if (dbReadyRef.current) db.replaceAll(STORE_NAMES.USERS, users);
  }, [users]);

  useEffect(() => {
    if (dbReadyRef.current) db.replaceAll(STORE_NAMES.AREAS, areas);
  }, [areas]);

  useEffect(() => {
    if (dbReadyRef.current) db.replaceAll(STORE_NAMES.TASKS, tasks);
  }, [tasks]);

  useEffect(() => {
    if (dbReadyRef.current) db.replaceAll(STORE_NAMES.NOTES, notes);
  }, [notes]);

  useEffect(() => {
    if (dbReadyRef.current) db.replaceAll(STORE_NAMES.INBOX, inbox);
  }, [inbox]);

  useEffect(() => {
    if (dbReadyRef.current) db.replaceAll(STORE_NAMES.QUERIES, queries);
  }, [queries]);

  useEffect(() => {
    if (dbReadyRef.current) db.replaceAll(STORE_NAMES.POMODORO, pomodoroSessions);
  }, [pomodoroSessions]);

  useEffect(() => {
    if (dbReadyRef.current) db.replaceAll(STORE_NAMES.DAILY, dailyStandups);
  }, [dailyStandups]);

  useEffect(() => {
    if (dbReadyRef.current) db.replaceAll(STORE_NAMES.ENDPOINTS, endpoints);
  }, [endpoints]);

  useEffect(() => {
    if (dbReadyRef.current) db.replaceAll(STORE_NAMES.SECRETS, secrets);
  }, [secrets]);

  const currentUser = useMemo(
    () => users.find(u => u.id === currentUserId && u.active) || null,
    [users, currentUserId]
  );

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(prev => (prev === msg ? null : prev));
    }, 3000);
  };

  // Keyboard shortcut listener for Ctrl+K / Cmd+K (only when logged in)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!currentUserId) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentUserId]);

  // Auth actions
  const login = (username: string, password: string): { ok: boolean; error?: string } => {
    const normalized = username.trim().toLowerCase();
    const user = users.find(u => u.username.toLowerCase() === normalized);
    if (!user) {
      return { ok: false, error: 'Usuario no encontrado' };
    }
    if (!user.active) {
      return { ok: false, error: 'Este usuario está desactivado. Contacta al administrador.' };
    }
    if (user.passwordHash !== hashPassword(password)) {
      return { ok: false, error: 'Contraseña incorrecta' };
    }
    setCurrentUserId(user.id);
    db.setSessionUserId(user.id);
    setActiveView('kanban');
    showToast(`Bienvenido, ${user.fullName}`);
    return { ok: true };
  };

  const logout = () => {
    setCurrentUserId(null);
    db.setSessionUserId(null);
    setIsVaultUnlocked(false);
    setIsSearchOpen(false);
    showToast('Sesión cerrada');
  };

  const changeOwnPassword = (currentPass: string, newPass: string): { ok: boolean; error?: string } => {
    if (!currentUser) return { ok: false, error: 'Sin sesión activa' };
    if (currentUser.passwordHash !== hashPassword(currentPass)) {
      return { ok: false, error: 'La contraseña actual no coincide' };
    }
    if (newPass.length < 4) {
      return { ok: false, error: 'La nueva contraseña debe tener al menos 4 caracteres' };
    }
    setUsers(prev =>
      prev.map(u => (u.id === currentUser.id ? { ...u, passwordHash: hashPassword(newPass) } : u))
    );
    showToast('Contraseña actualizada');
    return { ok: true };
  };

  // Users management
  const addUser = (data: {
    username: string;
    fullName: string;
    password: string;
    role: UserRole;
    areaId: string | null;
  }): { ok: boolean; error?: string } => {
    const cleanUsername = data.username.trim().toLowerCase().replace(/\s+/g, '');
    if (!cleanUsername) return { ok: false, error: 'El nombre de usuario es obligatorio' };
    if (users.some(u => u.username.toLowerCase() === cleanUsername)) {
      return { ok: false, error: `El usuario "${cleanUsername}" ya existe` };
    }
    if (data.password.length < 4) {
      return { ok: false, error: 'La contraseña debe tener al menos 4 caracteres' };
    }

    const newUser: User = {
      id: 'user-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      username: cleanUsername,
      fullName: data.fullName.trim() || cleanUsername,
      passwordHash: hashPassword(data.password),
      role: data.role,
      areaId: data.areaId,
      active: true,
      createdAt: new Date().toISOString(),
    };
    setUsers(prev => [...prev, newUser]);
    showToast(`Usuario ${newUser.username} creado`);
    return { ok: true };
  };

  const updateUser = (
    id: string,
    updates: Partial<Omit<User, 'passwordHash'>> & { newPassword?: string }
  ): { ok: boolean; error?: string } => {
    if (updates.username) {
      const clean = updates.username.trim().toLowerCase().replace(/\s+/g, '');
      if (users.some(u => u.id !== id && u.username.toLowerCase() === clean)) {
        return { ok: false, error: `El usuario "${clean}" ya está en uso` };
      }
      updates.username = clean;
    }

    if (updates.newPassword !== undefined && updates.newPassword.length > 0 && updates.newPassword.length < 4) {
      return { ok: false, error: 'La contraseña debe tener al menos 4 caracteres' };
    }

    setUsers(prev =>
      prev.map(u => {
        if (u.id !== id) return u;
        const { newPassword, ...rest } = updates;
        return {
          ...u,
          ...rest,
          passwordHash: newPassword ? hashPassword(newPassword) : u.passwordHash,
        };
      })
    );
    showToast('Usuario actualizado');
    return { ok: true };
  };

  const deleteUser = (id: string) => {
    if (id === currentUserId) {
      showToast('No puedes eliminar tu propio usuario con sesión activa');
      return;
    }
    setUsers(prev => prev.filter(u => u.id !== id));
    // Unassign tasks pointing to removed user
    setTasks(prev =>
      prev.map(t => (t.assignedUserId === id ? { ...t, assignedUserId: null } : t))
    );
    showToast('Usuario eliminado');
  };

  // Areas management
  const addArea = (data: { name: string; color: Area['color']; description?: string }): Area => {
    const newArea: Area = {
      id: 'area-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      name: data.name.trim(),
      color: data.color,
      description: data.description?.trim(),
      createdAt: new Date().toISOString(),
    };
    setAreas(prev => [...prev, newArea]);
    showToast(`Área "${newArea.name}" creada`);
    return newArea;
  };

  const updateArea = (id: string, updates: Partial<Area>) => {
    setAreas(prev => prev.map(a => (a.id === id ? { ...a, ...updates } : a)));
    showToast('Área actualizada');
  };

  const deleteArea = (id: string) => {
    setAreas(prev => prev.filter(a => a.id !== id));
    setUsers(prev => prev.map(u => (u.areaId === id ? { ...u, areaId: null } : u)));
    setTasks(prev => prev.map(t => (t.areaId === id ? { ...t, areaId: null } : t)));
    showToast('Área eliminada');
  };

  // Compute active streak globally
  const currentStreak = useMemo(() => {
    const activityDates = new Set<string>();
    tasks.forEach(t => {
      if (t.completedAt) activityDates.add(t.completedAt.split('T')[0]);
    });
    pomodoroSessions.forEach(p => {
      activityDates.add(p.completedAt.split('T')[0]);
    });
    if (activityDates.size === 0) return 0;

    let streak = 0;
    const now = new Date();
    const checkDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const todayStr = checkDate.toISOString().split('T')[0];

    if (!activityDates.has(todayStr)) {
      checkDate.setDate(checkDate.getDate() - 1);
    }

    while (true) {
      const dateStr = checkDate.toISOString().split('T')[0];
      if (activityDates.has(dateStr)) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  }, [tasks, pomodoroSessions]);

  // Tasks actions
  const addTask = (data: {
    title: string;
    description?: string;
    priority: TaskPriority;
    status?: TaskStatus;
    tags: string[];
    linkedResourceIds?: string[];
    assignedUserId?: string | null;
    areaId?: string | null;
  }): Task => {
    const status = data.status || 'todo';
    const assignedUserId =
      data.assignedUserId !== undefined ? data.assignedUserId : currentUser?.id || null;
    const assignedUser = users.find(u => u.id === assignedUserId);
    const areaId =
      data.areaId !== undefined
        ? data.areaId
        : assignedUser?.areaId || currentUser?.areaId || null;

    const newTask: Task = {
      id: 'task-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      title: data.title,
      description: data.description,
      priority: data.priority,
      status,
      tags: data.tags,
      linkedResourceIds: data.linkedResourceIds || [],
      assignedUserId,
      areaId,
      createdByUserId: currentUser?.id || null,
      createdAt: new Date().toISOString(),
      completedAt: status === 'done' ? new Date().toISOString() : null,
    };
    setTasks(prev => [newTask, ...prev]);
    showToast('Tarea creada correctamente');
    return newTask;
  };

  const updateTask = (id: string, updates: Partial<Task>) => {
    setTasks(prev =>
      prev.map(task => {
        if (task.id !== id) return task;
        const updated = { ...task, ...updates };
        if (updates.status === 'done' && task.status !== 'done') {
          updated.completedAt = new Date().toISOString();
        } else if (updates.status && updates.status !== 'done') {
          updated.completedAt = null;
        }
        return updated;
      })
    );
    showToast('Tarea actualizada');
  };

  const moveTask = (id: string, newStatus: TaskStatus) => {
    updateTask(id, { status: newStatus });
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
    showToast('Tarea eliminada');
  };

  // Notes actions
  const addNote = (data?: Partial<Note>): Note => {
    const newNote: Note = {
      id: 'note-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      title: data?.title || 'Nuevo Apunte Técnico',
      content:
        data?.content ||
        '# Nuevo Apunte\n\nEscribe aquí tus ideas, conceptos o bloques de código...\n\n```javascript\nconsole.log("Hello DevHub!");\n```',
      tags: data?.tags || ['#Desarrollo'],
      type: data?.type || 'note',
      errorDetails: data?.errorDetails,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setNotes(prev => [newNote, ...prev]);
    setSelectedNoteId(newNote.id);
    showToast('Apunte creado');
    return newNote;
  };

  const updateNote = (id: string, updates: Partial<Note>) => {
    setNotes(prev =>
      prev.map(note =>
        note.id === id ? { ...note, ...updates, updatedAt: new Date().toISOString() } : note
      )
    );
  };

  const deleteNote = (id: string) => {
    setNotes(prev => {
      const filtered = prev.filter(n => n.id !== id);
      if (selectedNoteId === id) {
        setSelectedNoteId(filtered.length > 0 ? filtered[0].id : null);
      }
      return filtered;
    });
    showToast('Apunte eliminado');
  };

  // Inbox actions (HU-01)
  const addInboxItem = (text: string): InboxItem => {
    const item: InboxItem = {
      id: 'inbox-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      text,
      createdAt: new Date().toISOString(),
    };
    setInbox(prev => [item, ...prev]);
    showToast('Elemento guardado en el Inbox');
    return item;
  };

  const updateInboxItem = (id: string, text: string) => {
    setInbox(prev => prev.map(i => (i.id === id ? { ...i, text } : i)));
    showToast('Elemento del Inbox actualizado');
  };

  const convertInboxToTask = (inboxId: string) => {
    const item = inbox.find(i => i.id === inboxId);
    if (!item) return;
    addTask({
      title: item.text,
      priority: 'medium',
      tags: ['#Inbox'],
    });
    setInbox(prev => prev.filter(i => i.id !== inboxId));
    setActiveView('kanban');
    showToast('Convertido en Tarea');
  };

  const convertInboxToNote = (inboxId: string) => {
    const item = inbox.find(i => i.id === inboxId);
    if (!item) return;
    const note = addNote({
      title: item.text.length > 48 ? item.text.slice(0, 48) + '...' : item.text,
      content: `# ${item.text}\n\n*Creado desde Inbox el ${new Date().toLocaleDateString()}*\n\n`,
      tags: ['#Inbox'],
    });
    setInbox(prev => prev.filter(i => i.id !== inboxId));
    setSelectedNoteId(note.id);
    setActiveView('notes');
    showToast('Convertido en Apunte');
  };

  const deleteInboxItem = (id: string) => {
    setInbox(prev => prev.filter(i => i.id !== id));
    showToast('Elemento eliminado del Inbox');
  };

  // Queries actions (HU-07)
  const addQuery = (data: { name: string; engine: string; code: string; description: string }): QuerySnippet => {
    const newQuery: QuerySnippet = {
      id: 'query-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      name: data.name,
      engine: data.engine,
      code: data.code,
      description: data.description,
      createdAt: new Date().toISOString(),
    };
    setQueries(prev => [newQuery, ...prev]);
    showToast('Consulta guardada en la biblioteca');
    return newQuery;
  };

  const updateQuery = (id: string, updates: Partial<QuerySnippet>) => {
    setQueries(prev => prev.map(q => (q.id === id ? { ...q, ...updates } : q)));
    showToast('Consulta actualizada');
  };

  const deleteQuery = (id: string) => {
    setQueries(prev => prev.filter(q => q.id !== id));
    showToast('Consulta eliminada');
  };

  // Pomodoro sessions (HU-10)
  const addPomodoroSession = (data: { taskId?: string; taskTitle?: string; durationMinutes: number }) => {
    const session: PomodoroSession = {
      id: 'pomo-' + Date.now(),
      taskId: data.taskId,
      taskTitle: data.taskTitle,
      durationMinutes: data.durationMinutes,
      completedAt: new Date().toISOString(),
    };
    setPomodoroSessions(prev => [session, ...prev]);
    showToast(`¡Ciclo Pomodoro de ${data.durationMinutes} min completado!`);
  };

  // Daily Standup (HU-11)
  const saveDailyStandup = (data: { date: string; achievements: string; learnings: string; blockers: string }) => {
    setDailyStandups(prev => {
      const existingIndex = prev.findIndex(s => s.date === data.date);
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          achievements: data.achievements,
          learnings: data.learnings,
          blockers: data.blockers,
        };
        return updated;
      } else {
        const newStandup: DailyStandup = {
          id: 'standup-' + Date.now(),
          date: data.date,
          achievements: data.achievements,
          learnings: data.learnings,
          blockers: data.blockers,
          createdAt: new Date().toISOString(),
        };
        return [newStandup, ...prev];
      }
    });
    showToast('Resumen Daily Standup guardado para ' + data.date);
  };

  // Endpoints actions (HU-08)
  const addEndpoint = (data: Omit<EndpointItem, 'id'>): EndpointItem => {
    const newEndpoint: EndpointItem = {
      id: 'ep-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      ...data,
    };
    setEndpoints(prev => [newEndpoint, ...prev]);
    showToast('Endpoint guardado');
    return newEndpoint;
  };

  const updateEndpoint = (id: string, updates: Partial<EndpointItem>) => {
    setEndpoints(prev => prev.map(ep => (ep.id === id ? { ...ep, ...updates } : ep)));
  };

  const deleteEndpoint = (id: string) => {
    setEndpoints(prev => prev.filter(ep => ep.id !== id));
    showToast('Endpoint eliminado');
  };

  // Secrets actions (HU-09)
  const addSecret = (data: Omit<EnvSecret, 'id' | 'createdAt'>): EnvSecret => {
    const newSecret: EnvSecret = {
      id: 'sec-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      key: data.key,
      value: data.value,
      environment: data.environment,
      createdAt: new Date().toISOString(),
    };
    setSecrets(prev => [newSecret, ...prev]);
    showToast('Variable agregada a la bóveda');
    return newSecret;
  };

  const addManySecrets = (items: Omit<EnvSecret, 'id' | 'createdAt'>[]) => {
    const now = Date.now();
    const created: EnvSecret[] = items.map((item, idx) => ({
      id: `sec-${now}-${idx}`,
      key: item.key,
      value: item.value,
      environment: item.environment,
      createdAt: new Date().toISOString(),
    }));
    setSecrets(prev => [...created, ...prev]);
    showToast(`${created.length} variables importadas a la bóveda`);
  };

  const updateSecret = (id: string, updates: Partial<EnvSecret>) => {
    setSecrets(prev => prev.map(s => (s.id === id ? { ...s, ...updates } : s)));
    showToast('Variable actualizada');
  };

  const deleteSecret = (id: string) => {
    setSecrets(prev => prev.filter(s => s.id !== id));
    showToast('Variable eliminada');
  };

  const changeVaultPin = (newPin: string) => {
    db.setMeta('vault_pin', newPin);
    setVaultPinState(newPin);
    showToast('PIN de la bóveda actualizado');
  };

  // Database export / import / wipe
  const exportDatabase = async () => {
    return db.exportAllData();
  };

  const importDatabase = async (data: any) => {
    await db.importAllData(data);
    const reloaded = await db.init();
    setUsers(reloaded.users);
    setAreas(reloaded.areas);
    setTasks(reloaded.tasks);
    setNotes(reloaded.notes);
    setInbox(reloaded.inbox);
    setQueries(reloaded.queries);
    setDailyStandups(reloaded.dailyStandups);
    setPomodoroSessions(reloaded.pomodoroSessions);
    setEndpoints(reloaded.endpoints);
    setSecrets(reloaded.secrets);
  };

  const wipeWorkspaceData = async () => {
    await db.clearWorkspaceData(true);
    setTasks([]);
    setNotes([]);
    setInbox([]);
    setQueries([]);
    setDailyStandups([]);
    setPomodoroSessions([]);
    setEndpoints([]);
    setSecrets([]);
    setSelectedNoteId(null);
    showToast('Datos del workspace restablecidos desde 0');
  };

  return (
    <AppContext.Provider
      value={{
        isDbReady,
        activeView,
        setActiveView,
        theme,
        setTheme,
        toggleTheme,
        currentUser,
        login,
        logout,
        changeOwnPassword,
        users,
        addUser,
        updateUser,
        deleteUser,
        areas,
        addArea,
        updateArea,
        deleteArea,
        tasks,
        addTask,
        updateTask,
        moveTask,
        deleteTask,
        selectedTaskId,
        setSelectedTaskId,
        notes,
        addNote,
        updateNote,
        deleteNote,
        selectedNoteId,
        setSelectedNoteId,
        inbox,
        addInboxItem,
        updateInboxItem,
        convertInboxToTask,
        convertInboxToNote,
        deleteInboxItem,
        queries,
        addQuery,
        updateQuery,
        deleteQuery,
        pomodoroSessions,
        addPomodoroSession,
        dailyStandups,
        saveDailyStandup,
        currentStreak,
        endpoints,
        addEndpoint,
        updateEndpoint,
        deleteEndpoint,
        secrets,
        addSecret,
        addManySecrets,
        updateSecret,
        deleteSecret,
        vaultPin,
        changeVaultPin,
        isVaultUnlocked,
        setIsVaultUnlocked,
        exportDatabase,
        importDatabase,
        wipeWorkspaceData,
        isSearchOpen,
        setIsSearchOpen,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
