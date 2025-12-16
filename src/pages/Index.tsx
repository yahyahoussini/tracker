// Habit Tracker - Index Page
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { Header } from '@/components/Header';
import { HabitGrid } from '@/components/HabitGrid';
import { DailyFocus } from '@/components/DailyFocus';
import { WeeklyInsights } from '@/components/WeeklyInsights';
import { NotificationSettings } from '@/components/NotificationSettings';
import { useAuth } from '@/hooks/useAuth';

const Index = () => {
  const [activeView, setActiveView] = useState<'grid' | 'daily' | 'insights' | 'settings'>('grid');
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header activeView={activeView} onViewChange={setActiveView} />
      
      <main className="flex-1 container mx-auto">
        {activeView === 'grid' && <HabitGrid />}
        {activeView === 'daily' && <DailyFocus />}
        {activeView === 'insights' && <WeeklyInsights />}
        {activeView === 'settings' && (
          <div className="p-4 max-w-md mx-auto">
            <NotificationSettings />
          </div>
        )}
      </main>

      <footer className="border-t py-4 text-center text-sm text-muted-foreground">
        Build better habits, one day at a time.
      </footer>
    </div>
  );
};

export default Index;
