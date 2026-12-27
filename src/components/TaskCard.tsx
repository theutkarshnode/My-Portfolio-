import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { motion } from 'framer-motion';
import { Check, GripVertical, Play, Trash2 } from 'lucide-react';
import type { Subject, Task } from '../types/study';
import { diffDaysFromToday, formatDurationCompact, formatShortDue } from '../utils/dates';
import { ACCENT_COLORS, PRIORITY_META } from '../utils/theme';

interface TaskCardProps {
  task: Task;
  subject: Subject | undefined;
  isOverlay?: boolean;
  onToggleDone: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onStartFocus?: (taskId: string) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  subject,
  isOverlay = false,
  onToggleDone,
  onEdit,
  onDelete,
  onStartFocus,
}) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    data: { type: 'task', task },
    disabled: isOverlay,
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const isDone = task.status === 'done';
  const priority = PRIORITY_META[task.priority];
  const accent = subject ? ACCENT_COLORS[subject.color] : ACCENT_COLORS.blue;
  const completedSubtasks = task.subtasks.filter((s) => s.done).length;
  const isOverdue = task.dueDate && !isDone && diffDaysFromToday(task.dueDate) < 0;

  return (
    <div
      ref={isOverlay ? undefined : setNodeRef}
      style={isOverlay ? undefined : style}
      className={`group relative rounded-2xl border bg-white p-4 transition-all dark:bg-slate-900 ${
        isDragging
          ? 'opacity-40 border-dashed border-blue-400'
          : isOverlay
            ? 'border-blue-400 shadow-xl shadow-slate-900/15 rotate-[1.5deg] dark:shadow-black/50'
            : 'border-slate-200/90 shadow-xs hover:border-slate-300 hover:shadow-md hover:shadow-slate-900/5 dark:border-slate-800 dark:hover:border-slate-700'
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Animated Checkbox */}
        <button
          type="button"
          onClick={() => onToggleDone(task.id)}
          aria-label={isDone ? 'Mark task incomplete' : 'Mark task complete'}
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all ${
            isDone
              ? 'border-emerald-500 bg-emerald-500 text-white'
              : 'border-slate-300 bg-white hover:border-blue-500 dark:border-slate-600 dark:bg-slate-800 dark:hover:border-blue-400'
          }`}
        >
          {isDone && (
            <motion.span
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 520, damping: 24 }}
            >
              <Check className="h-3.5 w-3.5 stroke-[2.8]" />
            </motion.span>
          )}
        </button>

        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => onEdit(task)}
            className={`block w-full text-left text-sm font-semibold leading-snug transition-colors ${
              isDone
                ? 'text-slate-400 line-through dark:text-slate-500'
                : 'text-slate-900 hover:text-blue-600 dark:text-slate-100 dark:hover:text-blue-400'
            }`}
          >
            {task.title}
          </button>

          {/* Clean Zero-Pill Metadata */}
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span className={`font-medium ${accent.text}`}>{subject?.code || 'GEN'}</span>
            <span aria-hidden="true">·</span>
            <span className={`font-medium ${priority.textClass}`}>{priority.label}</span>
            {task.dueDate && (
              <>
                <span aria-hidden="true">·</span>
                <span className={`font-mono tabular-nums ${isOverdue ? 'font-semibold text-rose-600 dark:text-rose-400' : ''}`}>
                  {formatShortDue(task.dueDate)}
                </span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{formatDurationCompact(task.estimatedMinutes)}</span>
          </div>

          {task.subtasks.length > 0 && (
            <div className="mt-2.5 flex items-center gap-2">
              <div className="h-1 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-blue-500 transition-all duration-300"
                  style={{ width: `${(completedSubtasks / task.subtasks.length) * 100}%` }}
                />
              </div>
              <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                {completedSubtasks}/{task.subtasks.length}
              </span>
            </div>
          )}
        </div>

        {/* Drag Handle & Actions */}
        <div className="flex shrink-0 items-center gap-0.5">
          {!isDone && onStartFocus && (
            <button
              type="button"
              onClick={() => onStartFocus(task.id)}
              title="Focus on this task"
              aria-label={`Start focus timer for ${task.title}`}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 opacity-0 transition-all hover:bg-purple-50 hover:text-purple-600 group-hover:opacity-100 focus-visible:opacity-100 dark:hover:bg-purple-500/15 dark:hover:text-purple-400"
            >
              <Play className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onDelete(task.id)}
            title="Delete task"
            aria-label={`Delete ${task.title}`}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 opacity-0 transition-all hover:bg-rose-50 hover:text-rose-600 group-hover:opacity-100 focus-visible:opacity-100 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
          {!isOverlay && (
            <button
              type="button"
              {...attributes}
              {...listeners}
              aria-label={`Drag ${task.title}`}
              className="flex h-7 w-7 cursor-grab touch-none items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 active:cursor-grabbing dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <GripVertical className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export const TaskListRow: React.FC<TaskCardProps> = ({
  task,
  subject,
  isOverlay = false,
  onToggleDone,
  onEdit,
  onDelete,
  onStartFocus,
}) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    data: { type: 'task', task },
    disabled: isOverlay,
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const isDone = task.status === 'done';
  const priority = PRIORITY_META[task.priority];
  const accent = subject ? ACCENT_COLORS[subject.color] : ACCENT_COLORS.blue;
  const isOverdue = task.dueDate && !isDone && diffDaysFromToday(task.dueDate) < 0;
  const statusLabel =
    task.status === 'done' ? 'Done' : task.status === 'in-progress' ? 'In Progress' : 'To Do';

  return (
    <div
      ref={isOverlay ? undefined : setNodeRef}
      style={isOverlay ? undefined : style}
      className={`group flex items-center gap-3 rounded-xl border bg-white px-3.5 py-3 transition-all dark:bg-slate-900 ${
        isDragging
          ? 'border-dashed border-blue-400 opacity-40'
          : isOverlay
            ? 'border-blue-400 shadow-xl shadow-slate-900/15 dark:shadow-black/50'
            : 'border-slate-200/80 hover:border-slate-300 hover:bg-slate-50/70 dark:border-slate-800 dark:hover:border-slate-700 dark:hover:bg-slate-800/40'
      }`}
    >
      {!isOverlay && (
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label={`Reorder ${task.title}`}
          className="flex h-8 w-6 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-slate-400 hover:text-slate-700 active:cursor-grabbing dark:hover:text-slate-200"
        >
          <GripVertical className="h-4 w-4" />
        </button>
      )}

      <button
        type="button"
        onClick={() => onToggleDone(task.id)}
        aria-label={isDone ? 'Mark task incomplete' : 'Mark task complete'}
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all ${
          isDone
            ? 'border-emerald-500 bg-emerald-500 text-white'
            : 'border-slate-300 bg-white hover:border-blue-500 dark:border-slate-600 dark:bg-slate-800'
        }`}
      >
        {isDone && <Check className="h-3.5 w-3.5 stroke-[2.8]" />}
      </button>

      <div className="min-w-0 flex-1">
        <button
          type="button"
          onClick={() => onEdit(task)}
          className={`block w-full truncate text-left text-sm font-semibold ${
            isDone
              ? 'text-slate-400 line-through dark:text-slate-500'
              : 'text-slate-900 hover:text-blue-600 dark:text-slate-100 dark:hover:text-blue-400'
          }`}
        >
          {task.title}
        </button>
        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 sm:hidden">
          <span className={accent.text}>{subject?.code || 'GEN'}</span>
          <span aria-hidden="true">·</span>
          <span className={priority.textClass}>{priority.label}</span>
          {task.dueDate && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{formatShortDue(task.dueDate)}</span>
            </>
          )}
        </div>
      </div>

      {/* Desktop tabular aligned columns */}
      <div className="hidden shrink-0 items-center gap-6 text-xs sm:flex">
        <span className={`w-20 font-medium ${accent.text}`}>{subject?.code || 'GEN'}</span>
        <span className={`w-16 font-medium ${priority.textClass}`}>{priority.label}</span>
        <span className="w-20 text-slate-500 dark:text-slate-400">{statusLabel}</span>
        <span
          className={`w-20 text-right font-mono tabular-nums ${
            isOverdue ? 'font-semibold text-rose-600 dark:text-rose-400' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          {formatShortDue(task.dueDate)}
        </span>
        <span className="w-12 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400">
          {formatDurationCompact(task.estimatedMinutes)}
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-0.5">
        {!isDone && onStartFocus && (
          <button
            type="button"
            onClick={() => onStartFocus(task.id)}
            aria-label={`Focus on ${task.title}`}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-purple-50 hover:text-purple-600 dark:hover:bg-purple-500/15 dark:hover:text-purple-400"
          >
            <Play className="h-3.5 w-3.5" />
          </button>
        )}
        <button
          type="button"
          onClick={() => onDelete(task.id)}
          aria-label={`Delete ${task.title}`}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
