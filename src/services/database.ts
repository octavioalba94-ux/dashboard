import type {
  Task,
  Note,
  InboxItem,
  QuerySnippet,
  DailyStandup,
  PomodoroSession,
  EndpointItem,
  EnvSecret,
  User,
  Area,
} from '../types';

const DB_NAME = 'DevHubDB';
const DB_VERSION = 1;

export const STORE_NAMES = {
  USERS: 'users',
  AREAS: 'areas',
  TASKS: 'tasks',
  NOTES: 'notes',
  INBOX: 'inbox',
  QUERIES: 'queries',
  DAILY: 'dailyStandups',
  POMODORO: 'pomodoroSessions',
  ENDPOINTS: 'endpoints',
  SECRETS: 'secrets',
  META: 'meta',
} as const;

type StoreName = (typeof STORE_NAMES)[keyof typeof STORE_NAMES];

const LEGACY_V2_KEYS = {
  TASKS: 'devhub_tasks_v2',
  NOTES: 'devhub_notes_v2',
  INBOX: 'devhub_inbox_v2',
  QUERIES: 'devhub_queries_v2',
  DAILY: 'devhub_daily_v2',
  POMODORO: 'devhub_pomodoro_v2',
  ENDPOINTS: 'devhub_endpoints_v2',
  SECRETS: 'devhub_secrets_v2',
  VAULT_PIN: 'devhub_vault_pin_v2',
};

const SESSION_KEY = 'devhub_session_user_id';

/**
 * Deterministic pure-JS SHA-256 so password hashing works identically
 * on localhost, LAN HTTP URLs, and HTTPS (GitHub Pages).
 */
