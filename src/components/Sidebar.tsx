import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart3,
  CalendarDays,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Settings,
  Timer,
  X,
} from 'lucide-react';
import { useStudyStore } from '../store/useStudyStore';
import type { NavSection } from '../types/study';
import { STUDENT_AVATAR_URL } from '../utils/theme';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenSettings: () => void;
}

const NAV_ITEMS: Array<{ id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'focus', label: 'Focus Timer', icon: Timer },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  mobileOpen,
  onCloseMobile,
  onOpenSettings,
}) => {
  const { state, updateSettings } = useStudyStore();
  const collapsed = state.settings.sidebarCollapsed;
  const [avatarFailed, setAvatarFailed] = useState(false);

  const openTaskCount = state.tasks.filter((t) => t.status !== 'done').length;
  const initials = state.settings.studentName
    .split(' ')
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'ST';

  const renderBrandMark = (isCollapsed: boolean) => (
    <div className={`flex items-center gap-3 ${isCollapsed ? 'justify-center' : 'px-1'}`}>
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-600 text-white shadow-sm shadow-blue-500/25">
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
          <path
            d="M4.5 14.5C7 9.5 10.5 7 15 7c2.4 0 3.7.7 4.5 1.5M6.5 18.5c2.2-3.4 5.1-5.2 9-5.2 1.8 0 3 .4 4 1"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="17.5" cy="7.8" r="1.8" fill="#FBBF24" />
        </svg>
      </div>
      {!isCollapsed && (
        <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap">
          StudyFlow
        </span>
      )}
    </div>
  );

  const renderNavList = (isCollapsed: boolean, isMobile = false) => (
    <nav className="flex flex-col gap-1" aria-label="Main navigation">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = activeSection === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              onSelectSection(item.id);
              if (isMobile) onCloseMobile();
            }}
            title={isCollapsed ? item.label : undefined}
            className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
              isCollapsed ? 'justify-center' : ''
            } ${
              active
                ? 'text-blue-600 dark:text-blue-400'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
            }`}
          >
            {active && (
              <motion.span
                layoutId={isMobile ? 'sidebar-active-mobile' : 'sidebar-active-desktop'}
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-xl bg-blue-50 dark:bg-blue-500/12"
              />
            )}
            <Icon className="relative z-10 h-[18px] w-[18px] shrink-0" />
            {!isCollapsed && (
              <>
                <span className="relative z-10 flex-1 text-left">{item.label}</span>
                {item.id === 'tasks' && openTaskCount > 0 && (
                  <span className="relative z-10 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                    {openTaskCount}
                  </span>
                )}
                {item.id === 'focus' && state.pomodoro.isRunning && (
                  <span className="relative z-10 font-mono text-xs font-medium tabular-nums text-purple-600 dark:text-purple-400">
                    Running
                  </span>
                )}
              </>
            )}
          </button>
        );
      })}
    </nav>
  );

  const renderFooter = (isCollapsed: boolean, isMobile = false) => (
    <div className="border-t border-slate-200/80 pt-3 dark:border-slate-800/80">
      <button
        type="button"
        onClick={() => {
          onOpenSettings();
          if (isMobile) onCloseMobile();
        }}
        title={isCollapsed ? 'Settings' : undefined}
        className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100 ${
          isCollapsed ? 'justify-center' : ''
        }`}
      >
        <Settings className="h-[18px] w-[18px] shrink-0" />
        {!isCollapsed && <span className="whitespace-nowrap">Settings & Data</span>}
      </button>

      <div
        className={`mt-2 flex items-center gap-3 rounded-xl px-2 py-2 ${
          isCollapsed ? 'justify-center' : ''
        }`}
      >
        <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full bg-gradient-to-br from-blue-500 to-purple-600 ring-1 ring-slate-200 dark:ring-slate-700">
          {!avatarFailed ? (
            <img
              src={STUDENT_AVATAR_URL}
              alt={state.settings.studentName}
              referrerPolicy="no-referrer"
              onError={() => setAvatarFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-white">
              {initials}
            </div>
          )}
        </div>
        {!isCollapsed && (
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
              {state.settings.studentName}
            </p>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
              {state.settings.semesterLabel}
            </p>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Collapsible Animated Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 76 : 248 }}
        transition={{ type: 'spring', stiffness: 360, damping: 34 }}
        className="relative hidden h-screen shrink-0 flex-col justify-between border-r border-slate-200/80 bg-white px-3 py-5 dark:border-slate-800/80 dark:bg-slate-900 lg:flex"
      >
        <div className="flex flex-col gap-7">
          {renderBrandMark(collapsed)}
          {renderNavList(collapsed)}
        </div>

        <div className="flex flex-col gap-2">
          {renderFooter(collapsed)}
        </div>

        {/* Floating Collapse Handle */}
        <button
          type="button"
          onClick={() => updateSettings({ sidebarCollapsed: !collapsed })}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="absolute -right-3 top-8 z-20 flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition-colors hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:text-slate-100"
        >
          {collapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
        </button>
      </motion.aside>

      {/* Mobile / Tablet Slide-Over Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={onCloseMobile}
              className="fixed inset-0 z-40 bg-slate-950/45 backdrop-blur-xs lg:hidden"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 380, damping: 36 }}
              className="fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col justify-between border-r border-slate-200 bg-white px-4 py-5 shadow-xl dark:border-slate-800 dark:bg-slate-900 lg:hidden"
            >
              <div className="flex flex-col gap-7">
                <div className="flex items-center justify-between">
                  {renderBrandMark(false)}
                  <button
                    type="button"
                    onClick={onCloseMobile}
                    aria-label="Close navigation menu"
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                {renderNavList(false, true)}
              </div>
              {renderFooter(false, true)}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
