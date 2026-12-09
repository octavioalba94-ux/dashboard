import type {
  Area,
  DailyStandup,
  EndpointItem,
  EnvSecret,
  InboxItem,
  Note,
  PomodoroSession,
  QuerySnippet,
  Task,
  User,
  UserRole,
} from '../types';
import { supabase } from './supabase';

export interface WorkspaceSnapshot {
  areas: Area[];
  tasks: Task[];
  notes: Note[];
  inbox: InboxItem[];
  queries: QuerySnippet[];
  dailyStandups: DailyStandup[];
  pomodoroSessions: PomodoroSession[];
  endpoints: EndpointItem[];
  secrets: EnvSecret[];
  vaultPin: string;
}

interface WorkspaceRow {
  collection: string;
  item_id: string;
  payload: unknown;
}

type IdentifiedItem = { id: string };

const DEFAULT_AREAS: Area[] = [
  {
    id: 'area-general',
    name: 'General',
    color: 'indigo',
    description: 'Operación general y coordinación del equipo',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'area-frontend',
    name: 'Frontend',
    color: 'sky',
    description: 'Interfaces de usuario, React y experiencia visual',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'area-backend',
    name: 'Backend',
    color: 'emerald',
    description: 'APIs, bases de datos y lógica de negocio',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'area-devops',
    name: 'DevOps & QA',
    color: 'amber',
    description: 'Despliegues, monitoreo y aseguramiento de calidad',
    createdAt: new Date().toISOString(),
  },
];

const EMPTY_WORKSPACE: WorkspaceSnapshot = {
  areas: DEFAULT_AREAS,
  tasks: [],
  notes: [],
  inbox: [],
  queries: [],
  dailyStandups: [],
  pomodoroSessions: [],
  endpoints: [],
  secrets: [],
  vaultPin: '1234',
};

const AUTH_EMAIL_DOMAIN = 'accounts.devhub.invalid';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const toProfile = (value: unknown): User => {
  if (!isRecord(value)) throw new Error('El perfil recibido desde Supabase no es válido');

  const { id, username, full_name, role, area_id, active, created_at } = value;
  if (
    typeof id !== 'string' ||
    typeof username !== 'string' ||
    typeof full_name !== 'string' ||
    (role !== 'admin' && role !== 'member') ||
    typeof active !== 'boolean'
  ) {
    throw new Error('El perfil recibido desde Supabase está incompleto');
  }

  return {
    id,
    username,
    fullName: full_name,
    role,
    areaId: typeof area_id === 'string' ? area_id : null,
    active,
    createdAt: typeof created_at === 'string' ? created_at : new Date().toISOString(),
  };
};

const normalizeUsername = (username: string) => username.trim().toLowerCase().replace(/\s+/g, '');
const authEmailForUsername = (username: string) => `${normalizeUsername(username)}@${AUTH_EMAIL_DOMAIN}`;

const parseRows = (value: unknown): WorkspaceRow[] => {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (row): row is WorkspaceRow =>
      isRecord(row) &&
      typeof row.collection === 'string' &&
      typeof row.item_id === 'string' &&
      'payload' in row
  );
};

const itemsFor = <T>(rows: WorkspaceRow[], collection: string) =>
  rows
    .filter(row => row.collection === collection)
    .map(row => row.payload as T);

const mapWorkspace = (rows: WorkspaceRow[]): WorkspaceSnapshot => {
  const areas = itemsFor<Area>(rows, 'areas');
  const pin = itemsFor<{ value: string }>(rows, 'settings').find(item => item.value);
  return {
    areas: areas.length ? areas : DEFAULT_AREAS,
    tasks: itemsFor<Task>(rows, 'tasks'),
    notes: itemsFor<Note>(rows, 'notes'),
    inbox: itemsFor<InboxItem>(rows, 'inbox'),
    queries: itemsFor<QuerySnippet>(rows, 'queries'),
    dailyStandups: itemsFor<DailyStandup>(rows, 'dailyStandups'),
    pomodoroSessions: itemsFor<PomodoroSession>(rows, 'pomodoroSessions'),
    endpoints: itemsFor<EndpointItem>(rows, 'endpoints'),
    secrets: itemsFor<EnvSecret>(rows, 'secrets'),
    vaultPin: pin?.value ?? EMPTY_WORKSPACE.vaultPin,
  };
};

