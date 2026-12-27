import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, Plus, RotateCcw, Sparkles, Trash2, Upload, X } from 'lucide-react';
import { useStudyStore } from '../store/useStudyStore';
import type { AccentColor } from '../types/study';
import { ACCENT_COLORS } from '../utils/theme';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

const COLOR_OPTIONS: AccentColor[] = ['blue', 'purple', 'green', 'amber', 'coral'];

export const SettingsModal: React.FC<SettingsModalProps> = ({ open, onClose }) => {
  const {
    state,
    updateSettings,
    addSubject,
    deleteSubject,
    loadSampleData,
    resetToBlankSlate,
    exportStateJson,
    importStateJson,
    pushToast,
  } = useStudyStore();

  const [tab, setTab] = useState<'general' | 'courses' | 'data'>('general');
  const [confirmReset, setConfirmReset] = useState<'blank' | 'sample' | null>(null);
  const [courseCode, setCourseCode] = useState('');
  const [courseName, setCourseName] = useState('');
  const [courseColor, setCourseColor] = useState<AccentColor>('blue');
  const [importError, setImportError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleAddCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseCode.trim() || !courseName.trim()) return;
    addSubject({
      code: courseCode.trim().toUpperCase(),
      name: courseName.trim(),
      color: courseColor,
      credits: 3,
    });
    setCourseCode('');
    setCourseName('');
  };

  const handleExport = () => {
    const json = exportStateJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `studyflow-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    pushToast({ tone: 'success', message: 'Backup downloaded as JSON.' });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError('');
    try {
      const text = await file.text();
      const result = importStateJson(text);
      if (!result.ok) {
        setImportError(result.error || 'Could not import backup.');
      }
    } catch {
      setImportError('Failed to read the selected file.');
    }
    e.target.value = '';
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/45 backdrop-blur-xs"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Workspace Settings"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                Settings & Data
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close settings"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mb-6 flex gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
              {(
                [
                  { id: 'general', label: 'Preferences' },
                  { id: 'courses', label: 'Courses' },
                  { id: 'data', label: 'Data & Backup' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTab(item.id);
                    setConfirmReset(null);
                  }}
                  className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-colors sm:text-sm ${
                    tab === item.id
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                      : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {tab === 'general' && (
              <div className="flex flex-col gap-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Display name
                    </label>
                    <input
                      type="text"
                      value={state.settings.studentName}
                      onChange={(e) => updateSettings({ studentName: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Term label
                    </label>
                    <input
                      type="text"
                      value={state.settings.semesterLabel}
                      onChange={(e) => updateSettings({ semesterLabel: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Daily focus goal (minutes)
                    </label>
                    <input
                      type="number"
                      min={15}
                      max={600}
                      step={15}
                      value={state.settings.dailyFocusGoalMinutes}
                      onChange={(e) =>
                        updateSettings({ dailyFocusGoalMinutes: Math.max(15, Number(e.target.value) || 60) })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Daily task target
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={state.settings.dailyTaskGoal}
                      onChange={(e) =>
                        updateSettings({ dailyTaskGoal: Math.max(1, Number(e.target.value) || 3) })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    />
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Pomodoro durations (minutes)
                  </p>
                  <div className="grid grid-cols-3 gap-3">
                    {(
                      [
                        { key: 'focus', label: 'Focus' },
                        { key: 'shortBreak', label: 'Short Break' },
                        { key: 'longBreak', label: 'Long Break' },
                      ] as const
                    ).map((d) => (
                      <div key={d.key}>
                        <label className="mb-1 block text-xs text-slate-500 dark:text-slate-400">
                          {d.label}
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={90}
                          value={state.settings.pomodoroMinutes[d.key]}
                          onChange={(e) =>
                            updateSettings({
                              pomodoroMinutes: {
                                ...state.settings.pomodoroMinutes,
                                [d.key]: Math.max(1, Math.min(90, Number(e.target.value) || 1)),
                              },
                            })
                          }
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-3 border-t border-slate-200/80 pt-4 dark:border-slate-800">
                  <label className="flex cursor-pointer items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-slate-800 dark:text-slate-100">Completion chime</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Play a gentle synthesized tone when tasks or sprints finish.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={state.settings.soundEnabled}
                      onChange={(e) => updateSettings({ soundEnabled: e.target.checked })}
                      className="h-4 w-4 accent-blue-600"
                    />
                  </label>
                  <label className="flex cursor-pointer items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-slate-800 dark:text-slate-100">Auto-start next phase</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Begin breaks or focus sprints immediately after the timer hits zero.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={state.settings.autoStartNext}
                      onChange={(e) => updateSettings({ autoStartNext: e.target.checked })}
                      className="h-4 w-4 accent-blue-600"
                    />
                  </label>
                </div>
              </div>
            )}

            {tab === 'courses' && (
              <div className="flex flex-col gap-5">
                <form onSubmit={handleAddCourse} className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                  <input
                    type="text"
                    placeholder="Code (e.g. PHY 101)"
                    value={courseCode}
                    onChange={(e) => setCourseCode(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 sm:col-span-3"
                  />
                  <input
                    type="text"
                    placeholder="Course name"
                    value={courseName}
                    onChange={(e) => setCourseName(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 sm:col-span-5"
                  />
                  <div className="flex items-center justify-between gap-1.5 sm:col-span-2">
                    {COLOR_OPTIONS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setCourseColor(c)}
                        aria-label={`Select ${c} color`}
                        className={`h-6 w-6 rounded-full transition-transform ${ACCENT_COLORS[c].dot} ${
                          courseColor === c ? 'scale-110 ring-2 ring-slate-900 ring-offset-2 dark:ring-white dark:ring-offset-slate-900' : 'opacity-70 hover:opacity-100'
                        }`}
                      />
                    ))}
                  </div>
                  <button
                    type="submit"
                    className="flex items-center justify-center gap-1 rounded-xl bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700 sm:col-span-2"
                  >
                    <Plus className="h-4 w-4" />
                    Add
                  </button>
                </form>

                <ul className="divide-y divide-slate-200/80 rounded-xl border border-slate-200/80 dark:divide-slate-800 dark:border-slate-800">
                  {state.subjects.map((subj) => (
                    <li key={subj.id} className="flex items-center justify-between gap-3 px-4 py-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className={`h-3 w-3 shrink-0 rounded-full ${ACCENT_COLORS[subj.color].dot}`} />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {subj.name}
                          </p>
                          <p className="font-mono text-xs text-slate-500 dark:text-slate-400">{subj.code}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteSubject(subj.id)}
                        aria-label={`Remove ${subj.name}`}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/12 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {tab === 'data' && (
              <div className="flex flex-col gap-5">
                <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        Automatic local storage
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        Currently showing{' '}
                        <span className="font-semibold text-slate-700 dark:text-slate-200">
                          {state.settings.dataMode === 'sample' ? 'sample semester data' : 'your personal workspace'}
                        </span>
                        {' · '}
                        {state.tasks.length} tasks · {state.events.length} events · {state.sessions.length} sessions
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => setConfirmReset('blank')}
                      className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <RotateCcw className="h-4 w-4" />
                      Clear to Blank Slate
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset('sample')}
                      className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
                    >
                      <Sparkles className="h-4 w-4" />
                      Load Sample Semester
                    </button>
                  </div>

                  {confirmReset && (
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 dark:border-amber-500/30 dark:bg-amber-500/10">
                      <p className="text-xs font-medium text-amber-900 dark:text-amber-200">
                        {confirmReset === 'blank'
                          ? 'This replaces current tasks, events, and sessions with a clean blank workspace.'
                          : 'This replaces current data with the realistic sample semester dataset.'}
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setConfirmReset(null)}
                          className="rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-white/60 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (confirmReset === 'blank') resetToBlankSlate();
                            else loadSampleData();
                            setConfirmReset(null);
                            onClose();
                          }}
                          className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700"
                        >
                          Confirm
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-3 border-t border-slate-200/80 pt-4 dark:border-slate-800">
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Backup & restore (JSON)
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={handleExport}
                      className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      <Download className="h-4 w-4" />
                      Export Backup
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      <Upload className="h-4 w-4" />
                      Import Backup
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="application/json"
                      className="hidden"
                      onChange={handleImportFile}
                    />
                  </div>
                  {importError && (
                    <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{importError}</p>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
