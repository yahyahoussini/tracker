import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export interface Habit {
  id: string;
  name: string;
  color?: string;
  created_at: string;
}

export interface HabitEntry {
  habit_id: string;
  date: string;
  completed: boolean;
}

export interface DailyNote {
  date: string;
  note: string;
}

export interface WeeklyReview {
  week_start: string;
  passed: boolean;
  notes: string;
}

interface HabitStoreContextType {
  habits: Habit[];
  entries: HabitEntry[];
  dailyNotes: DailyNote[];
  loading: boolean;
  addHabit: (name: string) => Promise<void>;
  updateHabit: (id: string, name: string) => Promise<void>;
  deleteHabit: (id: string) => Promise<void>;
  toggleEntry: (habitId: string, date: string) => Promise<void>;
  getEntry: (habitId: string, date: string) => boolean;
  setDailyNote: (date: string, note: string) => Promise<void>;
  getDailyNote: (date: string) => string;
  setWeeklyReview: (weekStart: string, passed: boolean, notes: string) => Promise<void>;
  getWeeklyReview: (weekStart: string) => WeeklyReview | undefined;
  getHabitStats: (habitId: string, month: Date) => { goal: number; completed: number; percentage: number };
  getDayStats: (date: string) => { total: number; completed: number; percentage: number };
}

const HabitStoreContext = createContext<HabitStoreContextType | undefined>(undefined);