const isIdentifiedItem = (value: unknown): value is IdentifiedItem =>
  isRecord(value) && typeof value.id === 'string';

const parseImportedItems = <T>(value: unknown, label: string): T[] => {
  if (!Array.isArray(value)) throw new Error(`La colección "${label}" debe ser una lista`);
  if (!value.every(isIdentifiedItem)) throw new Error(`Hay elementos inválidos en "${label}"`);
  return value as T[];
};

class CloudDatabase {
  private client() {
    if (!supabase) {
      throw new Error('Supabase no está configurado. Revisa la sección de publicación del README.');
    }
    return supabase;
  }

  async loadUsers(): Promise<User[]> {
    const { data, error } = await this.client()
      .from('profiles')
      .select('id, username, full_name, role, area_id, active, created_at')
      .order('username');
    if (error) throw error;
    return (data ?? []).map(toProfile);
  }

  private async loadProfile(userId: string): Promise<User> {
    const { data, error } = await this.client()
      .from('profiles')
      .select('id, username, full_name, role, area_id, active, created_at')
      .eq('id', userId)
      .maybeSingle();
    if (error) throw error;
    if (!data) throw new Error('La cuenta no tiene un perfil activo en DevHub');
    return toProfile(data);
  }

  async loadWorkspace(): Promise<WorkspaceSnapshot> {
    const { data, error } = await this.client()
      .from('workspace_items')
      .select('collection, item_id, payload');
    if (error) throw error;

    const rows = parseRows(data);
    const hasAreas = rows.some(row => row.collection === 'areas');
    const hasPin = rows.some(row => row.collection === 'settings' && row.item_id === 'vaultPin');

    if (!hasAreas) {
      await this.writeItems('areas', DEFAULT_AREAS);
    }
    if (!hasPin) {
      await this.writeItems('settings', [{ id: 'vaultPin', value: EMPTY_WORKSPACE.vaultPin }]);
    }

    return mapWorkspace(rows);
  }

  async loadForUser(userId: string) {
    const profile = await this.loadProfile(userId);
    if (!profile.active) throw new Error('Esta cuenta está desactivada. Contacta al administrador.');

    const [users, workspace] = await Promise.all([this.loadUsers(), this.loadWorkspace()]);
    return { profile, users, workspace };
  }

  async restoreSession() {
    const { data, error } = await this.client().auth.getSession();
    if (error) throw error;
    if (!data.session?.user) return null;

    try {
      return await this.loadForUser(data.session.user.id);
    } catch (error) {
      await this.client().auth.signOut();
      throw error;
    }
  }

  async signIn(username: string, password: string) {
    const normalized = normalizeUsername(username);
    if (!normalized || !password) throw new Error('Ingresa usuario y contraseña');

    const { data, error } = await this.client().auth.signInWithPassword({
      email: authEmailForUsername(normalized),
      password,
    });
    if (error) throw new Error('Usuario o contraseña incorrectos');

    try {
      return await this.loadForUser(data.user.id);
    } catch (loadError) {
      await this.client().auth.signOut();
      throw loadError;
    }
  }

  async signOut() {
    const { error } = await this.client().auth.signOut();
    if (error) throw error;
  }

  async changePassword(username: string, currentPassword: string, newPassword: string) {
    if (newPassword.length < 8) throw new Error('La contraseña debe tener al menos 8 caracteres');

    const client = this.client();
    const { data: signedIn, error: signInError } = await client.auth.signInWithPassword({
      email: authEmailForUsername(username),
      password: currentPassword,
    });
    if (signInError) throw new Error('La contraseña actual no coincide');

    const { error } = await client.auth.updateUser({ password: newPassword });
    if (error) throw error;
    if (!signedIn.user) throw new Error('No se pudo validar la sesión actual');
  }