export function hashPassword(input: string): string {
  const rightRotate = (value: number, amount: number) => (value >>> amount) | (value << (32 - amount));
  const mathPow = Math.pow;
  const maxWord = mathPow(2, 32);
  let result = '';

  const words: number[] = [];
  const ascii = unescape(encodeURIComponent(input));
  const asciiBitLength = ascii.length * 8;

  const hash: number[] = [];
  const k: number[] = [];
  let primeCounter = 0;

  const isComposite: Record<number, boolean> = {};
  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (let i = 0; i < 313; i += candidate) {
        isComposite[i] = true;
      }
      hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
    }
  }

  let padded = ascii + '\x80';
  while ((padded.length % 64) - 56) padded += '\x00';
  for (let i = 0; i < padded.length; i++) {
    const j = padded.charCodeAt(i);
    words[i >> 2] |= j << (((3 - i) % 4) * 8);
  }
  words[words.length] = (asciiBitLength / maxWord) | 0;
  words[words.length] = asciiBitLength;

  for (let j = 0; j < words.length; ) {
    const w = words.slice(j, (j += 16));
    const oldHash = hash.slice(0);

    for (let i = 0; i < 64; i++) {
      const w15 = w[i - 15];
      const w2 = w[i - 2];

      const a = hash[0];
      const e = hash[4];
      const temp1 =
        hash[7] +
        (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
        ((e & hash[5]) ^ (~e & hash[6])) +
        k[i] +
        (w[i] =
          i < 16
            ? w[i]
            : (w[i - 16] +
                (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                w[i - 7] +
                (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
              0);

      const temp2 =
        (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
        ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));

      hash.unshift((temp1 + temp2) | 0);
      hash.pop();
      hash[4] = (hash[4] + temp1) | 0;
    }

    for (let i = 0; i < 8; i++) {
      hash[i] = (hash[i] + oldHash[i]) | 0;
    }
  }

  for (let i = 0; i < 8; i++) {
    for (let j = 3; j + 1; j--) {
      const b = (hash[i] >> (j * 8)) & 255;
      result += (b < 16 ? '0' : '') + b.toString(16);
    }
  }
  return result;
}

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

function createDefaultAdmin(): User {
  return {
    id: 'user-admin',
    username: 'admin',
    fullName: 'Administrador',
    passwordHash: hashPassword('1234'),
    role: 'admin',
    areaId: 'area-general',
    active: true,
    createdAt: new Date().toISOString(),
  };
}

class IndexedDatabase {
  private dbPromise: Promise<IDBDatabase> | null = null;

  private open(): Promise<IDBDatabase> {
    if (this.dbPromise) return this.dbPromise;

    this.dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;
        const stores: { name: StoreName; keyPath: string }[] = [
          { name: STORE_NAMES.USERS, keyPath: 'id' },
          { name: STORE_NAMES.AREAS, keyPath: 'id' },
          { name: STORE_NAMES.TASKS, keyPath: 'id' },
          { name: STORE_NAMES.NOTES, keyPath: 'id' },
          { name: STORE_NAMES.INBOX, keyPath: 'id' },
          { name: STORE_NAMES.QUERIES, keyPath: 'id' },
          { name: STORE_NAMES.DAILY, keyPath: 'id' },
          { name: STORE_NAMES.POMODORO, keyPath: 'id' },
          { name: STORE_NAMES.ENDPOINTS, keyPath: 'id' },
          { name: STORE_NAMES.SECRETS, keyPath: 'id' },
          { name: STORE_NAMES.META, keyPath: 'key' },
        ];

        stores.forEach(s => {
          if (!db.objectStoreNames.contains(s.name)) {
            db.createObjectStore(s.name, { keyPath: s.keyPath });
          }
        });
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    return this.dbPromise;
  }

  async getAll<T>(storeName: StoreName): Promise<T[]> {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as T[]) || []);
      req.onerror = () => reject(req.error);
    });
  }

  async replaceAll<T>(storeName: StoreName, items: T[]): Promise<void> {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      store.clear();
      items.forEach(item => store.put(item));
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async getMeta<T>(key: string): Promise<T | null> {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAMES.META, 'readonly');
      const store = tx.objectStore(STORE_NAMES.META);
      const req = store.get(key);
      req.onsuccess = () => resolve(req.result ? (req.result.value as T) : null);
      req.onerror = () => reject(req.error);
    });
  }

  async setMeta<T>(key: string, value: T): Promise<void> {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAMES.META, 'readwrite');
      const store = tx.objectStore(STORE_NAMES.META);
      store.put({ key, value });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  /**
   * Initialize IndexedDB:
   * - Migrates any existing v2 localStorage data once
   * - Ensures default areas exist if empty
   * - Ensures default `admin` (pass `1234`) user exists if no admin exists
   */
  async init(): Promise<{
    users: User[];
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
  }> {
    await this.open();

    // Migrate localStorage v2 data into IndexedDB if not migrated yet
    const migrated = await this.getMeta<boolean>('migrated_from_v2');
    if (!migrated) {
      const readLegacy = <T,>(k: string): T[] => {
        try {
          const raw = localStorage.getItem(k);
          if (!raw) return [];
          const parsed = JSON.parse(raw);
          return Array.isArray(parsed) ? parsed : [];
        } catch {
          return [];
        }
      };

      const legacyTasks = readLegacy<Task>(LEGACY_V2_KEYS.TASKS);
      const legacyNotes = readLegacy<Note>(LEGACY_V2_KEYS.NOTES);
      const legacyInbox = readLegacy<InboxItem>(LEGACY_V2_KEYS.INBOX);
      const legacyQueries = readLegacy<QuerySnippet>(LEGACY_V2_KEYS.QUERIES);
      const legacyDaily = readLegacy<DailyStandup>(LEGACY_V2_KEYS.DAILY);
      const legacyPomodoro = readLegacy<PomodoroSession>(LEGACY_V2_KEYS.POMODORO);
      const legacyEndpoints = readLegacy<EndpointItem>(LEGACY_V2_KEYS.ENDPOINTS);
      const legacySecrets = readLegacy<EnvSecret>(LEGACY_V2_KEYS.SECRETS);
      const legacyPin = localStorage.getItem(LEGACY_V2_KEYS.VAULT_PIN);

      if (legacyTasks.length) await this.replaceAll(STORE_NAMES.TASKS, legacyTasks);
      if (legacyNotes.length) await this.replaceAll(STORE_NAMES.NOTES, legacyNotes);
      if (legacyInbox.length) await this.replaceAll(STORE_NAMES.INBOX, legacyInbox);
      if (legacyQueries.length) await this.replaceAll(STORE_NAMES.QUERIES, legacyQueries);
      if (legacyDaily.length) await this.replaceAll(STORE_NAMES.DAILY, legacyDaily);
      if (legacyPomodoro.length) await this.replaceAll(STORE_NAMES.POMODORO, legacyPomodoro);
      if (legacyEndpoints.length) await this.replaceAll(STORE_NAMES.ENDPOINTS, legacyEndpoints);
      if (legacySecrets.length) await this.replaceAll(STORE_NAMES.SECRETS, legacySecrets);
      if (legacyPin) await this.setMeta('vault_pin', legacyPin);

      await this.setMeta('migrated_from_v2', true);
    }

    let areas = await this.getAll<Area>(STORE_NAMES.AREAS);
    if (areas.length === 0) {
      areas = DEFAULT_AREAS;
      await this.replaceAll(STORE_NAMES.AREAS, areas);
    }

    let users = await this.getAll<User>(STORE_NAMES.USERS);
    if (users.length === 0) {
      users = [createDefaultAdmin()];
      await this.replaceAll(STORE_NAMES.USERS, users);
    }

    const [tasks, notes, inbox, queries, dailyStandups, pomodoroSessions, endpoints, secrets, vaultPin] =
      await Promise.all([
        this.getAll<Task>(STORE_NAMES.TASKS),
        this.getAll<Note>(STORE_NAMES.NOTES),
        this.getAll<InboxItem>(STORE_NAMES.INBOX),
        this.getAll<QuerySnippet>(STORE_NAMES.QUERIES),
        this.getAll<DailyStandup>(STORE_NAMES.DAILY),
        this.getAll<PomodoroSession>(STORE_NAMES.POMODORO),
        this.getAll<EndpointItem>(STORE_NAMES.ENDPOINTS),
        this.getAll<EnvSecret>(STORE_NAMES.SECRETS),
        this.getMeta<string>('vault_pin'),
      ]);

    return {
      users,
      areas,
      tasks,
      notes,
      inbox,
      queries,
      dailyStandups,
      pomodoroSessions,
      endpoints,
      secrets,
      vaultPin: vaultPin || '1234',
    };
  }

  getSessionUserId(): string | null {
    try {
      return localStorage.getItem(SESSION_KEY);
    } catch {
      return null;
    }
  }

  setSessionUserId(userId: string | null) {
    try {
      if (userId) {
        localStorage.setItem(SESSION_KEY, userId);
      } else {
        localStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // ignore
    }
  }

  async exportAllData() {
    const [users, areas, tasks, notes, inbox, queries, dailyStandups, pomodoroSessions, endpoints, secrets] =
      await Promise.all([
        this.getAll<User>(STORE_NAMES.USERS),
        this.getAll<Area>(STORE_NAMES.AREAS),
        this.getAll<Task>(STORE_NAMES.TASKS),
        this.getAll<Note>(STORE_NAMES.NOTES),
        this.getAll<InboxItem>(STORE_NAMES.INBOX),
        this.getAll<QuerySnippet>(STORE_NAMES.QUERIES),
        this.getAll<DailyStandup>(STORE_NAMES.DAILY),
        this.getAll<PomodoroSession>(STORE_NAMES.POMODORO),
        this.getAll<EndpointItem>(STORE_NAMES.ENDPOINTS),
        this.getAll<EnvSecret>(STORE_NAMES.SECRETS),
      ]);

    return {
      version: 3,
      database: DB_NAME,
      exportedAt: new Date().toISOString(),
      users,
      areas,
      tasks,
      notes,
      inbox,
      queries,
      dailyStandups,
      pomodoroSessions,
      endpoints,
      secrets,
    };
  }

  async importAllData(data: any) {
    if (Array.isArray(data.users) && data.users.length > 0) await this.replaceAll(STORE_NAMES.USERS, data.users);
    if (Array.isArray(data.areas) && data.areas.length > 0) await this.replaceAll(STORE_NAMES.AREAS, data.areas);
    if (Array.isArray(data.tasks)) await this.replaceAll(STORE_NAMES.TASKS, data.tasks);
    if (Array.isArray(data.notes)) await this.replaceAll(STORE_NAMES.NOTES, data.notes);
    if (Array.isArray(data.inbox)) await this.replaceAll(STORE_NAMES.INBOX, data.inbox);
    if (Array.isArray(data.queries)) await this.replaceAll(STORE_NAMES.QUERIES, data.queries);
    if (Array.isArray(data.dailyStandups)) await this.replaceAll(STORE_NAMES.DAILY, data.dailyStandups);
    if (Array.isArray(data.pomodoroSessions)) await this.replaceAll(STORE_NAMES.POMODORO, data.pomodoroSessions);
    if (Array.isArray(data.endpoints)) await this.replaceAll(STORE_NAMES.ENDPOINTS, data.endpoints);
    if (Array.isArray(data.secrets)) await this.replaceAll(STORE_NAMES.SECRETS, data.secrets);
  }

  async clearWorkspaceData(keepUsersAndAreas = true) {
    await Promise.all([
      this.replaceAll(STORE_NAMES.TASKS, []),
      this.replaceAll(STORE_NAMES.NOTES, []),
      this.replaceAll(STORE_NAMES.INBOX, []),
      this.replaceAll(STORE_NAMES.QUERIES, []),
      this.replaceAll(STORE_NAMES.DAILY, []),
      this.replaceAll(STORE_NAMES.POMODORO, []),
      this.replaceAll(STORE_NAMES.ENDPOINTS, []),
      this.replaceAll(STORE_NAMES.SECRETS, []),
    ]);

    Object.values(LEGACY_V2_KEYS).forEach(k => localStorage.removeItem(k));

    if (!keepUsersAndAreas) {
      await this.replaceAll(STORE_NAMES.AREAS, DEFAULT_AREAS);
      await this.replaceAll(STORE_NAMES.USERS, [createDefaultAdmin()]);
    }
  }
}

export const db = new IndexedDatabase();