export function HabitStoreProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [entries, setEntries] = useState<HabitEntry[]>([]);
  const [dailyNotes, setDailyNotes] = useState<DailyNote[]>([]);
  const [weeklyReviews, setWeeklyReviews] = useState<WeeklyReview[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch all data when user changes
  useEffect(() => {
    if (!user) {
      setHabits([]);
      setEntries([]);
      setDailyNotes([]);
      setWeeklyReviews([]);
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      
      const [habitsRes, entriesRes, notesRes, reviewsRes] = await Promise.all([
        supabase.from('habits').select('*').order('created_at'),
        supabase.from('habit_entries').select('habit_id, date, completed'),
        supabase.from('daily_notes').select('date, note'),
        supabase.from('weekly_reviews').select('week_start, passed, notes'),
      ]);

      if (habitsRes.data) setHabits(habitsRes.data);
      if (entriesRes.data) setEntries(entriesRes.data);
      if (notesRes.data) setDailyNotes(notesRes.data);
      if (reviewsRes.data) setWeeklyReviews(reviewsRes.data);
      
      setLoading(false);
    };

    fetchData();
  }, [user]);

  const addHabit = useCallback(async (name: string) => {
    if (!user) return;
    
    const { data, error } = await supabase
      .from('habits')
      .insert({ name, user_id: user.id })
      .select()
      .single();

    if (data && !error) {
      setHabits(prev => [...prev, data]);
    }
  }, [user]);

  const updateHabit = useCallback(async (id: string, name: string) => {
    if (!user) return;
    
    const { error } = await supabase
      .from('habits')
      .update({ name })
      .eq('id', id);

    if (!error) {
      setHabits(prev => prev.map(h => h.id === id ? { ...h, name } : h));
    }
  }, [user]);

  const deleteHabit = useCallback(async (id: string) => {
    if (!user) return;
    
    const { error } = await supabase
      .from('habits')
      .delete()
      .eq('id', id);

    if (!error) {
      setHabits(prev => prev.filter(h => h.id !== id));
      setEntries(prev => prev.filter(e => e.habit_id !== id));
    }
  }, [user]);

  const toggleEntry = useCallback(async (habitId: string, date: string) => {
    if (!user) return;
    
    const existing = entries.find(e => e.habit_id === habitId && e.date === date);
    
    if (existing) {
      const newCompleted = !existing.completed;
      const { error } = await supabase
        .from('habit_entries')
        .update({ completed: newCompleted })
        .eq('habit_id', habitId)
        .eq('date', date);

      if (!error) {
        setEntries(prev => prev.map(e => 
          e.habit_id === habitId && e.date === date 
            ? { ...e, completed: newCompleted } 
            : e
        ));
      }
    } else {
      const { data, error } = await supabase
        .from('habit_entries')
        .insert({ habit_id: habitId, date, completed: true, user_id: user.id })
        .select('habit_id, date, completed')
        .single();

      if (data && !error) {
        setEntries(prev => [...prev, data]);
      }
    }
  }, [user, entries]);

  const getEntry = useCallback((habitId: string, date: string): boolean => {
    const entry = entries.find(e => e.habit_id === habitId && e.date === date);
    return entry?.completed ?? false;
  }, [entries]);

  const setDailyNote = useCallback(async (date: string, note: string) => {
    if (!user) return;
    
    const existing = dailyNotes.find(n => n.date === date);
    
    if (existing) {
      const { error } = await supabase
        .from('daily_notes')
        .update({ note })
        .eq('user_id', user.id)
        .eq('date', date);

      if (!error) {
        setDailyNotes(prev => prev.map(n => n.date === date ? { ...n, note } : n));
      }
    } else {
      const { error } = await supabase
        .from('daily_notes')
        .insert({ date, note, user_id: user.id });

      if (!error) {
        setDailyNotes(prev => [...prev, { date, note }]);
      }
    }
  }, [user, dailyNotes]);

  const getDailyNote = useCallback((date: string): string => {
    return dailyNotes.find(n => n.date === date)?.note ?? '';
  }, [dailyNotes]);

  const setWeeklyReview = useCallback(async (weekStart: string, passed: boolean, notes: string) => {
    if (!user) return;
    
    const existing = weeklyReviews.find(r => r.week_start === weekStart);
    
    if (existing) {
      const { error } = await supabase
        .from('weekly_reviews')
        .update({ passed, notes })
        .eq('user_id', user.id)
        .eq('week_start', weekStart);

      if (!error) {
        setWeeklyReviews(prev => prev.map(r => 
          r.week_start === weekStart ? { ...r, passed, notes } : r
        ));
      }
    } else {
      const { error } = await supabase
        .from('weekly_reviews')
        .insert({ week_start: weekStart, passed, notes, user_id: user.id });

      if (!error) {
        setWeeklyReviews(prev => [...prev, { week_start: weekStart, passed, notes }]);
      }
    }
  }, [user, weeklyReviews]);

  const getWeeklyReview = useCallback((weekStart: string): WeeklyReview | undefined => {
    return weeklyReviews.find(r => r.week_start === weekStart);
  }, [weeklyReviews]);

  const getHabitStats = useCallback((habitId: string, month: Date) => {
    const year = month.getFullYear();
    const monthNum = month.getMonth();
    const daysInMonth = new Date(year, monthNum + 1, 0).getDate();
    
    let completed = 0;
    for (let day = 1; day <= daysInMonth; day++) {
      const date = `${year}-${String(monthNum + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      if (getEntry(habitId, date)) completed++;
    }
    
    return { goal: daysInMonth, completed, percentage: Math.round((completed / daysInMonth) * 100) };
  }, [getEntry]);

  const getDayStats = useCallback((date: string) => {
    const total = habits.length;
    if (total === 0) return { total: 0, completed: 0, percentage: 0 };
    
    const completed = habits.filter(h => getEntry(h.id, date)).length;
    return { total, completed, percentage: Math.round((completed / total) * 100) };
  }, [habits, getEntry]);

  return (
    <HabitStoreContext.Provider value={{
      habits,
      entries,
      dailyNotes,
      loading,
      addHabit,
      updateHabit,
      deleteHabit,
      toggleEntry,
      getEntry,
      setDailyNote,
      getDailyNote,
      setWeeklyReview,
      getWeeklyReview,
      getHabitStats,
      getDayStats,
    }}>
      {children}
    </HabitStoreContext.Provider>
  );
}

export function useHabitStore() {
  const context = useContext(HabitStoreContext);
  if (context === undefined) {
    throw new Error('useHabitStore must be used within a HabitStoreProvider');
  }
  return context;
}