  async createUser(data: {
    username: string;
    fullName: string;
    password: string;
    role: UserRole;
    areaId: string | null;
  }) {
    const { data: result, error } = await this.client().functions.invoke('manage-users', {
      body: { action: 'create', ...data, username: normalizeUsername(data.username) },
    });
    if (error) throw error;
    if (!isRecord(result) || !('profile' in result)) throw new Error('Supabase no devolvió el perfil creado');
    return toProfile(result.profile);
  }

  async updateUser(
    id: string,
    updates: Partial<Pick<User, 'username' | 'fullName' | 'role' | 'areaId' | 'active'>> & {
      newPassword?: string;
    }
  ) {
    const { newPassword, ...profileUpdates } = updates;
    const { data: result, error } = await this.client().functions.invoke('manage-users', {
      body: {
        action: 'update',
        id,
        updates: {
          ...profileUpdates,
          username: profileUpdates.username ? normalizeUsername(profileUpdates.username) : undefined,
        },
        newPassword,
      },
    });
    if (error) throw error;
    if (!isRecord(result) || !('profile' in result)) throw new Error('Supabase no devolvió el perfil actualizado');
    return toProfile(result.profile);
  }

  async deleteUser(id: string) {
    const { data, error } = await this.client().functions.invoke('manage-users', {
      body: { action: 'delete', id },
    });
    if (error) throw error;
    if (!isRecord(data) || data.ok !== true) throw new Error('No se pudo eliminar el usuario');
  }

  private async writeItems<T extends IdentifiedItem>(collection: string, items: T[]) {
    if (!items.length) return;
    const rows = items.map(item => ({
      collection,
      item_id: item.id,
      payload: item,
    }));
    const { error } = await this.client()
      .from('workspace_items')
      .upsert(rows, { onConflict: 'collection,item_id' });
    if (error) throw error;
  }

  private async syncCollection<T extends IdentifiedItem>(
    collection: string,
    before: T[],
    after: T[]
  ) {
    const previousById = new Map(before.map(item => [item.id, JSON.stringify(item)]));
    const afterById = new Map(after.map(item => [item.id, JSON.stringify(item)]));
    const changed = after.filter(item => previousById.get(item.id) !== afterById.get(item.id));
    const removed = before.filter(item => !afterById.has(item.id)).map(item => item.id);

    await this.writeItems(collection, changed);
    for (let index = 0; index < removed.length; index += 100) {
      const { error } = await this.client()
        .from('workspace_items')
        .delete()
        .eq('collection', collection)
        .in('item_id', removed.slice(index, index + 100));
      if (error) throw error;
    }
  }

  async saveWorkspaceDiff(before: WorkspaceSnapshot, after: WorkspaceSnapshot) {
    await Promise.all(
      [
        this.syncCollection('areas', before.areas, after.areas),
        this.syncCollection('tasks', before.tasks, after.tasks),
        this.syncCollection('notes', before.notes, after.notes),
        this.syncCollection('inbox', before.inbox, after.inbox),
        this.syncCollection('queries', before.queries, after.queries),
        this.syncCollection('dailyStandups', before.dailyStandups, after.dailyStandups),
        this.syncCollection('pomodoroSessions', before.pomodoroSessions, after.pomodoroSessions),
        this.syncCollection('endpoints', before.endpoints, after.endpoints),
        this.syncCollection('secrets', before.secrets, after.secrets),
      ]
    );

    if (before.vaultPin !== after.vaultPin) {
      await this.writeItems('settings', [{ id: 'vaultPin', value: after.vaultPin }]);
    }
  }

