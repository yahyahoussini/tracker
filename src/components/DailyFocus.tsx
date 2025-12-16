import { format } from 'date-fns';
import { Check, Target, TrendingUp, Loader2, Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useHabitStore } from '@/hooks/useHabitStore';
import { cn } from '@/lib/utils';

export function DailyFocus() {
  const { habits, loading, getEntry, toggleEntry, getDayStats } = useHabitStore();
  const today = format(new Date(), 'yyyy-MM-dd');
  const stats = getDayStats(today);

  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (stats.percentage / 100) * circumference;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold mb-2">Today's Focus</h2>
        <p className="text-muted-foreground">{format(new Date(), 'EEEE, MMMM d, yyyy')}</p>
      </div>

      {/* Progress Ring */}
      <Card className="bg-gradient-to-br from-card to-muted/30">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row items-center justify-around gap-8">
            {/* Main Ring */}
            <div className="relative">
              <svg className="w-40 h-40 transform -rotate-90">
                <circle
                  cx="80"
                  cy="80"
                  r="45"
                  stroke="currentColor"
                  strokeWidth="10"
                  fill="none"
                  className="text-muted"
                />
                <circle
                  cx="80"
                  cy="80"
                  r="45"
                  stroke="currentColor"
                  strokeWidth="10"
                  fill="none"
                  strokeLinecap="round"
                  className="text-success transition-all duration-700"
                  style={{
                    strokeDasharray: circumference,
                    strokeDashoffset,
                  }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-bold">{stats.percentage}%</span>
                <span className="text-sm text-muted-foreground">Complete</span>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-success/10 rounded-lg text-center">
                <Target className="h-6 w-6 mx-auto mb-2 text-success" />
                <div className="text-2xl font-bold">{stats.total}</div>
                <div className="text-xs text-muted-foreground">Total Habits</div>
              </div>
              <div className="p-4 bg-success/10 rounded-lg text-center">
                <Check className="h-6 w-6 mx-auto mb-2 text-success" />
                <div className="text-2xl font-bold">{stats.completed}</div>
                <div className="text-xs text-muted-foreground">Completed</div>
              </div>
              <div className="col-span-2 p-4 bg-muted/50 rounded-lg text-center">
                <TrendingUp className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
                <div className="text-2xl font-bold">{stats.total - stats.completed}</div>
                <div className="text-xs text-muted-foreground">Remaining</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Habit List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-primary" />
            Today's Habits
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {habits.map(habit => {
            const completed = getEntry(habit.id, today);
            return (
              <button
                key={habit.id}
                onClick={() => toggleEntry(habit.id, today)}
                className={cn(
                  'w-full p-4 rounded-lg flex items-center gap-4 transition-all duration-200',
                  completed
                    ? 'bg-success/10 hover:bg-success/20'
                    : 'bg-muted/50 hover:bg-muted'
                )}
              >
                <div
                  className={cn(
                    'w-6 h-6 rounded border-2 flex items-center justify-center transition-all',
                    completed
                      ? 'bg-success border-success'
                      : 'border-muted-foreground/30'
                  )}
                >
                  {completed && <Check className="h-4 w-4 text-primary-foreground" />}
                </div>
                <span className={cn(
                  'font-medium flex-1 text-left',
                  completed && 'line-through text-muted-foreground'
                )}>
                  {habit.name}
                </span>
                {completed && (
                  <span className="text-xs text-success font-medium">Done!</span>
                )}
              </button>
            );
          })}
          
          {habits.length === 0 && (
            <div className="text-center py-8">
              <p className="text-muted-foreground mb-4">No habits yet. Add some habits to get started!</p>
              <Button variant="outline" className="gap-2">
                <Plus className="h-4 w-4" />
                Switch to Grid View to Add Habits
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
