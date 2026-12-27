import React, { useMemo, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { motion } from 'framer-motion';
import { Columns3, List, Plus, Search, Sparkles } from 'lucide-react';
import { useStudyStore } from '../store/useStudyStore';
import type { Task, TaskPriority, TaskStatus } from '../types/study';
import { todayKey } from '../utils/dates';
import { PRIORITY_META } from '../utils/theme';
import { TaskCard, TaskListRow } from './TaskCard';

interface TaskManagerProps {
  compact?: boolean;
  onEditTask: (task: Task) => void;
  onNewTaskWithStatus: (status: TaskStatus) => void;
  onStartFocusTask: (taskId: string) => void;
}

const COLUMNS: Array<{ id: TaskStatus; title: string; dotClass: string }> = [
  { id: 'todo', title: 'To Do', dotClass: 'bg-blue-500' },
  { id: 'in-progress', title: 'In Progress', dotClass: 'bg-purple-500' },
  { id: 'done', title: 'Done', dotClass: 'bg-emerald-500' },
];

const DroppableColumn: React.FC<{
  id: TaskStatus;
  title: string;
  dotClass: string;
  count: number;
  onAdd: () => void;
  children: React.ReactNode;
}> = ({ id, title, dotClass, count, onAdd, children }) => {
  const { setNodeRef, isOver } = useDroppable({ id, data: { type: 'column', status: id } });

  return (
    <div
      ref={setNodeRef}
      className={`flex min-h-[260px] flex-col rounded-2xl border p-3.5 transition-colors ${
        isOver
          ? 'border-blue-400 bg-blue-50/50 dark:border-blue-500/60 dark:bg-blue-500/8'
          : 'border-slate-200/70 bg-slate-100/70 dark:border-slate-800/70 dark:bg-slate-900/50'
      }`}
    >
      <div className="mb-3 flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${dotClass}`} />
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">{title}</h3>
          <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">{count}</span>
        </div>
        <button
          type="button"
          onClick={onAdd}
          aria-label={`Add task to ${title}`}
          className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-white hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-2.5">{children}</div>
    </div>
  );
};

export const TaskManager: React.FC<TaskManagerProps> = ({
  compact = false,
  onEditTask,
  onNewTaskWithStatus,
  onStartFocusTask,
}) => {
  const {
    state,
    updateSettings,
    saveTask,
    deleteTask,
    toggleTaskDone,
    moveTaskStatus,
    reorderTasksInStatus,
    reorderAllTasks,
    loadSampleData,
  } = useStudyStore();

  const viewMode = state.settings.taskViewMode;
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | TaskPriority>('all');
  const [quickTitle, setQuickTitle] = useState('');
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const subjectMap = useMemo(() => {
    const map = new Map<string, (typeof state.subjects)[number]>();
    state.subjects.forEach((s) => map.set(s.id, s));
    return map;
  }, [state.subjects]);

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.tasks
      .filter((t) => {
        if (subjectFilter !== 'all' && t.subjectId !== subjectFilter) return false;
        if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
        if (q && !t.title.toLowerCase().includes(q) && !t.description.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => {
        if (viewMode === 'list') {
          if (a.status === 'done' && b.status !== 'done') return 1;
          if (a.status !== 'done' && b.status === 'done') return -1;
          if (a.order !== b.order) return a.order - b.order;
          return PRIORITY_META[a.priority].rank - PRIORITY_META[b.priority].rank;
        }
        return a.order - b.order;
      });
  }, [state.tasks, search, subjectFilter, priorityFilter, viewMode]);

  const activeTask = activeId ? state.tasks.find((t) => t.id === activeId) || null : null;

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const title = quickTitle.trim();
    if (!title) return;
    saveTask({
      title,
      description: '',
      subjectId: subjectFilter !== 'all' ? subjectFilter : state.subjects[0]?.id || 'subj_general',
      priority: priorityFilter !== 'all' ? priorityFilter : 'medium',
      status: 'todo',
      dueDate: todayKey(),
      estimatedMinutes: 30,
      subtasks: [],
    });
    setQuickTitle('');
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(String(event.active.id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    if (!over) return;

    const draggedId = String(active.id);
    const overId = String(over.id);
    if (draggedId === overId) return;

    if (viewMode === 'list') {
      const ids = filteredTasks.map((t) => t.id);
      const oldIdx = ids.indexOf(draggedId);
      const newIdx = ids.indexOf(overId);
      if (oldIdx !== -1 && newIdx !== -1) {
        const reordered = arrayMove(ids, oldIdx, newIdx);
        reorderAllTasks(reordered);
      }
      return;
    }

    // Kanban board drag-and-drop
    const draggedTask = state.tasks.find((t) => t.id === draggedId);
    if (!draggedTask) return;

    const columnIds: TaskStatus[] = ['todo', 'in-progress', 'done'];
    const isOverColumn = columnIds.includes(overId as TaskStatus);
    if (isOverColumn) {
      const destStatus = overId as TaskStatus;
      if (draggedTask.status !== destStatus) {
        moveTaskStatus(draggedId, destStatus);
      }
      return;
    }

    const overTask = state.tasks.find((t) => t.id === overId);
    if (!overTask) return;

    if (draggedTask.status === overTask.status) {
      const colTasks = state.tasks
        .filter((t) => t.status === draggedTask.status)
        .sort((a, b) => a.order - b.order);
      const ids = colTasks.map((t) => t.id);
      const oldIdx = ids.indexOf(draggedId);
      const newIdx = ids.indexOf(overId);
      if (oldIdx !== -1 && newIdx !== -1) {
        reorderTasksInStatus(draggedTask.status, arrayMove(ids, oldIdx, newIdx));
      }
    } else {
      const destCol = state.tasks
        .filter((t) => t.status === overTask.status)
        .sort((a, b) => a.order - b.order);
      const targetIndex = destCol.findIndex((t) => t.id === overId);
      moveTaskStatus(draggedId, overTask.status, targetIndex >= 0 ? targetIndex : destCol.length);
    }
  };

  const hasFilters = Boolean(search.trim()) || subjectFilter !== 'all' || priorityFilter !== 'all';

  return (
    <div className="flex flex-col gap-5">
      {/* Toolbar: Quick-Add + Segmented Board/List Switch + Filters */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          {/* Quick-Add Inline Bar */}
          <form onSubmit={handleQuickAdd} className="flex flex-1 items-center gap-2">
            <div className="relative flex-1">
              <Plus className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={quickTitle}
                onChange={(e) => setQuickTitle(e.target.value)}
                placeholder="Quick-add a task and press Enter..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
            <button
              type="submit"
              className="h-10 shrink-0 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white whitespace-nowrap"
            >
              Add Task
            </button>
          </form>

          {/* Animated Board / List Toggle */}
          <div className="flex shrink-0 items-center gap-1 self-start rounded-xl bg-slate-200/70 p-1 dark:bg-slate-800/80 md:self-auto">
            {(
              [
                { id: 'board', label: 'Board', icon: Columns3 },
                { id: 'list', label: 'List', icon: List },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              const active = viewMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateSettings({ taskViewMode: opt.id })}
                  className={`relative flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={compact ? 'task-view-overview' : 'task-view-full'}
                      transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                      className="absolute inset-0 rounded-lg bg-white shadow-xs dark:bg-slate-700"
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Search & Filter Row */}
        {(!compact || state.tasks.length > 0) && (
          <div className="flex flex-wrap items-center gap-2.5">
            {!compact && (
              <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search tasks..."
                  className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>
            )}

            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              aria-label="Filter by course"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            >
              <option value="all">All courses</option>
              {state.subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code} — {s.name}
                </option>
              ))}
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as 'all' | TaskPriority)}
              aria-label="Filter by priority"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            >
              <option value="all">All priorities</option>
              <option value="high">High priority</option>
              <option value="medium">Medium priority</option>
              <option value="low">Low priority</option>
            </select>

            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setSubjectFilter('all');
                  setPriorityFilter('all');
                }}
                className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
              >
                Reset filters
              </button>
            )}
          </div>
        )}
      </div>

      {/* Empty State for Blank Slate */}
      {state.tasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center dark:border-slate-700 dark:bg-slate-900/60">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
            Your task board is ready
          </h3>
          <p className="mt-1.5 max-w-md text-sm text-slate-500 dark:text-slate-400">
            Add your first assignment above or load sample semester data to preview charts, streaks, and drag-and-drop columns.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={() => onNewTaskWithStatus('todo')}
              className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              Create First Task
            </button>
            <button
              type="button"
              onClick={loadSampleData}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Sparkles className="h-4 w-4 text-purple-500" />
              Load Sample Data
            </button>
          </div>
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/80 bg-white px-6 py-12 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            No tasks match your current filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setSubjectFilter('all');
              setPriorityFilter('all');
            }}
            className="mt-3 text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          {viewMode === 'board' ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {COLUMNS.map((col) => {
                const colTasks = filteredTasks.filter((t) => t.status === col.id);
                return (
                  <DroppableColumn
                    key={col.id}
                    id={col.id}
                    title={col.title}
                    dotClass={col.dotClass}
                    count={colTasks.length}
                    onAdd={() => onNewTaskWithStatus(col.id)}
                  >
                    <SortableContext items={colTasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
                      {colTasks.length === 0 ? (
                        <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-slate-300/70 px-3 py-8 text-center text-xs text-slate-400 dark:border-slate-700/80 dark:text-slate-500">
                          Drop a task here
                        </div>
                      ) : (
                        colTasks.map((task) => (
                          <TaskCard
                            key={task.id}
                            task={task}
                            subject={subjectMap.get(task.subjectId)}
                            onToggleDone={toggleTaskDone}
                            onEdit={onEditTask}
                            onDelete={deleteTask}
                            onStartFocus={onStartFocusTask}
                          />
                        ))
                      )}
                    </SortableContext>
                  </DroppableColumn>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <div className="hidden items-center gap-3 px-3.5 text-xs font-medium text-slate-400 sm:flex">
                <span className="w-6" />
                <span className="w-5" />
                <span className="flex-1">Task</span>
                <div className="flex items-center gap-6">
                  <span className="w-20">Course</span>
                  <span className="w-16">Priority</span>
                  <span className="w-20">Status</span>
                  <span className="w-20 text-right">Due</span>
                  <span className="w-12 text-right">Est.</span>
                </div>
                <span className="w-[68px]" />
              </div>

              <SortableContext items={filteredTasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
                {filteredTasks.map((task) => (
                  <TaskListRow
                    key={task.id}
                    task={task}
                    subject={subjectMap.get(task.subjectId)}
                    onToggleDone={toggleTaskDone}
                    onEdit={onEditTask}
                    onDelete={deleteTask}
                    onStartFocus={onStartFocusTask}
                  />
                ))}
              </SortableContext>
            </div>
          )}

          <DragOverlay>
            {activeTask ? (
              viewMode === 'board' ? (
                <TaskCard
                  task={activeTask}
                  subject={subjectMap.get(activeTask.subjectId)}
                  isOverlay
                  onToggleDone={() => {}}
                  onEdit={() => {}}
                  onDelete={() => {}}
                />
              ) : (
                <TaskListRow
                  task={activeTask}
                  subject={subjectMap.get(activeTask.subjectId)}
                  isOverlay
                  onToggleDone={() => {}}
                  onEdit={() => {}}
                  onDelete={() => {}}
                />
              )
            ) : null}
          </DragOverlay>
        </DndContext>
      )}
    </div>
  );
};
