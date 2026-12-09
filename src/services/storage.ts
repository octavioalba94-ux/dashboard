import type { Task, Note, InboxItem, QuerySnippet, DailyStandup, PomodoroSession, EndpointItem, EnvSecret } from '../types';

const STORAGE_KEYS = {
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

export const storage = {
  // Clear any legacy v1 sample data on initialization
  clearLegacyData() {
    try {
      const legacyKeys = [
        'devhub_tasks_v1',
        'devhub_notes_v1',
        'devhub_inbox_v1',
        'devhub_queries_v1',
        'devhub_daily_v1',
        'devhub_pomodoro_v1',
        'devhub_endpoints_v1',
        'devhub_secrets_v1',
      ];
      legacyKeys.forEach(k => localStorage.removeItem(k));
    } catch {
      // ignore
    }
  },

  getTasks(): Task[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.TASKS);
      if (!data) return [];
      return JSON.parse(data);
    } catch {
      return [];
    }
  },

  saveTasks(tasks: Task[]) {
    try {
      localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
    } catch (e) {
      console.error('Error saving tasks to localStorage', e);
    }
  },

  getNotes(): Note[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.NOTES);
      if (!data) return [];
      return JSON.parse(data);
    } catch {
      return [];
    }
  },

  saveNotes(notes: Note[]) {
    try {
      localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(notes));
    } catch (e) {
      console.error('Error saving notes to localStorage', e);
    }
  },

  getInbox(): InboxItem[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.INBOX);
      if (!data) return [];
      return JSON.parse(data);
    } catch {
      return [];
    }
  },

  saveInbox(items: InboxItem[]) {
    try {
      localStorage.setItem(STORAGE_KEYS.INBOX, JSON.stringify(items));
    } catch (e) {
      console.error('Error saving inbox to localStorage', e);
    }
  },

  getQueries(): QuerySnippet[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.QUERIES);
      if (!data) return [];
      return JSON.parse(data);
    } catch {
      return [];
    }
  },

  saveQueries(queries: QuerySnippet[]) {
    try {
      localStorage.setItem(STORAGE_KEYS.QUERIES, JSON.stringify(queries));
    } catch (e) {
      console.error('Error saving queries', e);
    }
  },

  getDailyStandups(): DailyStandup[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.DAILY);
      if (!data) return [];
      return JSON.parse(data);
    } catch {
      return [];
    }
  },

  saveDailyStandups(standups: DailyStandup[]) {
    try {
      localStorage.setItem(STORAGE_KEYS.DAILY, JSON.stringify(standups));
    } catch (e) {
      console.error('Error saving daily standups', e);
    }
  },

  getPomodoroSessions(): PomodoroSession[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.POMODORO);
      if (!data) return [];
      return JSON.parse(data);
    } catch {
      return [];
    }
  },

  savePomodoroSessions(sessions: PomodoroSession[]) {
    try {
      localStorage.setItem(STORAGE_KEYS.POMODORO, JSON.stringify(sessions));
    } catch (e) {
      console.error('Error saving pomodoros', e);
    }
  },

  getEndpoints(): EndpointItem[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.ENDPOINTS);
      if (!data) return [];
      return JSON.parse(data);
    } catch {
      return [];
    }
  },

  saveEndpoints(endpoints: EndpointItem[]) {
    try {
      localStorage.setItem(STORAGE_KEYS.ENDPOINTS, JSON.stringify(endpoints));
    } catch (e) {
      console.error('Error saving endpoints', e);
    }
  },

  getSecrets(): EnvSecret[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SECRETS);
      if (!data) return [];
      return JSON.parse(data);
    } catch {
      return [];
    }
  },

  saveSecrets(secrets: EnvSecret[]) {
    try {
      localStorage.setItem(STORAGE_KEYS.SECRETS, JSON.stringify(secrets));
    } catch (e) {
      console.error('Error saving secrets', e);
    }
  },

  getVaultPin(): string {
    return localStorage.getItem(STORAGE_KEYS.VAULT_PIN) || '1234';
  },

  setVaultPin(pin: string) {
    localStorage.setItem(STORAGE_KEYS.VAULT_PIN, pin);
  },

  exportAllData() {
    return {
      version: 2,
      exportedAt: new Date().toISOString(),
      tasks: this.getTasks(),
      notes: this.getNotes(),
      inbox: this.getInbox(),
      queries: this.getQueries(),
      dailyStandups: this.getDailyStandups(),
      pomodoroSessions: this.getPomodoroSessions(),
      endpoints: this.getEndpoints(),
      secrets: this.getSecrets(),
    };
  },

  importAllData(data: any) {
    if (Array.isArray(data.tasks)) this.saveTasks(data.tasks);
    if (Array.isArray(data.notes)) this.saveNotes(data.notes);
    if (Array.isArray(data.inbox)) this.saveInbox(data.inbox);
    if (Array.isArray(data.queries)) this.saveQueries(data.queries);
    if (Array.isArray(data.dailyStandups)) this.saveDailyStandups(data.dailyStandups);
    if (Array.isArray(data.pomodoroSessions)) this.savePomodoroSessions(data.pomodoroSessions);
    if (Array.isArray(data.endpoints)) this.saveEndpoints(data.endpoints);
    if (Array.isArray(data.secrets)) this.saveSecrets(data.secrets);
  },

  clearAllData() {
    Object.values(STORAGE_KEYS).forEach(k => localStorage.removeItem(k));
    this.clearLegacyData();
  },
};

// Auto clear legacy v1 test data once
storage.clearLegacyData();
