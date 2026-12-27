import type { AccentColor, CalendarEventType, TaskPriority } from '../types/study';

export interface AccentPalette {
  name: string;
  hex: string;
  hexDark: string;
  text: string;
  softBg: string;
  ring: string;
  gradient: string;
  dot: string;
}

export const ACCENT_COLORS: Record<AccentColor, AccentPalette> = {
  blue: {
    name: 'Blue',
    hex: '#3B82F6',
    hexDark: '#60A5FA',
    text: 'text-blue-600 dark:text-blue-400',
    softBg: 'bg-blue-50 dark:bg-blue-500/12',
    ring: 'ring-blue-500/30',
    gradient: 'from-blue-500 to-indigo-600',
    dot: 'bg-blue-500',
  },
  purple: {
    name: 'Purple',
    hex: '#7C3AED',
    hexDark: '#A78BFA',
    text: 'text-purple-600 dark:text-purple-400',
    softBg: 'bg-purple-50 dark:bg-purple-500/12',
    ring: 'ring-purple-500/30',
    gradient: 'from-purple-500 to-violet-600',
    dot: 'bg-purple-500',
  },
  green: {
    name: 'Green',
    hex: '#10B981',
    hexDark: '#34D399',
    text: 'text-emerald-600 dark:text-emerald-400',
    softBg: 'bg-emerald-50 dark:bg-emerald-500/12',
    ring: 'ring-emerald-500/30',
    gradient: 'from-emerald-500 to-teal-600',
    dot: 'bg-emerald-500',
  },
  amber: {
    name: 'Amber',
    hex: '#F59E0B',
    hexDark: '#FBBF24',
    text: 'text-amber-600 dark:text-amber-400',
    softBg: 'bg-amber-50 dark:bg-amber-500/12',
    ring: 'ring-amber-500/30',
    gradient: 'from-amber-400 to-orange-500',
    dot: 'bg-amber-500',
  },
  coral: {
    name: 'Coral',
    hex: '#F43F5E',
    hexDark: '#FB7185',
    text: 'text-rose-600 dark:text-rose-400',
    softBg: 'bg-rose-50 dark:bg-rose-500/12',
    ring: 'ring-rose-500/30',
    gradient: 'from-rose-500 to-pink-600',
    dot: 'bg-rose-500',
  },
};

export const PRIORITY_META: Record<
  TaskPriority,
  { label: string; colorClass: string; textClass: string; hex: string; rank: number }
> = {
  high: {
    label: 'High',
    colorClass: 'bg-rose-500',
    textClass: 'text-rose-600 dark:text-rose-400',
    hex: '#F43F5E',
    rank: 0,
  },
  medium: {
    label: 'Medium',
    colorClass: 'bg-amber-500',
    textClass: 'text-amber-600 dark:text-amber-400',
    hex: '#F59E0B',
    rank: 1,
  },
  low: {
    label: 'Low',
    colorClass: 'bg-emerald-500',
    textClass: 'text-emerald-600 dark:text-emerald-400',
    hex: '#10B981',
    rank: 2,
  },
};

export const EVENT_TYPE_META: Record<
  CalendarEventType,
  { label: string; accent: AccentColor }
> = {
  exam: { label: 'Exam', accent: 'coral' },
  assignment: { label: 'Assignment', accent: 'blue' },
  quiz: { label: 'Quiz', accent: 'amber' },
  study: { label: 'Study Session', accent: 'purple' },
};

export const STUDENT_AVATAR_URL = '/src/assets/images/student_avatar_1798366480406.jpg';
