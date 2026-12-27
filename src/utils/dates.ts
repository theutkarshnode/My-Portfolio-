import type { FocusSession, Task } from '../types/study';

export function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function todayKey(): string {
  return toLocalDateKey(new Date());
}

export function addDaysKey(base: Date, days: number): string {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return toLocalDateKey(d);
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function diffDaysFromToday(key: string): number {
  const today = parseDateKey(todayKey());
  const target = parseDateKey(key);
  const diffMs = target.getTime() - today.getTime();
  return Math.round(diffMs / 86400000);
}

export function formatShortDue(key: string | null): string {
  if (!key) return 'No due date';
  const diff = diffDaysFromToday(key);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff === -1) return 'Yesterday';
  if (diff < -1) return `${Math.abs(diff)}d overdue`;
  if (diff <= 6) {
    return parseDateKey(key).toLocaleDateString('en-US', { weekday: 'short' });
  }
  return parseDateKey(key).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatFullDate(key: string): string {
  return parseDateKey(key).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

export function formatDurationCompact(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

export function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function computeStudyMinutesByDay(sessions: FocusSession[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const s of sessions) {
    if (s.mode !== 'focus') continue;
    const key = toLocalDateKey(new Date(s.completedAt));
    map.set(key, (map.get(key) || 0) + s.durationMinutes);
  }
  return map;
}

export function computeCompletedTasksByDay(tasks: Task[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const t of tasks) {
    if (t.status !== 'done' || !t.completedAt) continue;
    const key = toLocalDateKey(new Date(t.completedAt));
    map.set(key, (map.get(key) || 0) + 1);
  }
  return map;
}

export function computeStreaks(
  sessions: FocusSession[],
  tasks: Task[],
): { current: number; longest: number; activeDays: Set<string> } {
  const activeDays = new Set<string>();
  for (const s of sessions) {
    if (s.mode === 'focus' && s.durationMinutes > 0) {
      activeDays.add(toLocalDateKey(new Date(s.completedAt)));
    }
  }
  for (const t of tasks) {
    if (t.status === 'done' && t.completedAt) {
      activeDays.add(toLocalDateKey(new Date(t.completedAt)));
    }
  }

  // Current streak: count backwards from today (or yesterday if today not yet logged)
  let current = 0;
  const cursor = new Date();
  if (!activeDays.has(toLocalDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (activeDays.has(toLocalDateKey(cursor))) {
    current += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  // Longest streak across all recorded dates
  const sorted = Array.from(activeDays).sort();
  let longest = 0;
  let run = 0;
  let prev: Date | null = null;
  for (const key of sorted) {
    const dt = parseDateKey(key);
    if (prev) {
      const gap = Math.round((dt.getTime() - prev.getTime()) / 86400000);
      run = gap === 1 ? run + 1 : 1;
    } else {
      run = 1;
    }
    if (run > longest) longest = run;
    prev = dt;
  }

  return { current, longest, activeDays };
}

export function buildMonthGrid(year: number, monthIndex: number): Array<{ dateKey: string; inMonth: boolean }> {
  const first = new Date(year, monthIndex, 1);
  const startOffset = first.getDay(); // 0 = Sun
  const cells: Array<{ dateKey: string; inMonth: boolean }> = [];
  const start = new Date(year, monthIndex, 1 - startOffset);

  for (let i = 0; i < 42; i++) {
    const cellDate = new Date(start);
    cellDate.setDate(start.getDate() + i);
    cells.push({
      dateKey: toLocalDateKey(cellDate),
      inMonth: cellDate.getMonth() === monthIndex,
    });
  }
  return cells;
}

export function uid(prefix = 'id'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36).slice(-4)}`;
}
