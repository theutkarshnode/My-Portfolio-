import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Flame,
  RotateCcw,
  Sparkles,
  Target,
} from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { useStudyStore } from '../store/useStudyStore';
import type { CalendarEvent, NavSection, Task, TaskStatus } from '../types/study';
import {
  addDaysKey,
  computeCompletedTasksByDay,
  computeStreaks,
  computeStudyMinutesByDay,
  diffDaysFromToday,
  formatDurationCompact,
  formatShortDue,
  getGreeting,
  todayKey,
} from '../utils/dates';
import { ACCENT_COLORS, EVENT_TYPE_META } from '../utils/theme';
import { PomodoroWidget } from './FocusTimerView';
import { TaskManager } from './TaskManager';

interface OverviewViewProps {
  onNavigate: (section: NavSection) => void;
  onEditTask: (task: Task) => void;
  onNewTaskWithStatus: (status: TaskStatus) => void;
  onStartFocusTask: (taskId: string) => void;
  onEditEvent: (event: CalendarEvent) => void;
  onOpenSettings: () => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  onNavigate,
  onEditTask,
  onNewTaskWithStatus,
  onStartFocusTask,
  onEditEvent,
  onOpenSettings,
}) => {
  const { state, loadSampleData, resetToBlankSlate } = useStudyStore();
  const isDark = state.settings.theme === 'dark';

  const today = todayKey();
  const minutesByDay = useMemo(() => computeStudyMinutesByDay(state.sessions), [state.sessions]);
  const tasksByDay = useMemo(() => computeCompletedTasksByDay(state.tasks), [state.tasks]);
  const streaks = useMemo(() => computeStreaks(state.sessions, state.tasks), [state.sessions, state.tasks]);

  const todayMinutes = minutesByDay.get(today) || 0;
  const focusGoalPct = Math.min(
    100,
    Math.round((todayMinutes / state.settings.dailyFocusGoalMinutes) * 100),
  );
  const doneToday = tasksByDay.get(today) || 0;
  const openTasksCount = state.tasks.filter((t) => t.status !== 'done').length;

  const subjectMap = useMemo(() => new Map(state.subjects.map((s) => [s.id, s])), [state.subjects]);

  const upcomingEvents = useMemo(() => {
    return state.events
      .filter((e) => diffDaysFromToday(e.date) >= 0)
      .sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`))
      .slice(0, 4);
  }, [state.events]);

  const nextExam = useMemo(() => {
    return (
      state.events
        .filter((e) => (e.type === 'exam' || e.type === 'quiz') && diffDaysFromToday(e.date) >= 0)
        .sort((a, b) => a.date.localeCompare(b.date))[0] || null
    );
  }, [state.events]);

  const weeklyChartData = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 7 }, (_, i) => {
      const key = addDaysKey(now, i - 6);
      const dt = new Date(now);
      dt.setDate(now.getDate() + (i - 6));
      const mins = minutesByDay.get(key) || 0;
      return {
        day: dt.toLocaleDateString('en-US', { weekday: 'short' }),
        minutes: mins,
        hours: Number((mins / 60).toFixed(1)),
      };
    });
  }, [minutesByDay]);

  const firstName = state.settings.studentName.split(' ')[0] || 'there';

  return (
    <div className="flex flex-col gap-6">
      {/* Greeting Header with subtle Sample/Blank switcher */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-[26px]">
            {getGreeting()}, {firstName}
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {openTasksCount > 0
              ? `You have ${openTasksCount} open ${openTasksCount === 1 ? 'task' : 'tasks'} and ${formatDurationCompact(
                  Math.max(0, state.settings.dailyFocusGoalMinutes - todayMinutes),
                )} left to hit today's goal.`
              : 'All caught up! Add tasks or launch a focus sprint whenever you are ready.'}
          </p>
        </div>

        <button
          type="button"
          onClick={state.settings.dataMode === 'sample' ? resetToBlankSlate : loadSampleData}
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 sm:self-auto whitespace-nowrap"
        >
          {state.settings.dataMode === 'sample' ? (
            <>
              <RotateCcw className="h-3.5 w-3.5 text-slate-500" />
              Start Blank Slate
            </>
          ) : (
            <>
              <Sparkles className="h-3.5 w-3.5 text-purple-500" />
              Load Sample Data
            </>
          )}
        </button>
      </div>

      {/* 4 Vibrant Gradient KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <motion.div
          whileHover={{ y: -2 }}
          transition={{ duration: 0.16 }}
          className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 p-5 text-white shadow-md shadow-blue-500/20"
        >
          <div className="flex items-center justify-between text-xs font-medium text-blue-100">
            <span>Daily Focus Goal</span>
            <Target className="h-4 w-4" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums">
            {formatDurationCompact(todayMinutes)}
            <span className="ml-1.5 text-sm font-normal text-blue-100">
              / {formatDurationCompact(state.settings.dailyFocusGoalMinutes)}
            </span>
          </p>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/25">
            <div
              className="h-full rounded-full bg-white transition-all duration-500"
              style={{ width: `${focusGoalPct}%` }}
            />
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -2 }}
          transition={{ duration: 0.16 }}
          className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 p-5 text-white shadow-md shadow-emerald-500/20"
        >
          <div className="flex items-center justify-between text-xs font-medium text-emerald-100">
            <span>Completed Today</span>
            <CheckCircle2 className="h-4 w-4" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums">
            {doneToday}
            <span className="ml-1.5 text-sm font-normal text-emerald-100">
              / {state.settings.dailyTaskGoal} target
            </span>
          </p>
          <p className="mt-3 text-xs text-emerald-50/90">
            {openTasksCount} remaining on your board
          </p>
        </motion.div>

        <motion.div
          whileHover={{ y: -2 }}
          transition={{ duration: 0.16 }}
          className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 p-5 text-white shadow-md shadow-amber-500/20"
        >
          <div className="flex items-center justify-between text-xs font-medium text-amber-50">
            <span>Study Streak</span>
            <Flame className="h-4 w-4" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums">
            {streaks.current} {streaks.current === 1 ? 'day' : 'days'}
          </p>
          <p className="mt-3 text-xs text-amber-50/90">
            Personal best · {streaks.longest} days
          </p>
        </motion.div>

        <motion.div
          whileHover={{ y: -2 }}
          transition={{ duration: 0.16 }}
          className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-rose-500 to-purple-600 p-5 text-white shadow-md shadow-rose-500/20"
        >
          <div className="flex items-center justify-between text-xs font-medium text-rose-100">
            <span>Next Assessment</span>
            <CalendarClock className="h-4 w-4" />
          </div>
          {nextExam ? (
            <>
              <p className="mt-2 font-mono text-2xl font-bold tabular-nums">
                {formatShortDue(nextExam.date)}
              </p>
              <p className="mt-3 truncate text-xs text-rose-50/95">{nextExam.title}</p>
            </>
          ) : (
            <>
              <p className="mt-2 font-mono text-2xl font-bold tabular-nums">Clear</p>
              <p className="mt-3 text-xs text-rose-50/90">No upcoming exams scheduled</p>
            </>
          )}
        </motion.div>
      </div>

      {/* Unified Middle Section: Weekly Snapshot + Upcoming Events (Left) & Live Pomodoro Timer (Right) */}
      <div className="grid grid-cols-1 items-stretch gap-6 xl:grid-cols-12">
        <div className="flex flex-col gap-6 xl:col-span-8">
          {/* Weekly Focus Chart Card */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                  Weekly Focus Momentum
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Hours studied across the past 7 days
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('analytics')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400 whitespace-nowrap"
              >
                Analytics
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="h-[190px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weeklyChartData} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
                  <defs>
                    <linearGradient id="overviewFocusGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#7C3AED" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="day"
                    tick={{ fill: isDark ? '#94A3B8' : '#64748B', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                      borderColor: isDark ? '#334155' : '#E2E8F0',
                      borderRadius: 12,
                      fontSize: 12,
                      color: isDark ? '#F1F5F9' : '#0F172A',
                    }}
                    formatter={(val) => [`${val} hrs`, 'Focused']}
                  />
                  <Area
                    type="monotone"
                    dataKey="hours"
                    stroke="#7C3AED"
                    strokeWidth={2.5}
                    fill="url(#overviewFocusGrad)"
                    activeDot={{ r: 5, fill: '#7C3AED', strokeWidth: 0 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Upcoming Exams & Study Schedule */}
          <div className="flex-1 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                Upcoming Schedule
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('calendar')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400 whitespace-nowrap"
              >
                Open Calendar
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {upcomingEvents.length === 0 ? (
              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-5 text-xs text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
                <span>No upcoming exams or study sessions yet.</span>
                <button
                  type="button"
                  onClick={() => onNavigate('calendar')}
                  className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
                >
                  Schedule one
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-200/70 dark:divide-slate-800">
                {upcomingEvents.map((evt) => {
                  const typeMeta = EVENT_TYPE_META[evt.type];
                  const accent = ACCENT_COLORS[typeMeta.accent];
                  const subj = subjectMap.get(evt.subjectId);
                  return (
                    <button
                      key={evt.id}
                      type="button"
                      onClick={() => onEditEvent(evt)}
                      className="flex w-full items-center justify-between gap-4 py-3 text-left transition-colors hover:opacity-80"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${accent.dot}`} />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {evt.title}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            <span className={accent.text}>{typeMeta.label}</span>
                            {' · '}
                            {subj?.code || 'GEN'}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 text-right font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                        {formatShortDue(evt.date)} · {evt.startTime}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Live Embedded Pomodoro Widget */}
        <div className="xl:col-span-4">
          <PomodoroWidget compact onExpand={() => onNavigate('focus')} />
        </div>
      </div>

      {/* Live Drag-and-Drop Task Manager right on the landing Overview */}
      <section className="pt-1">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
              Your Tasks
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Drag tasks between columns, reorder priority in list view, or click a checkbox to celebrate completion.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onOpenSettings}
              className="hidden text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 sm:inline"
            >
              Manage courses
            </button>
            <button
              type="button"
              onClick={() => onNavigate('tasks')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400 whitespace-nowrap"
            >
              Expand View
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <TaskManager
          compact
          onEditTask={onEditTask}
          onNewTaskWithStatus={onNewTaskWithStatus}
          onStartFocusTask={onStartFocusTask}
        />
      </section>
    </div>
  );
};
