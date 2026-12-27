import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Pause, Play, Plus, RotateCcw, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { useStudyStore } from '../store/useStudyStore';
import type { PomodoroMode } from '../types/study';
import { computeStudyMinutesByDay, formatCountdown, formatDurationCompact, todayKey } from '../utils/dates';
import { ACCENT_COLORS } from '../utils/theme';

const MODE_META: Record<
  PomodoroMode,
  { label: string; stroke: string; text: string; bgSoft: string; gradient: string }
> = {
  focus: {
    label: 'Focus',
    stroke: '#3B82F6',
    text: 'text-blue-600 dark:text-blue-400',
    bgSoft: 'bg-blue-50 dark:bg-blue-500/12',
    gradient: 'from-blue-500 to-purple-600',
  },
  'short-break': {
    label: 'Short Break',
    stroke: '#10B981',
    text: 'text-emerald-600 dark:text-emerald-400',
    bgSoft: 'bg-emerald-50 dark:bg-emerald-500/12',
    gradient: 'from-emerald-500 to-teal-500',
  },
  'long-break': {
    label: 'Long Break',
    stroke: '#7C3AED',
    text: 'text-purple-600 dark:text-purple-400',
    bgSoft: 'bg-purple-50 dark:bg-purple-500/12',
    gradient: 'from-purple-500 to-indigo-600',
  },
};

