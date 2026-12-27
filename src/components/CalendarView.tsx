import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Clock, Plus } from 'lucide-react';
import { useStudyStore } from '../store/useStudyStore';
import type { CalendarEvent, Task } from '../types/study';
import { buildMonthGrid, formatFullDate, todayKey } from '../utils/dates';
import { ACCENT_COLORS, EVENT_TYPE_META } from '../utils/theme';

interface CalendarViewProps {
  onNewEvent: (dateKey: string) => void;
  onEditEvent: (event: CalendarEvent) => void;
  onEditTask: (task: Task) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const CalendarView: React.FC<CalendarViewProps> = ({
  onNewEvent,
  onEditEvent,
  onEditTask,
}) => {
  const { state } = useStudyStore();
  const today = todayKey();
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState(today);

  const cells = useMemo(() => buildMonthGrid(viewYear, viewMonth), [viewYear, viewMonth]);
  const subjectMap = useMemo(() => new Map(state.subjects.map((s) => [s.id, s])), [state.subjects]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const evt of state.events) {
      const list = map.get(evt.date) || [];
      list.push(evt);
      map.set(evt.date, list);
    }
    return map;
  }, [state.events]);

  const tasksByDate = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const t of state.tasks) {
      if (!t.dueDate) continue;
      const list = map.get(t.dueDate) || [];
      list.push(t);
      map.set(t.dueDate, list);
    }
    return map;
  }, [state.tasks]);

  const selectedEvents = (eventsByDate.get(selectedDate) || []).sort((a, b) =>
    a.startTime.localeCompare(b.startTime),
  );
  const selectedTasks = tasksByDate.get(selectedDate) || [];

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      {/* Month Grid */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6 xl:col-span-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
              {monthLabel}
            </h2>
            <button
              type="button"
              onClick={() => {
                setViewYear(now.getFullYear());
                setViewMonth(now.getMonth());
                setSelectedDate(today);
              }}
              className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              Today
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              aria-label="Previous month"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              aria-label="Next month"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNewEvent(selectedDate)}
              className="ml-2 flex h-9 items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 text-xs font-semibold text-white hover:bg-blue-700 whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Event
            </button>
          </div>
        </div>

        {/* Weekday headers */}
        <div className="mb-2 grid grid-cols-7 text-center text-xs font-semibold text-slate-400">
          {WEEKDAYS.map((day) => (
            <div key={day} className="py-1">
              {day}
            </div>
          ))}
        </div>

        {/* Day cells */}
        <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
          {cells.map(({ dateKey, inMonth }) => {
            const isToday = dateKey === today;
            const isSelected = dateKey === selectedDate;
            const dayEvents = eventsByDate.get(dateKey) || [];
            const dayTasks = tasksByDate.get(dateKey) || [];
            const dayNum = Number(dateKey.slice(8, 10));

            return (
              <button
                key={dateKey}
                type="button"
                onClick={() => setSelectedDate(dateKey)}
                className={`flex min-h-[72px] flex-col rounded-xl border p-1.5 text-left transition-colors sm:min-h-[88px] sm:p-2 ${
                  isSelected
                    ? 'border-blue-500 bg-blue-50/70 dark:border-blue-400 dark:bg-blue-500/12'
                    : 'border-slate-100 bg-slate-50/40 hover:bg-slate-100/70 dark:border-slate-800/70 dark:bg-slate-900/40 dark:hover:bg-slate-800/50'
                } ${!inMonth ? 'opacity-40' : ''}`}
              >
                <span
                  className={`inline-flex h-6 w-6 items-center justify-center rounded-full font-mono text-xs font-semibold tabular-nums ${
                    isToday
                      ? 'bg-blue-600 text-white'
                      : isSelected
                        ? 'text-blue-700 dark:text-blue-300'
                        : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {dayNum}
                </span>

                <div className="mt-1 flex flex-col gap-0.5 overflow-hidden">
                  {dayEvents.slice(0, 2).map((evt) => {
                    const accent = ACCENT_COLORS[EVENT_TYPE_META[evt.type].accent];
                    return (
                      <div key={evt.id} className="flex items-center gap-1 truncate">
                        <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${accent.dot}`} />
                        <span className="hidden truncate text-[10px] font-medium text-slate-700 dark:text-slate-300 sm:inline">
                          {evt.title}
                        </span>
                      </div>
                    );
                  })}
                  {dayTasks.slice(0, 1).map((t) => (
                    <div key={t.id} className="flex items-center gap-1 truncate">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-sm bg-slate-400 dark:bg-slate-500" />
                      <span className={`hidden truncate text-[10px] sm:inline ${t.status === 'done' ? 'text-slate-400 line-through' : 'text-slate-500 dark:text-slate-400'}`}>
                        {t.title}
                      </span>
                    </div>
                  ))}
                  {dayEvents.length + dayTasks.length > 3 && (
                    <span className="hidden font-mono text-[10px] text-slate-400 sm:inline">
                      +{dayEvents.length + dayTasks.length - 3} more
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Clean legend */}
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1.5 border-t border-slate-200/70 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          {(['exam', 'quiz', 'assignment', 'study'] as const).map((type) => {
            const meta = EVENT_TYPE_META[type];
            return (
              <span key={type} className="flex items-center gap-1.5">
                <span className={`h-2 w-2 rounded-full ${ACCENT_COLORS[meta.accent].dot}`} />
                {meta.label}
              </span>
            );
          })}
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm bg-slate-400" />
            Task Deadline
          </span>
        </div>
      </div>

      {/* Selected Day Agenda Panel */}
      <div className="flex flex-col gap-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 xl:col-span-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {selectedDate === today ? 'Today' : 'Selected day'}
            </p>
            <h3 className="mt-0.5 font-display text-base font-bold text-slate-900 dark:text-slate-100">
              {formatFullDate(selectedDate)}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onNewEvent(selectedDate)}
            aria-label="Add event on selected date"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-col gap-4">
          {/* Events section */}
          <div>
            <h4 className="mb-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              Scheduled events · {selectedEvents.length}
            </h4>
            {selectedEvents.length === 0 ? (
              <p className="rounded-xl bg-slate-50 px-3.5 py-4 text-xs text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
                No exams or study blocks scheduled for this day.
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {selectedEvents.map((evt) => {
                  const typeMeta = EVENT_TYPE_META[evt.type];
                  const accent = ACCENT_COLORS[typeMeta.accent];
                  const subj = subjectMap.get(evt.subjectId);
                  return (
                    <button
                      key={evt.id}
                      type="button"
                      onClick={() => onEditEvent(evt)}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 text-left transition-colors hover:border-blue-300 hover:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:hover:border-blue-500/50 dark:hover:bg-slate-800"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className={`font-semibold ${accent.text}`}>
                          {typeMeta.label} · {subj?.code || 'GEN'}
                        </span>
                        <span className="flex items-center gap-1 font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          <Clock className="h-3 w-3" />
                          {evt.startTime}
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {evt.title}
                      </p>
                      {evt.notes && (
                        <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                          {evt.notes}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Synced Task Deadlines */}
          <div className="border-t border-slate-200/70 pt-4 dark:border-slate-800">
            <h4 className="mb-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              Task deadlines · {selectedTasks.length}
            </h4>
            {selectedTasks.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No tasks due on this date.
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {selectedTasks.map((t) => {
                  const subj = subjectMap.get(t.subjectId);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onEditTask(t)}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 px-3.5 py-2.5 text-left transition-colors hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60"
                    >
                      <div className="min-w-0">
                        <p className={`truncate text-sm font-medium ${t.status === 'done' ? 'text-slate-400 line-through' : 'text-slate-800 dark:text-slate-100'}`}>
                          {t.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {subj?.code || 'GEN'} · {t.priority}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-xs tabular-nums text-slate-400">
                        {t.estimatedMinutes}m
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
