export type TaskStatus = 'todo' | 'in_progress' | 'done';
export type TaskPriority = 'high' | 'medium' | 'low';

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  tags: string[];
  createdAt: string; // ISO string
  completedAt?: string | null; // ISO string
  linkedResourceIds?: string[]; // IDs of linked notes or queries
}

export type NoteType = 'note' | 'error_log';

export interface Note {
  id: string;
  title: string;
  content: string; // Markdown
  tags: string[];
  type: NoteType;
  errorDetails?: {
    errorMessage: string;
    cause: string;
    solution: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface InboxItem {
  id: string;
  text: string;
  createdAt: string;
  convertedTo?: 'task' | 'note' | null;
}

export interface QuerySnippet {
  id: string;
  name: string;
  engine: 'PostgreSQL' | 'MySQL' | 'SQLite' | 'Git' | 'Docker' | 'Linux' | 'MongoDB' | string;
  code: string;
  description: string;
  createdAt: string;
}

export interface EndpointItem {
  id: string;
  name: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  url: string;
  headers: Record<string, string>;
  body?: string;
  lastStatus?: number;
  lastResponse?: string;
  lastTestedAt?: string;
}

export interface EnvSecret {
  id: string;
  key: string;
  value: string;
  environment: string; // 'development' | 'production' | 'staging'
  createdAt: string;
}

export interface PomodoroSession {
  id: string;
  taskId?: string;
  taskTitle?: string;
  durationMinutes: number;
  completedAt: string;
}

export interface DailyStandup {
  id: string;
  date: string; // YYYY-MM-DD
  achievements: string;
  learnings: string;
  blockers: string;
  createdAt: string;
}