export const PomodoroWidget: React.FC<{ compact?: boolean; onExpand?: () => void }> = ({
  compact = false,
  onExpand,
}) => {
  const {
    state,
    setPomodoroMode,
    startPausePomodoro,
    resetPomodoro,
    skipPomodoro,
    linkPomodoroTask,
    updateSettings,
  } = useStudyStore();

  const { mode, isRunning, remainingSeconds, totalSeconds, completedInCycle, linkedTaskId } = state.pomodoro;
  const meta = MODE_META[mode];
  const progress = totalSeconds > 0 ? Math.min(1, Math.max(0, 1 - remainingSeconds / totalSeconds)) : 0;

  const size = compact ? 188 : 264;
  const strokeWidth = compact ? 10 : 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  const openTasks = useMemo(() => state.tasks.filter((t) => t.status !== 'done'), [state.tasks]);

  return (
    <div
      className={`flex flex-col items-center rounded-2xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900 ${
        compact ? 'p-5 shadow-xs' : 'studio-grid p-8 shadow-sm sm:p-10'
      }`}
    >
      {/* Header row in compact mode */}
      {compact && (
        <div className="mb-4 flex w-full items-center justify-between">
          <h2 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
            Focus Timer
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => updateSettings({ soundEnabled: !state.settings.soundEnabled })}
              aria-label={state.settings.soundEnabled ? 'Mute completion chime' : 'Enable completion chime'}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              {state.settings.soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            </button>
            {onExpand && (
              <button
                type="button"
                onClick={onExpand}
                className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
              >
                Full Studio
              </button>
            )}
          </div>
        </div>
      )}

      {/* Segmented Mode Switcher */}
      <div className="mb-5 flex items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
        {(['focus', 'short-break', 'long-break'] as PomodoroMode[]).map((m) => {
          const active = mode === m;
          return (
            <button
              key={m}
              type="button"
              onClick={() => setPomodoroMode(m)}
              className={`relative rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                active
                  ? 'text-slate-900 dark:text-white'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {active && (
                <motion.span
                  layoutId={compact ? 'pomo-mode-compact' : 'pomo-mode-full'}
                  transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                  className="absolute inset-0 rounded-lg bg-white shadow-xs dark:bg-slate-700"
                />
              )}
              <span className="relative z-10">{MODE_META[m].label}</span>
            </button>
          );
        })}
      </div>

      {/* Animated SVG Countdown Ring */}
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-slate-100 dark:text-slate-800"
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={meta.stroke}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            animate={{ strokeDashoffset: dashOffset }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span
            className={`font-mono font-bold tracking-tight tabular-nums text-slate-900 dark:text-white ${
              compact ? 'text-4xl' : 'text-6xl'
            }`}
          >
            {formatCountdown(remainingSeconds)}
          </span>
          <span className={`mt-1 text-xs font-medium ${meta.text}`}>
            {isRunning ? 'In progress' : 'Ready'}
          </span>
          <div className="mt-2.5 flex items-center gap-1.5" aria-label={`Cycle progress: ${completedInCycle % 4} of 4`}>
            {[0, 1, 2, 3].map((dotIdx) => (
              <span
                key={dotIdx}
                className={`h-1.5 w-1.5 rounded-full transition-colors ${
                  dotIdx < completedInCycle % 4
                    ? 'bg-blue-500'
                    : 'bg-slate-200 dark:bg-slate-700'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="mt-5 flex items-center gap-3">
        <button
          type="button"
          onClick={resetPomodoro}
          aria-label="Reset timer"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          <RotateCcw className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={startPausePomodoro}
          className={`flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r px-6 text-sm font-semibold text-white shadow-md transition-all hover:opacity-95 active:scale-[0.98] ${meta.gradient}`}
        >
          {isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          <span>{isRunning ? 'Pause' : 'Start'}</span>
        </button>

        <button
          type="button"
          onClick={skipPomodoro}
          aria-label="Skip to next phase"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          <SkipForward className="h-4 w-4" />
        </button>
      </div>

      {/* Linked Task Picker */}
      <div className="mt-5 w-full">
        <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">
          Working on
        </label>
        <select
          value={linkedTaskId || ''}
          onChange={(e) => linkPomodoroTask(e.target.value || null)}
          className="w-full truncate rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200"
        >
          <option value="">General focus session</option>
          {openTasks.map((t) => (
            <option key={t.id} value={t.id}>
              {t.title}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export const FocusTimerView: React.FC = () => {
  const { state, logManualFocusMinutes, updateSettings } = useStudyStore();
  const [manualMinutes, setManualMinutes] = useState(25);
  const [manualSubjectId, setManualSubjectId] = useState(state.subjects[0]?.id || '');

  const todayMinutes = computeStudyMinutesByDay(state.sessions).get(todayKey()) || 0;
  const goalPct = Math.min(100, Math.round((todayMinutes / state.settings.dailyFocusGoalMinutes) * 100));

  const recentSessions = useMemo(() => state.sessions.slice(0, 7), [state.sessions]);
  const subjectMap = useMemo(() => new Map(state.subjects.map((s) => [s.id, s])), [state.subjects]);

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <div className="xl:col-span-7">
        <PomodoroWidget />
      </div>

      <div className="flex flex-col gap-6 xl:col-span-5">
        {/* Daily Focus Goal Progress */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                Today&apos;s Focus Goal
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {formatDurationCompact(todayMinutes)} of {formatDurationCompact(state.settings.dailyFocusGoalMinutes)} completed
              </p>
            </div>
            <span className="font-mono text-2xl font-bold tabular-nums text-blue-600 dark:text-blue-400">
              {goalPct}%
            </span>
          </div>

          <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${goalPct}%` }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="h-full rounded-full bg-gradient-to-r from-blue-500 via-purple-500 to-emerald-500"
            />
          </div>

          <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-200/80 pt-4 text-xs dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Chime sound</span>
            <button
              type="button"
              onClick={() => updateSettings({ soundEnabled: !state.settings.soundEnabled })}
              className="flex items-center gap-1.5 font-semibold text-slate-700 hover:text-blue-600 dark:text-slate-200 dark:hover:text-blue-400"
            >
              {state.settings.soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              {state.settings.soundEnabled ? 'Enabled' : 'Muted'}
            </button>
          </div>
        </div>

        {/* Manual Focus Session Log */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
            Log Offline Study
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Studied away from the screen? Add minutes directly to your daily streak.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <select
              value={manualSubjectId}
              onChange={(e) => setManualSubjectId(e.target.value)}
              className="min-w-[140px] flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              {state.subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code} — {s.name}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={5}
              max={240}
              step={5}
              value={manualMinutes}
              onChange={(e) => setManualMinutes(Number(e.target.value))}
              aria-label="Study minutes"
              className="w-20 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
            <button
              type="button"
              onClick={() => logManualFocusMinutes(Math.max(5, Number(manualMinutes) || 25), manualSubjectId || null)}
              className="flex h-9 items-center gap-1 rounded-xl bg-slate-900 px-3.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
            >
              <Plus className="h-3.5 w-3.5" />
              Log
            </button>
          </div>
        </div>

        {/* Recent Sessions */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-3 font-display text-base font-bold text-slate-900 dark:text-slate-100">
            Recent Sessions
          </h2>
          {recentSessions.length === 0 ? (
            <p className="py-4 text-xs text-slate-500 dark:text-slate-400">
              Completed focus sprints will appear here automatically.
            </p>
          ) : (
            <ul className="divide-y divide-slate-200/80 dark:divide-slate-800">
              {recentSessions.map((sess) => {
                const subj = sess.subjectId ? subjectMap.get(sess.subjectId) : undefined;
                const accent = subj ? ACCENT_COLORS[subj.color] : ACCENT_COLORS.blue;
                return (
                  <li key={sess.id} className="flex items-center justify-between py-2.5 text-sm">
                    <div className="min-w-0">
                      <p className={`truncate text-xs font-semibold ${accent.text}`}>
                        {subj ? `${subj.code} · ${subj.name}` : 'General Focus'}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                        {new Date(sess.completedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        {' · '}
                        {new Date(sess.completedAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-200">
                      {sess.durationMinutes}m
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
