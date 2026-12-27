import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { CURRENT_VERSION, STORAGE_KEY, createBlankState, createSampleState } from '../data/seedData';
import type {
  AccentColor,
  CalendarEvent,
  FocusSession,
  PomodoroMode,
  StudySettings,
  StudyState,
  Subject,
  Task,
  TaskStatus,
  ToastMessage,
} from '../types/study';
import { celebrateTaskComplete, playChime } from '../utils/celebrations';
import { computeStudyMinutesByDay, todayKey, uid } from '../utils/dates';

function loadInitialState(): StudyState {
  if (typeof window === 'undefined') return createSampleState('light');
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSampleState('light');
    const parsed = JSON.parse(raw) as Partial<StudyState>;
    if (!parsed || typeof parsed !== 'object' || !parsed.settings) {
      return createSampleState('light');
    }
    const base = parsed.settings.dataMode === 'blank' ? createBlankState(parsed.settings.theme || 'light') : createSampleState(parsed.settings.theme || 'light');
    return {
      version: CURRENT_VERSION,
      subjects: Array.isArray(parsed.subjects) && parsed.subjects.length > 0 ? parsed.subjects : base.subjects,
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : base.tasks,
      events: Array.isArray(parsed.events) ? parsed.events : base.events,
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : base.sessions,
      pomodoro: parsed.pomodoro ? { ...base.pomodoro, ...parsed.pomodoro } : base.pomodoro,
      settings: { ...base.settings, ...parsed.settings },
    };
  } catch {
    return createSampleState('light');
  }
}

interface StudyContextValue {
  state: StudyState;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  // Tasks
  saveTask: (task: Omit<Task, 'id' | 'createdAt' | 'order' | 'completedAt'> & { id?: string }) => void;
  deleteTask: (id: string) => void;
  toggleTaskDone: (id: string) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  moveTaskStatus: (taskId: string, targetStatus: TaskStatus, targetIndex?: number) => void;
  reorderTasksInStatus: (status: TaskStatus, orderedIds: string[]) => void;
  reorderAllTasks: (orderedIds: string[]) => void;
  // Subjects
  addSubject: (subject: { name: string; code: string; color: AccentColor; credits: number }) => void;
  deleteSubject: (id: string) => void;
  // Events
  saveEvent: (event: Omit<CalendarEvent, 'id'> & { id?: string }) => void;
  deleteEvent: (id: string) => void;
  // Pomodoro
  setPomodoroMode: (mode: PomodoroMode) => void;
  startPausePomodoro: () => void;
  resetPomodoro: () => void;
  skipPomodoro: () => void;
  linkPomodoroTask: (taskId: string | null) => void;
  logManualFocusMinutes: (minutes: number, subjectId: string | null) => void;
  // Settings & Data Management
  updateSettings: (patch: Partial<StudySettings>) => void;
  toggleTheme: () => void;
  loadSampleData: () => void;
  resetToBlankSlate: () => void;
  exportStateJson: () => string;
  importStateJson: (jsonText: string) => { ok: boolean; error?: string };
}

const StudyContext = createContext<StudyContextValue | null>(null);

