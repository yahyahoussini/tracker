export interface Habit {
  id: string;
  name: string;
  createdAt: string;
  color?: string;
}

export interface DailyEntry {
  habitId: string;
  date: string; // YYYY-MM-DD format
  completed: boolean;
}

export interface DailyNote {
  date: string; // YYYY-MM-DD format
  note: string;
}

export interface WeeklyReview {
  weekStart: string; // YYYY-MM-DD format (Monday of the week)
  passed: boolean;
  notes: string;
}

export interface HabitState {
  habits: Habit[];
  entries: DailyEntry[];
  dailyNotes: DailyNote[];
  weeklyReviews: WeeklyReview[];
}