  subscribe(
    onWorkspaceChange: (snapshot: WorkspaceSnapshot) => void,
    onUsersChange: (users: User[]) => void,
    onError: (error: Error) => void
  ) {
    let workspaceTimer: ReturnType<typeof setTimeout> | undefined;
    let usersTimer: ReturnType<typeof setTimeout> | undefined;
    const channel = this.client()
      .channel('devhub-shared-workspace')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'workspace_items' }, () => {
        clearTimeout(workspaceTimer);
        workspaceTimer = setTimeout(() => {
          void this.loadWorkspace().then(onWorkspaceChange).catch(onError);
        }, 150);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => {
        clearTimeout(usersTimer);
        usersTimer = setTimeout(() => {
          void this.loadUsers().then(onUsersChange).catch(onError);
        }, 150);
      })
      .subscribe(status => {
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          onError(new Error(`La sincronización en tiempo real no está disponible (${status})`));
        }
      });

    return () => {
      clearTimeout(workspaceTimer);
      clearTimeout(usersTimer);
      void this.client().removeChannel(channel);
    };
  }

  async exportAllData(users: User[], workspace: WorkspaceSnapshot) {
    return {
      version: 4,
      database: 'DevHubDB',
      exportedAt: new Date().toISOString(),
      users,
      ...workspace,
    };
  }

  async importAllData(
    data: unknown,
    current: WorkspaceSnapshot,
    users: User[]
  ): Promise<WorkspaceSnapshot> {
    if (!isRecord(data)) throw new Error('El archivo de respaldo no contiene un objeto JSON');

    const legacyUsers = Array.isArray(data.users)
      ? data.users.filter(
          (user): user is Record<string, unknown> =>
            isRecord(user) && typeof user.id === 'string' && typeof user.username === 'string'
        )
      : [];
    const oldUserIds = new Set(legacyUsers.map(user => user.id as string));
    const userIdMap = new Map(
      legacyUsers
        .map(legacyUser => {
          const currentUser = users.find(
            user => user.username.toLowerCase() === String(legacyUser.username).toLowerCase()
          );
          return typeof legacyUser.id === 'string' && currentUser
            ? ([legacyUser.id, currentUser.id] as const)
            : null;
        })
        .filter((entry): entry is readonly [string, string] => entry !== null)
    );

    const importedTasks = 'tasks' in data ? parseImportedItems<Task>(data.tasks, 'tasks') : current.tasks;
    const tasks = importedTasks.map(task => ({
      ...task,
      assignedUserId:
        typeof task.assignedUserId === 'string' && oldUserIds.has(task.assignedUserId)
          ? userIdMap.get(task.assignedUserId) ?? null
          : task.assignedUserId,
      createdByUserId:
        typeof task.createdByUserId === 'string' && oldUserIds.has(task.createdByUserId)
          ? userIdMap.get(task.createdByUserId) ?? null
          : task.createdByUserId,
    }));

    const next: WorkspaceSnapshot = {
      areas: 'areas' in data ? parseImportedItems<Area>(data.areas, 'areas') : current.areas,
      tasks,
      notes: 'notes' in data ? parseImportedItems<Note>(data.notes, 'notes') : current.notes,
      inbox: 'inbox' in data ? parseImportedItems<InboxItem>(data.inbox, 'inbox') : current.inbox,
      queries: 'queries' in data ? parseImportedItems<QuerySnippet>(data.queries, 'queries') : current.queries,
      dailyStandups:
        'dailyStandups' in data
          ? parseImportedItems<DailyStandup>(data.dailyStandups, 'dailyStandups')
          : current.dailyStandups,
      pomodoroSessions:
        'pomodoroSessions' in data
          ? parseImportedItems<PomodoroSession>(data.pomodoroSessions, 'pomodoroSessions')
          : current.pomodoroSessions,
      endpoints:
        'endpoints' in data
          ? parseImportedItems<EndpointItem>(data.endpoints, 'endpoints')
          : current.endpoints,
      secrets: 'secrets' in data ? parseImportedItems<EnvSecret>(data.secrets, 'secrets') : current.secrets,
      vaultPin: typeof data.vaultPin === 'string' ? data.vaultPin : current.vaultPin,
    };

    await this.saveWorkspaceDiff(current, next);
    return next;
  }
}

export const cloudDatabase = new CloudDatabase();
