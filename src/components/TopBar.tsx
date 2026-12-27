import React from 'react';
import { Menu, Moon, Plus, Sun, Timer } from 'lucide-react';
import { useStudyStore } from '../store/useStudyStore';
import type { NavSection } from '../types/study';
import { formatCountdown } from '../utils/dates';

interface TopBarProps {
  activeSection: NavSection;
  onOpenMobileMenu: () => void;
  onNewTask: () => void;
  onJumpFocus: () => void;
}

const SECTION_TITLES: Record<NavSection, string> = {
  overview: 'Overview',
  tasks: 'Tasks',
  focus: 'Focus Timer',
  calendar: 'Calendar',
  analytics: 'Analytics',
};

export const TopBar: React.FC<TopBarProps> = ({
  activeSection,
  onOpenMobileMenu,
  onNewTask,
  onJumpFocus,
}) => {
  const { state, toggleTheme } = useStudyStore();
  const isDark = state.settings.theme === 'dark';

  return (
    <header className="glass-surface sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-200/80 px-4 dark:border-slate-800/80 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open menu"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex min-w-0 items-baseline gap-2.5">
          <h1 className="truncate font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-xl">
            {SECTION_TITLES[activeSection]}
          </h1>
          <span className="hidden text-sm text-slate-400 dark:text-slate-600 sm:inline" aria-hidden="true">
            ·
          </span>
          <span className="hidden truncate text-sm text-slate-500 dark:text-slate-400 sm:inline">
            {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
          </span>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        {/* Live timer shortcut only when actively running and outside focus view */}
        {state.pomodoro.isRunning && activeSection !== 'focus' && (
          <button
            type="button"
            onClick={onJumpFocus}
            className="hidden items-center gap-2 rounded-xl bg-purple-50 px-3 py-2 text-xs font-medium text-purple-700 transition-colors hover:bg-purple-100 dark:bg-purple-500/15 dark:text-purple-300 dark:hover:bg-purple-500/25 sm:flex whitespace-nowrap shrink-0"
          >
            <Timer className="h-3.5 w-3.5" />
            <span className="font-mono tabular-nums">{formatCountdown(state.pomodoro.remainingSeconds)}</span>
          </button>
        )}

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          {isDark ? <Sun className="h-[18px] w-[18px] text-amber-400" /> : <Moon className="h-[18px] w-[18px]" />}
        </button>

        <button
          type="button"
          onClick={onNewTask}
          className="flex h-10 shrink-0 items-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm shadow-blue-600/25 transition-all hover:bg-blue-700 active:scale-[0.98] whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">New Task</span>
          <span className="sm:hidden">Add</span>
        </button>
      </div>
    </header>
  );
};
