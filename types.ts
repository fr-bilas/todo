
export enum Priority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high'
}

export enum Category {
  WORK = 'Work',
  STUDY = 'Study',
  PERSONAL = 'Personal',
  OTHERS = 'Others'
}

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  category: Category;
  dueDate: string; // ISO string date
  dueTime: string; // HH:mm format
  reminderAt?: number; // Timestamp
  reminderOffset?: number; // Minutes before due time
  completed: boolean;
  createdAt: number;
}

export type Theme = 'light' | 'dark' | 'system';

export interface UserPreferences {
  userName: string;
  theme: Theme;
  notificationsEnabled: boolean;
  summaryTimes: string[]; // Array of "HH:mm" strings
  dailyReminderTime: string; // Deprecated
  focusMode: boolean;
  onboardingCompleted: boolean;
  sounds: boolean;
  haptics: boolean;
  compactMode: boolean;
  autoClean: boolean;
  aiInsightsEnabled: boolean;
}

export interface UserStats {
  streak: number;
  productivityScore: number;
}
