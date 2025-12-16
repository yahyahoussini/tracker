import { useMemo, useState } from 'react';
import { format, subDays, startOfWeek, addDays, differenceInDays, isSameDay, parseISO } from 'date-fns';
import { 
  Activity, 
  Flame, 
  TrendingUp, 
  Calendar as CalendarIcon, 
  Trophy,
  CheckCircle2,
  Target,
  Zap
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useHabitStore } from '@/hooks/useHabitStore';
import { cn } from '@/lib/utils';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';

// Activity Timeline Component
function ActivityTimeline() {
  const { habits, entries, dailyNotes } = useHabitStore();
  
  const activities = useMemo(() => {
    const items: Array<{
      id: string;
      type: 'completion' | 'streak' | 'note' | 'milestone';
      date: Date;
      title: string;
      description: string;
      icon: 'check' | 'flame' | 'note' | 'trophy';
    }> = [];

    // Add completion activities
    entries.forEach((entry, index) => {
      if (entry.completed) {
        const habit = habits.find(h => h.id === entry.habit_id);
        if (habit) {
          items.push({
            id: `entry-${entry.habit_id}-${entry.date}-${index}`,
            type: 'completion',
            date: parseISO(entry.date),
            title: `Completed "${habit.name}"`,
            description: format(parseISO(entry.date), 'EEEE, MMM d'),
            icon: 'check'
          });
        }
      }
    });

    // Add notes as activities
    dailyNotes.forEach((note, index) => {
      if (note.note) {
        items.push({
          id: `note-${note.date}-${index}`,
          type: 'note',
          date: parseISO(note.date),
          title: 'Added daily reflection',
          description: note.note.slice(0, 50) + (note.note.length > 50 ? '...' : ''),
          icon: 'note'
        });
      }
    });

    // Sort by date descending
    return items.sort((a, b) => b.date.getTime() - a.date.getTime()).slice(0, 50);
  }, [habits, entries, dailyNotes]);

  const getIcon = (icon: string) => {
    switch (icon) {
      case 'check': return <CheckCircle2 className="h-4 w-4 text-success" />;
      case 'flame': return <Flame className="h-4 w-4 text-warning" />;
      case 'note': return <CalendarIcon className="h-4 w-4 text-primary" />;
      case 'trophy': return <Trophy className="h-4 w-4 text-warning" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  return (
    <ScrollArea className="h-[400px]">
      <div className="space-y-4 pr-4">
        {activities.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">
            No activities yet. Start completing habits!
          </p>
        ) : (
          activities.map((activity, index) => (
            <div key={activity.id} className="flex gap-3">
              <div className="flex flex-col items-center">
                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                  {getIcon(activity.icon)}
                </div>
                {index < activities.length - 1 && (
                  <div className="w-0.5 h-full bg-border mt-2" />
                )}
              </div>
              <div className="flex-1 pb-4">
                <p className="font-medium text-sm">{activity.title}</p>
                <p className="text-xs text-muted-foreground">{activity.description}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </ScrollArea>
  );
}

// Progress Chart Component
function ProgressChart() {
  const { habits, getEntry } = useHabitStore();
  
  const chartData = useMemo(() => {
    const days = 14; // Last 2 weeks
    const data = [];
    
    for (let i = days - 1; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const dateStr = format(date, 'yyyy-MM-dd');
      
      let completed = 0;
      habits.forEach(habit => {
        if (getEntry(habit.id, dateStr)) completed++;
      });
      
      const percentage = habits.length > 0 ? Math.round((completed / habits.length) * 100) : 0;
      
      data.push({
        date: format(date, 'MMM d'),
        percentage,
        completed,
        total: habits.length
      });
    }
    
    return data;
  }, [habits, getEntry]);

  return (
    <div className="space-y-4">
      <div className="h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 10 }} 
              className="text-muted-foreground"
            />
            <YAxis 
              tick={{ fontSize: 10 }} 
              domain={[0, 100]}
              className="text-muted-foreground"
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'hsl(var(--card))', 
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px'
              }}
              formatter={(value: number) => [`${value}%`, 'Completion']}
            />
            <Line 
              type="monotone" 
              dataKey="percentage" 
              stroke="hsl(var(--success))" 
              strokeWidth={2}
              dot={{ fill: 'hsl(var(--success))' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      
      <div className="h-[150px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 10 }}
              className="text-muted-foreground"
            />
            <YAxis 
              tick={{ fontSize: 10 }}
              className="text-muted-foreground"
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'hsl(var(--card))', 
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px'
              }}
              formatter={(value: number, name: string) => [value, name === 'completed' ? 'Completed' : 'Total']}
            />
            <Bar dataKey="completed" fill="hsl(var(--success))" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// Streak History Component
function StreakHistory() {
  const { habits, entries } = useHabitStore();
  
  const streakData = useMemo(() => {
    return habits.map(habit => {
      // Calculate current streak
      let currentStreak = 0;
      let longestStreak = 0;
      let tempStreak = 0;
      let longestStreakStart: Date | null = null;
      let longestStreakEnd: Date | null = null;
      let tempStreakStart: Date | null = null;
      
      // Get all entries for this habit sorted by date
      const habitEntries = entries
        .filter(e => e.habit_id === habit.id && e.completed)
        .map(e => parseISO(e.date))
        .sort((a, b) => a.getTime() - b.getTime());
      
      // Calculate streaks
      for (let i = 0; i < habitEntries.length; i++) {
        const current = habitEntries[i];
        const prev = habitEntries[i - 1];
        
        if (!prev || differenceInDays(current, prev) === 1) {
          tempStreak++;
          if (!tempStreakStart) tempStreakStart = current;
        } else {
          if (tempStreak > longestStreak) {
            longestStreak = tempStreak;
            longestStreakStart = tempStreakStart;
            longestStreakEnd = prev;
          }
          tempStreak = 1;
          tempStreakStart = current;
        }
      }
      
      // Check final streak
      if (tempStreak > longestStreak) {
        longestStreak = tempStreak;
        longestStreakStart = tempStreakStart;
        longestStreakEnd = habitEntries[habitEntries.length - 1];
      }
      
      // Calculate current streak (from today backwards)
      const today = new Date();
      for (let i = 0; i <= 365; i++) {
        const checkDate = format(subDays(today, i), 'yyyy-MM-dd');
        const hasEntry = entries.find(e => e.habit_id === habit.id && e.date === checkDate && e.completed);
        if (hasEntry) {
          currentStreak++;
        } else if (i > 0) {
          break;
        }
      }
      
      return {
        habit,
        currentStreak,
        longestStreak,
        longestStreakStart,
        longestStreakEnd,
        totalCompletions: habitEntries.length
      };
    }).sort((a, b) => b.currentStreak - a.currentStreak);
  }, [habits, entries]);

  return (
    <ScrollArea className="h-[400px]">
      <div className="space-y-3 pr-4">
        {streakData.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">
            No habits yet. Add some habits to track streaks!
          </p>
        ) : (
          streakData.map(({ habit, currentStreak, longestStreak, longestStreakStart, longestStreakEnd, totalCompletions }) => (
            <Card key={habit.id}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: habit.color || 'hsl(var(--primary))' }}
                    />
                    <span className="font-medium">{habit.name}</span>
                  </div>
                  <div className="flex items-center gap-1 text-warning">
                    <Flame className="h-4 w-4" />
                    <span className="font-bold">{currentStreak}</span>
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-2 text-center text-sm">
                  <div className="bg-muted/50 rounded-lg p-2">
                    <div className="text-lg font-bold text-success">{currentStreak}</div>
                    <div className="text-xs text-muted-foreground">Current</div>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-2">
                    <div className="text-lg font-bold text-primary">{longestStreak}</div>
                    <div className="text-xs text-muted-foreground">Best</div>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-2">
                    <div className="text-lg font-bold">{totalCompletions}</div>
                    <div className="text-xs text-muted-foreground">Total</div>
                  </div>
                </div>
                
                {longestStreakStart && longestStreakEnd && longestStreak > 1 && (
                  <p className="text-xs text-muted-foreground mt-2 text-center">
                    Best streak: {format(longestStreakStart, 'MMM d')} - {format(longestStreakEnd, 'MMM d')}
                  </p>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </ScrollArea>
  );
}

// Calendar Heatmap Component
function CalendarHeatmap() {
  const { habits, getEntry } = useHabitStore();
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  
  const heatmapData = useMemo(() => {
    const weeks = 12; // Last 12 weeks
    const today = new Date();
    const startDate = startOfWeek(subDays(today, weeks * 7), { weekStartsOn: 1 });
    
    const data: Array<{ date: Date; level: number; completed: number; total: number }> = [];
    
    for (let i = 0; i < weeks * 7; i++) {
      const date = addDays(startDate, i);
      const dateStr = format(date, 'yyyy-MM-dd');
      
      let completed = 0;
      habits.forEach(habit => {
        if (getEntry(habit.id, dateStr)) completed++;
      });
      
      const percentage = habits.length > 0 ? (completed / habits.length) * 100 : 0;
      let level = 0;
      if (percentage > 0) level = 1;
      if (percentage >= 25) level = 2;
      if (percentage >= 50) level = 3;
      if (percentage >= 75) level = 4;
      if (percentage === 100) level = 5;
      
      data.push({ date, level, completed, total: habits.length });
    }
    
    return data;
  }, [habits, getEntry]);

  const getLevelColor = (level: number) => {
    switch (level) {
      case 0: return 'bg-muted/30';
      case 1: return 'bg-success/20';
      case 2: return 'bg-success/40';
      case 3: return 'bg-success/60';
      case 4: return 'bg-success/80';
      case 5: return 'bg-success';
      default: return 'bg-muted/30';
    }
  };

  // Group by weeks
  const weeks = useMemo(() => {
    const result: typeof heatmapData[] = [];
    for (let i = 0; i < heatmapData.length; i += 7) {
      result.push(heatmapData.slice(i, i + 7));
    }
    return result;
  }, [heatmapData]);

  const dayLabels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  return (
    <div className="space-y-4">
      <div className="flex gap-1">
        <div className="flex flex-col gap-1 mr-2 text-xs text-muted-foreground">
          {dayLabels.map((label, i) => (
            <div key={i} className="h-3 flex items-center">{label}</div>
          ))}
        </div>
        <div className="flex gap-1 overflow-x-auto pb-2">
          {weeks.map((week, weekIndex) => (
            <div key={weekIndex} className="flex flex-col gap-1">
              {week.map((day, dayIndex) => (
                <button
                  key={dayIndex}
                  onClick={() => setSelectedDate(day.date)}
                  className={cn(
                    "w-3 h-3 rounded-sm transition-all hover:ring-2 hover:ring-primary",
                    getLevelColor(day.level),
                    selectedDate && isSameDay(selectedDate, day.date) && "ring-2 ring-primary"
                  )}
                  title={`${format(day.date, 'MMM d')}: ${day.completed}/${day.total}`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      
      {/* Legend */}
      <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
        <span>Less</span>
        {[0, 1, 2, 3, 4, 5].map(level => (
          <div key={level} className={cn("w-3 h-3 rounded-sm", getLevelColor(level))} />
        ))}
        <span>More</span>
      </div>
      
      {/* Selected date info */}
      {selectedDate && (
        <Card className="mt-4">
          <CardContent className="p-3">
            <div className="flex items-center justify-between">
              <span className="font-medium">{format(selectedDate, 'EEEE, MMM d, yyyy')}</span>
              {(() => {
                const dayData = heatmapData.find(d => isSameDay(d.date, selectedDate));
                return dayData ? (
                  <span className="text-sm text-muted-foreground">
                    {dayData.completed}/{dayData.total} completed
                  </span>
                ) : null;
              })()}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export function InsightTimeline() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-primary" />
          Insight Timeline
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="heatmap" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="heatmap" className="text-xs sm:text-sm">
              <CalendarIcon className="h-4 w-4 mr-1 hidden sm:inline" />
              Heatmap
            </TabsTrigger>
            <TabsTrigger value="chart" className="text-xs sm:text-sm">
              <TrendingUp className="h-4 w-4 mr-1 hidden sm:inline" />
              Progress
            </TabsTrigger>
            <TabsTrigger value="streaks" className="text-xs sm:text-sm">
              <Flame className="h-4 w-4 mr-1 hidden sm:inline" />
              Streaks
            </TabsTrigger>
            <TabsTrigger value="activity" className="text-xs sm:text-sm">
              <Zap className="h-4 w-4 mr-1 hidden sm:inline" />
              Activity
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="heatmap" className="mt-4">
            <CalendarHeatmap />
          </TabsContent>
          
          <TabsContent value="chart" className="mt-4">
            <ProgressChart />
          </TabsContent>
          
          <TabsContent value="streaks" className="mt-4">
            <StreakHistory />
          </TabsContent>
          
          <TabsContent value="activity" className="mt-4">
            <ActivityTimeline />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
