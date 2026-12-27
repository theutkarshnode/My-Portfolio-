export type AccentColor = 'blue' | 'purple' | 'green' | 'amber' | 'coral';

export type TaskPriority = 'high' | 'medium' | 'low';

export type TaskStatus = 'todo' | 'in-progress' | 'done';

export type TaskViewMode = 'board' | 'list';

export type CalendarEventType = 'exam' | 'assignment' | 'quiz' | 'study';

export type PomodoroMode = 'focus' | 'short-break' | 'long-break';

export type NavSection = 'overview' | 'tasks' | 'focus' | 'calendar' | 'analytics';

export interface Subject {
  id: string;
  name: string;
  code: string;
  color: AccentColor;
  credits: number;
}

export interface Subtask {
  id: string;
  title: string;
  done: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  subjectId: string;
  priority: TaskPriority;
  status: TaskStatus;
  order: number;
  dueDate: string | null; // YYYY-MM-DD
  estimatedMinutes: number;
  subtasks: Subtask[];
  createdAt: string; // ISO
  completedAt: string | null; // ISO
}

export interface CalendarEvent {
  id: string;
  title: string;
  type: CalendarEventType;
  subjectId: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  durationMinutes: number;
  notes: string;
}

export interface FocusSession {
  id: string;
  mode: PomodoroMode;
  durationMinutes: number;
  completedAt: string; // ISO
  taskId: string | null;
  subjectId: string | null;
}

export interface PomodoroState {
  mode: PomodoroMode;
  isRunning: boolean;
  targetEndTime: number | null; // epoch ms when running
  remainingSeconds: number; // snapshot when paused
  totalSeconds: number;
  completedInCycle: number;
  linkedTaskId: string | null;
}

export interface StudySettings {
  studentName: string;
  semesterLabel: string;
  theme: 'light' | 'dark';
  sidebarCollapsed: boolean;
  dailyFocusGoalMinutes: number;
  dailyTaskGoal: number;
  pomodoroMinutes: {
    focus: number;
    shortBreak: number;
    longBreak: number;
  };
  autoStartNext: boolean;
  soundEnabled: boolean;
  taskViewMode: TaskViewMode;
  dataMode: 'sample' | 'blank';
}

export interface StudyState {
  version: number;
  subjects: Subject[];
  tasks: Task[];
  events: CalendarEvent[];
  sessions: FocusSession[];
  pomodoro: PomodoroState;
  settings: StudySettings;
}

export interface ToastMessage {
  id: string;
  message: string;
  tone: 'success' | 'info' | 'warning';
  actionLabel?: string;
  onAction?: () => void;
}
