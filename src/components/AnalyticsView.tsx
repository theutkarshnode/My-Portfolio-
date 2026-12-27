import React, { useMemo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Flame, Target, Trophy, CheckCircle2 } from 'lucide-react';
import { useStudyStore } from '../store/useStudyStore';
import {
  addDaysKey,
  computeCompletedTasksByDay,
  computeStreaks,
  computeStudyMinutesByDay,
  formatDurationCompact,
  todayKey,
} from '../utils/dates';
import { ACCENT_COLORS } from '../utils/theme';

export const AnalyticsView: React.FC = () => {
  const { state } = useStudyStore();
  const isDark = state.settings.theme === 'dark';

  const gridStroke = isDark ? 'rgba(148,163,184,0.12)' : 'rgba(100,116,139,0.14)';
  const axisColor = isDark ? '#94A3B8' : '#64748B';
  const tooltipStyle: React.CSSProperties = {
    backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
    borderColor: isDark ? '#334155' : '#E2E8F0',
    borderRadius: 12,
    fontSize: 12,
    color: isDark ? '#F1F5F9' : '#0F172A',
    boxShadow: '0 10px 25px rgba(15, 23, 42, 0.12)',
  };

  const minutesByDay = useMemo(() => computeStudyMinutesByDay(state.sessions), [state.sessions]);
  const tasksByDay = useMemo(() => computeCompletedTasksByDay(state.tasks), [state.tasks]);
  const streaks = useMemo(() => computeStreaks(state.sessions, state.tasks), [state.sessions, state.tasks]);

  // Last 7 days study hours & completed tasks
  const weeklyData = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 7 }, (_, i) => {
      const key = addDaysKey(now, i - 6);
      const dt = new Date(now);
      dt.setDate(now.getDate() + (i - 6));
      const mins = minutesByDay.get(key) || 0;
      return {
        day: dt.toLocaleDateString('en-US', { weekday: 'short' }),
        hours: Number((mins / 60).toFixed(2)),
        minutes: mins,
        tasks: tasksByDay.get(key) || 0,
      };
    });
  }, [minutesByDay, tasksByDay]);

  const weeklyMinutesTotal = weeklyData.reduce((acc, d) => acc + d.minutes, 0);
  const totalMinutesAll = state.sessions
    .filter((s) => s.mode === 'focus')
    .reduce((acc, s) => acc + s.durationMinutes, 0);
  const completedTasksCount = state.tasks.filter((t) => t.status === 'done').length;
  const todayMinutes = minutesByDay.get(todayKey()) || 0;
  const todayGoalPct = Math.min(
    100,
    Math.round((todayMinutes / state.settings.dailyFocusGoalMinutes) * 100),
  );

  // Subject breakdown donut data
  const subjectData = useMemo(() => {
    const totals = new Map<string, number>();
    for (const s of state.sessions) {
      if (s.mode !== 'focus' || !s.subjectId) continue;
      totals.set(s.subjectId, (totals.get(s.subjectId) || 0) + s.durationMinutes);
    }
    return state.subjects
      .map((subj) => ({
        name: subj.code,
        fullName: subj.name,
        minutes: totals.get(subj.id) || 0,
        hours: Number(((totals.get(subj.id) || 0) / 60).toFixed(1)),
        color: ACCENT_COLORS[subj.color].hex,
      }))
      .filter((item) => item.minutes > 0)
      .sort((a, b) => b.minutes - a.minutes);
  }, [state.sessions, state.subjects]);

  // 12-week (84-day) activity heatmap
  const heatmapCells = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 84 }, (_, idx) => {
      const daysAgo = 83 - idx;
      const key = addDaysKey(now, -daysAgo);
      const mins = minutesByDay.get(key) || 0;
      const done = tasksByDay.get(key) || 0;
      const score = mins + done * 15;
      const level = score === 0 ? 0 : score < 30 ? 1 : score < 65 ? 2 : score < 110 ? 3 : 4;
      return { key, mins, done, level };
    });
  }, [minutesByDay, tasksByDay]);

  const levelClasses = [
    'bg-slate-100 dark:bg-slate-800/80',
    'bg-emerald-200 dark:bg-emerald-900/60',
    'bg-emerald-300 dark:bg-emerald-700/80',
    'bg-emerald-500 dark:bg-emerald-500',
    'bg-emerald-600 dark:bg-emerald-400',
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Current Streak</span>
            <Flame className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {streaks.current} {streaks.current === 1 ? 'day' : 'days'}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Longest · {streaks.longest}d
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>This Week</span>
            <Trophy className="h-4 w-4 text-blue-500" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {formatDurationCompact(weeklyMinutesTotal)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            All time · {formatDurationCompact(totalMinutesAll)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Daily Goal</span>
            <Target className="h-4 w-4 text-purple-500" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {todayGoalPct}%
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {formatDurationCompact(todayMinutes)} / {formatDurationCompact(state.settings.dailyFocusGoalMinutes)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Tasks Completed</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {completedTasksCount}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Of {state.tasks.length} total tasks
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 xl:col-span-7">
          <div className="mb-5">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
              Weekly Focus Hours
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Study time logged across the past 7 days
            </p>
          </div>

          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="focusAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="day" tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} unit="h" />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value) => [`${value} hrs`, 'Focused']}
                />
                <Area
                  type="monotone"
                  dataKey="hours"
                  stroke="#3B82F6"
                  strokeWidth={2.5}
                  fill="url(#focusAreaGrad)"
                  activeDot={{ r: 5, strokeWidth: 0, fill: '#3B82F6' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Subject Distribution */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 xl:col-span-5">
          <div className="mb-4">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
              Time by Course
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Distribution of logged focus sessions
            </p>
          </div>

          {subjectData.length === 0 ? (
            <div className="flex h-[240px] items-center justify-center text-center text-xs text-slate-500 dark:text-slate-400">
              Complete a Pomodoro sprint to see your course breakdown.
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4 sm:flex-row">
              <div className="h-[210px] w-[210px] shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={subjectData}
                      dataKey="minutes"
                      nameKey="name"
                      innerRadius={58}
                      outerRadius={86}
                      paddingAngle={3}
                      strokeWidth={0}
                    >
                      {subjectData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={tooltipStyle}
                      formatter={(val) => [formatDurationCompact(Number(val)), 'Time']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <ul className="flex w-full flex-1 flex-col gap-2.5 text-xs">
                {subjectData.map((entry) => {
                  const pct = totalMinutesAll > 0 ? Math.round((entry.minutes / totalMinutesAll) * 100) : 0;
                  return (
                    <li key={entry.name} className="flex items-center justify-between gap-2">
                      <span className="flex min-w-0 items-center gap-2 text-slate-700 dark:text-slate-300">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: entry.color }}
                        />
                        <span className="truncate font-medium">{entry.name}</span>
                      </span>
                      <span className="shrink-0 font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        {entry.hours}h · {pct}%
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Tasks Completed Bar Chart + 12-Week Consistency Heatmap */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 xl:col-span-5">
          <div className="mb-4">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
              Daily Tasks Completed
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Completion momentum over the past week
            </p>
          </div>
          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="day" tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="tasks" name="Tasks" fill="#7C3AED" radius={[6, 6, 0, 0]} maxBarSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 xl:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                12-Week Study Consistency
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Each square represents a day of focused study or completed tasks
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              <span>Less</span>
              {levelClasses.map((cls, i) => (
                <span key={i} className={`h-3 w-3 rounded-[3px] ${cls}`} />
              ))}
              <span>More</span>
            </div>
          </div>

          <div className="overflow-x-auto pb-1">
            <div className="grid grid-flow-col grid-rows-7 gap-1.5 w-max min-w-full">
              {heatmapCells.map((cell) => (
                <div
                  key={cell.key}
                  title={`${cell.key}: ${cell.mins}m focused, ${cell.done} task(s) done`}
                  className={`h-5 w-5 rounded-[4px] transition-transform hover:scale-110 ${levelClasses[cell.level]}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
