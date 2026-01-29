
import React from 'react';
import { 
  CheckCircle2, 
  Circle, 
  Trash2, 
  Calendar, 
  Clock, 
  AlertCircle,
  Plus,
  Settings,
  BarChart3,
  LayoutGrid,
  ChevronRight,
  MoreVertical,
  Undo2,
  Moon,
  Sun,
  Laptop,
  Briefcase,
  BookOpen,
  User,
  Coffee,
  Zap,
  Flame,
  Sparkles,
  LogOut,
  Bell,
  BellOff
} from 'lucide-react';

export const ICONS = {
  Check: CheckCircle2,
  Unchecked: Circle,
  Delete: Trash2,
  Date: Calendar,
  Calendar: Calendar,
  Time: Clock,
  High: AlertCircle,
  high: AlertCircle,
  medium: Clock,
  low: Circle,
  Add: Plus,
  Settings: Settings,
  Stats: BarChart3,
  Dashboard: LayoutGrid,
  Arrow: ChevronRight,
  Menu: MoreVertical,
  Undo: Undo2,
  Dark: Moon,
  Light: Sun,
  System: Laptop,
  Work: Briefcase,
  Study: BookOpen,
  Personal: User,
  Others: Coffee,
  Other: Coffee,
  Zap: Zap,
  Streak: Flame,
  AI: Sparkles,
  // Fix: Added Sparkles to the ICONS object to allow direct access in components like Onboarding.tsx
  Sparkles: Sparkles,
  Logout: LogOut,
  Bell: Bell,
  BellOff: BellOff
};

export const PRIORITY_COLORS = {
  high: 'text-rose-500 bg-rose-50 dark:bg-rose-950/30 border-rose-100 dark:border-rose-900/50',
  medium: 'text-amber-500 bg-amber-50 dark:bg-amber-950/30 border-amber-100 dark:border-amber-900/50',
  low: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 border-emerald-100 dark:border-emerald-900/50'
};

export const COLORS = {
  priority: PRIORITY_COLORS,
  category: {
    Work: 'text-blue-500 bg-blue-50 dark:bg-blue-950/30 border-blue-100 dark:border-blue-900/50',
    Study: 'text-purple-500 bg-purple-50 dark:bg-purple-950/30 border-purple-100 dark:border-purple-900/50',
    Personal: 'text-pink-500 bg-pink-50 dark:bg-pink-950/30 border-pink-100 dark:border-pink-900/50',
    Others: 'text-slate-500 bg-slate-50 dark:bg-slate-100 border-slate-100 dark:border-slate-900/50'
  }
};
