import React, { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { AnalyticsView } from './AnalyticsView';
import { CalendarView } from './CalendarView';
import { EventModal } from './EventModal';
import { FocusTimerView } from './FocusTimerView';
import { OverviewView } from './OverviewView';
import { SettingsModal } from './SettingsModal';
import { Sidebar } from './Sidebar';
import { TaskManager } from './TaskManager';
import { TaskModal } from './TaskModal';
import { ToastContainer } from './ToastContainer';
import { TopBar } from './TopBar';
import { StudyProvider, useStudyStore } from '../store/useStudyStore';
import type { CalendarEvent, NavSection, Task, TaskStatus } from '../types/study';
import { todayKey } from '../utils/dates';

const StudyFlowShell: React.FC = () => {
  const { linkPomodoroTask, setPomodoroMode, startPausePomodoro, state } = useStudyStore();

  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultTaskStatus, setDefaultTaskStatus] = useState<TaskStatus>('todo');

  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [defaultEventDate, setDefaultEventDate] = useState<string>(todayKey());

  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    document.title = 'StudyFlow — Student Productivity Dashboard';
  }, []);

  const openNewTask = (status: TaskStatus = 'todo') => {
    setEditingTask(null);
    setDefaultTaskStatus(status);
    setTaskModalOpen(true);
  };

  const openEditTask = (task: Task) => {
    setEditingTask(task);
    setTaskModalOpen(true);
  };

  const openNewEvent = (dateKey: string = todayKey()) => {
    setEditingEvent(null);
    setDefaultEventDate(dateKey);
    setEventModalOpen(true);
  };

  const openEditEvent = (event: CalendarEvent) => {
    setEditingEvent(event);
    setEventModalOpen(true);
  };

  const handleStartFocusTask = (taskId: string) => {
    linkPomodoroTask(taskId);
    setPomodoroMode('focus');
    if (!state.pomodoro.isRunning) {
      startPausePomodoro();
    }
    setActiveSection('focus');
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 text-slate-900 dark:bg-[#0B1120] dark:text-slate-100">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <TopBar
          activeSection={activeSection}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNewTask={() => openNewTask('todo')}
          onJumpFocus={() => setActiveSection('focus')}
        />

        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-[1360px] pb-10">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeSection}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              >
                {activeSection === 'overview' && (
                  <OverviewView
                    onNavigate={setActiveSection}
                    onEditTask={openEditTask}
                    onNewTaskWithStatus={openNewTask}
                    onStartFocusTask={handleStartFocusTask}
                    onEditEvent={openEditEvent}
                    onOpenSettings={() => setSettingsOpen(true)}
                  />
                )}

                {activeSection === 'tasks' && (
                  <div className="flex flex-col gap-5">
                    <div>
                      <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                        Task Manager
                      </h2>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Switch between Kanban columns and sortable priority list—drag tasks anywhere to organize your week.
                      </p>
                    </div>
                    <TaskManager
                      onEditTask={openEditTask}
                      onNewTaskWithStatus={openNewTask}
                      onStartFocusTask={handleStartFocusTask}
                    />
                  </div>
                )}

                {activeSection === 'focus' && (
                  <div className="flex flex-col gap-5">
                    <div>
                      <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                        Focus Studio
                      </h2>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Stay in deep flow with Pomodoro sprints linked directly to your tasks and daily streak.
                      </p>
                    </div>
                    <FocusTimerView />
                  </div>
                )}

                {activeSection === 'calendar' && (
                  <div className="flex flex-col gap-5">
                    <div>
                      <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                        Study Calendar
                      </h2>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Plan exams, quizzes, and study sessions alongside automatically synced task deadlines.
                      </p>
                    </div>
                    <CalendarView
                      onNewEvent={openNewEvent}
                      onEditEvent={openEditEvent}
                      onEditTask={openEditTask}
                    />
                  </div>
                )}

                {activeSection === 'analytics' && (
                  <div className="flex flex-col gap-5">
                    <div>
                      <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                        Progress Analytics
                      </h2>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Track your weekly momentum, course time balance, and study consistency over time.
                      </p>
                    </div>
                    <AnalyticsView />
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>

      <TaskModal
        open={taskModalOpen}
        editingTask={editingTask}
        defaultStatus={defaultTaskStatus}
        onClose={() => setTaskModalOpen(false)}
      />

      <EventModal
        open={eventModalOpen}
        editingEvent={editingEvent}
        defaultDate={defaultEventDate}
        onClose={() => setEventModalOpen(false)}
      />

      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />

      <ToastContainer />
    </div>
  );
};

export default function StudyFlowApp() {
  return (
    <MotionConfig reducedMotion="user">
      <StudyProvider>
        <StudyFlowShell />
      </StudyProvider>
    </MotionConfig>
  );
}