export const StudyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<StudyState>(() => loadInitialState());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const stateRef = useRef(state);
  stateRef.current = state;

  // Apply Tailwind v4 `.dark` class cleanly to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.settings.theme]);

  // Debounced automatic persistence to localStorage
  useEffect(() => {
    const handle = window.setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        // Storage quota exceeded or restricted mode
      }
    }, 180);
    return () => window.clearTimeout(handle);
  }, [state]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = uid('toast');
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const modeDurationSeconds = useCallback((mode: PomodoroMode, settings: StudySettings) => {
    if (mode === 'focus') return settings.pomodoroMinutes.focus * 60;
    if (mode === 'short-break') return settings.pomodoroMinutes.shortBreak * 60;
    return settings.pomodoroMinutes.longBreak * 60;
  }, []);

  const completePomodoroPhase = useCallback(
    (logSession: boolean) => {
      const current = stateRef.current;
      const { mode, linkedTaskId, completedInCycle } = current.pomodoro;
      const linkedTask = current.tasks.find((t) => t.id === linkedTaskId) || null;
      const durationMinutes =
        mode === 'focus'
          ? current.settings.pomodoroMinutes.focus
          : mode === 'short-break'
            ? current.settings.pomodoroMinutes.shortBreak
            : current.settings.pomodoroMinutes.longBreak;

      let nextSessions = current.sessions;
      let nextCompletedInCycle = completedInCycle;
      let hitDailyGoal = false;

      if (mode === 'focus' && logSession) {
        const beforeToday = computeStudyMinutesByDay(current.sessions).get(todayKey()) || 0;
        const newSession: FocusSession = {
          id: uid('sess'),
          mode: 'focus',
          durationMinutes,
          completedAt: new Date().toISOString(),
          taskId: linkedTaskId,
          subjectId: linkedTask?.subjectId || current.subjects[0]?.id || null,
        };
        nextSessions = [newSession, ...current.sessions];
        nextCompletedInCycle = completedInCycle + 1;
        hitDailyGoal =
          beforeToday < current.settings.dailyFocusGoalMinutes &&
          beforeToday + durationMinutes >= current.settings.dailyFocusGoalMinutes;
      }

      const nextMode: PomodoroMode =
        mode === 'focus'
          ? nextCompletedInCycle % 4 === 0
            ? 'long-break'
            : 'short-break'
          : 'focus';
      const nextSeconds = modeDurationSeconds(nextMode, current.settings);

      setState((prev) => ({
        ...prev,
        sessions: nextSessions,
        pomodoro: {
          ...prev.pomodoro,
          mode: nextMode,
          completedInCycle: nextCompletedInCycle,
          totalSeconds: nextSeconds,
          remainingSeconds: nextSeconds,
          isRunning: prev.settings.autoStartNext && logSession,
          targetEndTime: prev.settings.autoStartNext && logSession ? Date.now() + nextSeconds * 1000 : null,
        },
      }));

      if (logSession) {
        if (current.settings.soundEnabled) {
          playChime(hitDailyGoal ? 'goal' : 'complete');
        }
        if (mode === 'focus') {
          celebrateTaskComplete(hitDailyGoal ? 'big' : 'subtle');
          pushToast({
            tone: 'success',
            message: hitDailyGoal
              ? `Daily focus goal reached! Logged +${durationMinutes} min.`
              : `Focus session complete (+${durationMinutes} min logged).`,
          });
        } else {
          pushToast({
            tone: 'info',
            message: 'Break finished. Ready for your next focus sprint.',
          });
        }
      }
    },
    [modeDurationSeconds, pushToast],
  );

  // Accurate timestamp-delta Pomodoro loop at root level so navigation never interrupts timer
  useEffect(() => {
    if (!state.pomodoro.isRunning || !state.pomodoro.targetEndTime) return;
    const tick = () => {
      const target = stateRef.current.pomodoro.targetEndTime;
      if (!target) return;
      const secsLeft = Math.max(0, Math.ceil((target - Date.now()) / 1000));
      if (secsLeft <= 0) {
        completePomodoroPhase(true);
      } else {
        setState((prev) => {
          if (!prev.pomodoro.isRunning || prev.pomodoro.remainingSeconds === secsLeft) return prev;
          return {
            ...prev,
            pomodoro: {
              ...prev.pomodoro,
              remainingSeconds: secsLeft,
            },
          };
        });
      }
    };
    tick();
    const interval = window.setInterval(tick, 500);
    return () => window.clearInterval(interval);
  }, [state.pomodoro.isRunning, state.pomodoro.targetEndTime, completePomodoroPhase]);

  // Task actions
  const saveTask = useCallback(
    (payload: Omit<Task, 'id' | 'createdAt' | 'order' | 'completedAt'> & { id?: string }) => {
      setState((prev) => {
        if (payload.id) {
          const updated = prev.tasks.map((t) => {
            if (t.id !== payload.id) return t;
            const becameDone = t.status !== 'done' && payload.status === 'done';
            const leftDone = t.status === 'done' && payload.status !== 'done';
            return {
              ...t,
              ...payload,
              completedAt: becameDone ? new Date().toISOString() : leftDone ? null : t.completedAt,
            };
          });
          return { ...prev, tasks: updated };
        }
        const sameStatus = prev.tasks.filter((t) => t.status === payload.status);
        const newTask: Task = {
          ...payload,
          id: uid('task'),
          order: sameStatus.length,
          createdAt: new Date().toISOString(),
          completedAt: payload.status === 'done' ? new Date().toISOString() : null,
        };
        return { ...prev, tasks: [newTask, ...prev.tasks] };
      });
      pushToast({
        tone: 'success',
        message: payload.id ? 'Task updated.' : 'Task added to your board.',
      });
    },
    [pushToast],
  );

  const deleteTask = useCallback(
    (id: string) => {
      const removed = stateRef.current.tasks.find((t) => t.id === id);
      if (!removed) return;
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== id),
        pomodoro:
          prev.pomodoro.linkedTaskId === id
            ? { ...prev.pomodoro, linkedTaskId: null }
            : prev.pomodoro,
      }));
      pushToast({
        tone: 'info',
        message: `Removed "${removed.title}"`,
        actionLabel: 'Undo',
        onAction: () => {
          setState((prev) => ({
            ...prev,
            tasks: [...prev.tasks, removed],
          }));
        },
      });
    },
    [pushToast],
  );

  const toggleTaskDone = useCallback(
    (id: string) => {
      const target = stateRef.current.tasks.find((t) => t.id === id);
      if (!target) return;
      const markingDone = target.status !== 'done';
      const prevStatus = target.status;
      const prevCompletedAt = target.completedAt;

      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === id
            ? {
                ...t,
                status: markingDone ? 'done' : 'todo',
                completedAt: markingDone ? new Date().toISOString() : null,
              }
            : t,
        ),
      }));

      if (markingDone) {
        if (stateRef.current.settings.soundEnabled) playChime('complete');
        celebrateTaskComplete(target.priority === 'high' ? 'big' : 'subtle');
        pushToast({
          tone: 'success',
          message: `Completed "${target.title}"`,
          actionLabel: 'Undo',
          onAction: () => {
            setState((prev) => ({
              ...prev,
              tasks: prev.tasks.map((t) =>
                t.id === id ? { ...t, status: prevStatus, completedAt: prevCompletedAt } : t,
              ),
            }));
          },
        });
      }
    },
    [pushToast],
  );

  const toggleSubtask = useCallback((taskId: string, subtaskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => {
        if (t.id !== taskId) return t;
        return {
          ...t,
          subtasks: t.subtasks.map((s) => (s.id === subtaskId ? { ...s, done: !s.done } : s)),
        };
      }),
    }));
  }, []);

  const moveTaskStatus = useCallback(
    (taskId: string, targetStatus: TaskStatus, targetIndex?: number) => {
      const existing = stateRef.current.tasks.find((t) => t.id === taskId);
      if (!existing) return;
      const becameDone = existing.status !== 'done' && targetStatus === 'done';

      setState((prev) => {
        const task = prev.tasks.find((t) => t.id === taskId);
        if (!task) return prev;
        const others = prev.tasks.filter((t) => t.id !== taskId);
        const destList = others
          .filter((t) => t.status === targetStatus)
          .sort((a, b) => a.order - b.order);

        const movedTask: Task = {
          ...task,
          status: targetStatus,
          completedAt:
            targetStatus === 'done'
              ? task.completedAt || new Date().toISOString()
              : null,
        };

        const insertAt =
          typeof targetIndex === 'number'
            ? Math.max(0, Math.min(targetIndex, destList.length))
            : destList.length;
        destList.splice(insertAt, 0, movedTask);

        const normalizedDest = new Map<string, number>();
        destList.forEach((t, i) => normalizedDest.set(t.id, i));

        const nextTasks = [...others, movedTask].map((t) =>
          normalizedDest.has(t.id) ? { ...t, order: normalizedDest.get(t.id)! } : t,
        );
        return { ...prev, tasks: nextTasks };
      });

      if (becameDone) {
        if (stateRef.current.settings.soundEnabled) playChime('complete');
        celebrateTaskComplete(existing.priority === 'high' ? 'big' : 'subtle');
        pushToast({
          tone: 'success',
          message: `Moved "${existing.title}" to Done`,
        });
      }
    },
    [pushToast],
  );

  const reorderTasksInStatus = useCallback((status: TaskStatus, orderedIds: string[]) => {
    setState((prev) => {
      const rankMap = new Map<string, number>();
      orderedIds.forEach((id, idx) => rankMap.set(id, idx));
      return {
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.status === status && rankMap.has(t.id)
            ? { ...t, order: rankMap.get(t.id)! }
            : t,
        ),
      };
    });
  }, []);

  const reorderAllTasks = useCallback((orderedIds: string[]) => {
    setState((prev) => {
      const rankMap = new Map<string, number>();
      orderedIds.forEach((id, idx) => rankMap.set(id, idx));
      return {
        ...prev,
        tasks: prev.tasks.map((t) =>
          rankMap.has(t.id) ? { ...t, order: rankMap.get(t.id)! } : t,
        ),
      };
    });
  }, []);

  // Subjects
  const addSubject = useCallback(
    (subject: { name: string; code: string; color: AccentColor; credits: number }) => {
      const newSubject: Subject = {
        id: uid('subj'),
        ...subject,
      };
      setState((prev) => ({
        ...prev,
        subjects: [...prev.subjects, newSubject],
      }));
      pushToast({ tone: 'success', message: `Added course ${subject.code}.` });
    },
    [pushToast],
  );

  const deleteSubject = useCallback(
    (id: string) => {
      if (stateRef.current.subjects.length <= 1) {
        pushToast({ tone: 'warning', message: 'Keep at least one course in your workspace.' });
        return;
      }
      setState((prev) => {
        const remaining = prev.subjects.filter((s) => s.id !== id);
        const fallbackId = remaining[0].id;
        return {
          ...prev,
          subjects: remaining,
          tasks: prev.tasks.map((t) => (t.subjectId === id ? { ...t, subjectId: fallbackId } : t)),
          events: prev.events.map((e) => (e.subjectId === id ? { ...e, subjectId: fallbackId } : e)),
        };
      });
      pushToast({ tone: 'info', message: 'Course removed and linked items reassigned.' });
    },
    [pushToast],
  );

  // Events
  const saveEvent = useCallback(
    (payload: Omit<CalendarEvent, 'id'> & { id?: string }) => {
      setState((prev) => {
        if (payload.id) {
          return {
            ...prev,
            events: prev.events.map((e) => (e.id === payload.id ? { ...payload, id: payload.id } : e)),
          };
        }
        return {
          ...prev,
          events: [...prev.events, { ...payload, id: uid('evt') }],
        };
      });
      pushToast({
        tone: 'success',
        message: payload.id ? 'Event updated.' : 'Added to your calendar.',
      });
    },
    [pushToast],
  );

  const deleteEvent = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        events: prev.events.filter((e) => e.id !== id),
      }));
      pushToast({ tone: 'info', message: 'Calendar event deleted.' });
    },
    [pushToast],
  );

  // Pomodoro controls
  const setPomodoroMode = useCallback(
    (mode: PomodoroMode) => {
      setState((prev) => {
        const secs = modeDurationSeconds(mode, prev.settings);
        return {
          ...prev,
          pomodoro: {
            ...prev.pomodoro,
            mode,
            isRunning: false,
            targetEndTime: null,
            totalSeconds: secs,
            remainingSeconds: secs,
          },
        };
      });
    },
    [modeDurationSeconds],
  );

  const startPausePomodoro = useCallback(() => {
    setState((prev) => {
      if (prev.pomodoro.isRunning) {
        const left = prev.pomodoro.targetEndTime
          ? Math.max(0, Math.ceil((prev.pomodoro.targetEndTime - Date.now()) / 1000))
          : prev.pomodoro.remainingSeconds;
        return {
          ...prev,
          pomodoro: {
            ...prev.pomodoro,
            isRunning: false,
            targetEndTime: null,
            remainingSeconds: left,
          },
        };
      }
      const left = prev.pomodoro.remainingSeconds > 0 ? prev.pomodoro.remainingSeconds : prev.pomodoro.totalSeconds;
      return {
        ...prev,
        pomodoro: {
          ...prev.pomodoro,
          isRunning: true,
          remainingSeconds: left,
          targetEndTime: Date.now() + left * 1000,
        },
      };
    });
  }, []);

  const resetPomodoro = useCallback(() => {
    setState((prev) => {
      const secs = modeDurationSeconds(prev.pomodoro.mode, prev.settings);
      return {
        ...prev,
        pomodoro: {
          ...prev.pomodoro,
          isRunning: false,
          targetEndTime: null,
          totalSeconds: secs,
          remainingSeconds: secs,
        },
      };
    });
  }, [modeDurationSeconds]);

  const skipPomodoro = useCallback(() => {
    completePomodoroPhase(false);
  }, [completePomodoroPhase]);

  const linkPomodoroTask = useCallback((taskId: string | null) => {
    setState((prev) => ({
      ...prev,
      pomodoro: { ...prev.pomodoro, linkedTaskId: taskId },
    }));
  }, []);

  const logManualFocusMinutes = useCallback(
    (minutes: number, subjectId: string | null) => {
      if (minutes <= 0) return;
      const session: FocusSession = {
        id: uid('sess'),
        mode: 'focus',
        durationMinutes: minutes,
        completedAt: new Date().toISOString(),
        taskId: null,
        subjectId,
      };
      setState((prev) => ({
        ...prev,
        sessions: [session, ...prev.sessions],
      }));
      celebrateTaskComplete('subtle');
      pushToast({ tone: 'success', message: `Logged +${minutes} minutes of focused study.` });
    },
    [pushToast],
  );

  // Settings & Data management
  const updateSettings = useCallback(
    (patch: Partial<StudySettings>) => {
      setState((prev) => {
        const nextSettings: StudySettings = {
          ...prev.settings,
          ...patch,
          pomodoroMinutes: patch.pomodoroMinutes
            ? { ...prev.settings.pomodoroMinutes, ...patch.pomodoroMinutes }
            : prev.settings.pomodoroMinutes,
        };
        let nextPomodoro = prev.pomodoro;
        if (patch.pomodoroMinutes && !prev.pomodoro.isRunning) {
          const secs = modeDurationSeconds(prev.pomodoro.mode, nextSettings);
          nextPomodoro = {
            ...prev.pomodoro,
            totalSeconds: secs,
            remainingSeconds: secs,
          };
        }
        return {
          ...prev,
          settings: nextSettings,
          pomodoro: nextPomodoro,
        };
      });
    },
    [modeDurationSeconds],
  );

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: prev.settings.theme === 'dark' ? 'light' : 'dark',
      },
    }));
  }, []);

  const loadSampleData = useCallback(() => {
    const theme = stateRef.current.settings.theme;
    setState(createSampleState(theme));
    pushToast({ tone: 'success', message: 'Sample semester data loaded.' });
  }, [pushToast]);

  const resetToBlankSlate = useCallback(() => {
    const theme = stateRef.current.settings.theme;
    setState(createBlankState(theme));
    pushToast({ tone: 'info', message: 'Workspace cleared to a blank slate.' });
  }, [pushToast]);

  const exportStateJson = useCallback(() => {
    return JSON.stringify(stateRef.current, null, 2);
  }, []);

  const importStateJson = useCallback(
    (jsonText: string): { ok: boolean; error?: string } => {
      try {
        const parsed = JSON.parse(jsonText) as Partial<StudyState>;
        if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.tasks) || !Array.isArray(parsed.subjects)) {
          return { ok: false, error: 'File does not look like a valid StudyFlow backup.' };
        }
        const fallback = createBlankState(stateRef.current.settings.theme);
        setState({
          version: CURRENT_VERSION,
          subjects: parsed.subjects.length > 0 ? parsed.subjects : fallback.subjects,
          tasks: parsed.tasks,
          events: Array.isArray(parsed.events) ? parsed.events : [],
          sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
          pomodoro: parsed.pomodoro ? { ...fallback.pomodoro, ...parsed.pomodoro } : fallback.pomodoro,
          settings: parsed.settings ? { ...fallback.settings, ...parsed.settings } : fallback.settings,
        });
        pushToast({ tone: 'success', message: 'Backup imported successfully.' });
        return { ok: true };
      } catch {
        return { ok: false, error: 'Invalid JSON file. Please check the file and try again.' };
      }
    },
    [pushToast],
  );

  const value = useMemo<StudyContextValue>(
    () => ({
      state,
      toasts,
      dismissToast,
      pushToast,
      saveTask,
      deleteTask,
      toggleTaskDone,
      toggleSubtask,
      moveTaskStatus,
      reorderTasksInStatus,
      reorderAllTasks,
      addSubject,
      deleteSubject,
      saveEvent,
      deleteEvent,
      setPomodoroMode,
      startPausePomodoro,
      resetPomodoro,
      skipPomodoro,
      linkPomodoroTask,
      logManualFocusMinutes,
      updateSettings,
      toggleTheme,
      loadSampleData,
      resetToBlankSlate,
      exportStateJson,
      importStateJson,
    }),
    [
      state,
      toasts,
      dismissToast,
      pushToast,
      saveTask,
      deleteTask,
      toggleTaskDone,
      toggleSubtask,
      moveTaskStatus,
      reorderTasksInStatus,
      reorderAllTasks,
      addSubject,
      deleteSubject,
      saveEvent,
      deleteEvent,
      setPomodoroMode,
      startPausePomodoro,
      resetPomodoro,
      skipPomodoro,
      linkPomodoroTask,
      logManualFocusMinutes,
      updateSettings,
      toggleTheme,
      loadSampleData,
      resetToBlankSlate,
      exportStateJson,
      importStateJson,
    ],
  );

  return React.createElement(StudyContext.Provider, { value }, children);
};

export function useStudyStore(): StudyContextValue {
  const ctx = useContext(StudyContext);
  if (!ctx) throw new Error('useStudyStore must be used inside StudyProvider');
  return ctx;
}
