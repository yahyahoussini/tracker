import { useMemo, useState } from 'react';
import { format, startOfWeek, addDays, isToday, isFuture } from 'date-fns';
import { Check, TrendingUp, Target, Award, StickyNote, X } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useHabitStore } from '@/hooks/useHabitStore';
import { cn } from '@/lib/utils';
import { InsightTimeline } from './InsightTimeline';

interface DayCardProps {
  date: Date;
  percentage: number;
  habits: { id: string; name: string; completed: boolean }[];
  note: string;
  onToggle: (habitId: string, date: string) => void;
  onNoteClick: () => void;
}

function ProgressRing({ percentage, size = 120 }: { percentage: number; size?: number }) {
  const strokeWidth = size * 0.1;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg className="transform -rotate-90" width={size} height={size}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="none"
          className="text-muted/50"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          className="text-success transition-all duration-700"
          style={{
            strokeDasharray: circumference,
            strokeDashoffset,
          }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-2xl font-bold">{percentage}%</span>
      </div>
    </div>
  );
}

function DayCard({ date, percentage, habits, note, onToggle, onNoteClick }: DayCardProps) {
  const dateStr = format(date, 'yyyy-MM-dd');
  const dayName = format(date, 'EEEE');
  const dateDisplay = format(date, 'dd.MM.yyyy');
  const today = isToday(date);
  const future = isFuture(date);

  return (
    <div className={cn(
      "min-w-[200px] flex flex-col rounded-lg overflow-hidden border",
      today && "ring-2 ring-primary"
    )}>
      {/* Header */}
      <div className={cn(
        "px-4 py-3 text-center",
        today ? "bg-primary text-primary-foreground" : "bg-success text-primary-foreground"
      )}>
        <div className="font-bold text-lg">{dayName}</div>
        <div className="text-sm opacity-90">{dateDisplay}</div>
      </div>

      {/* Progress Ring */}
      <div className="bg-card flex justify-center py-6">
        <ProgressRing percentage={percentage} />
      </div>

      {/* Note Button */}
      <button
        onClick={onNoteClick}
        className={cn(
          "mx-3 mb-2 p-2 rounded-lg flex items-center gap-2 text-sm transition-colors",
          note ? "bg-warning/10 text-warning hover:bg-warning/20" : "bg-muted/50 text-muted-foreground hover:bg-muted"
        )}
      >
        <StickyNote className="h-4 w-4" />
        <span className="truncate flex-1 text-left">
          {note ? note.slice(0, 30) + (note.length > 30 ? '...' : '') : 'Add note...'}
        </span>
      </button>

      {/* Tasks */}
      <div className="bg-muted/30 flex-1 p-3">
        <div className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">
          Tasks
        </div>
        <div className="space-y-1.5 max-h-[150px] overflow-y-auto">
          {habits.map(habit => (
            <button
              key={habit.id}
              onClick={() => !future && onToggle(habit.id, dateStr)}
              disabled={future}
              className={cn(
                "w-full flex items-center gap-2 text-left text-sm p-1.5 rounded transition-colors",
                !future && "hover:bg-muted",
                future && "opacity-50 cursor-not-allowed"
              )}
            >
              <div className={cn(
                "w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 transition-all",
                habit.completed 
                  ? "bg-success border-success" 
                  : "border-muted-foreground/30"
              )}>
                {habit.completed && <Check className="h-3 w-3 text-primary-foreground" />}
              </div>
              <span className={cn(
                "truncate",
                habit.completed && "line-through text-muted-foreground"
              )}>
                {habit.name}
              </span>
            </button>
          ))}
          {habits.length === 0 && (
            <p className="text-xs text-muted-foreground text-center py-2">No habits</p>
          )}
        </div>
      </div>
    </div>
  );
}

interface NoteModalProps {
  date: Date | null;
  note: string;
  onSave: (note: string) => void;
  onClose: () => void;
}

function NoteModal({ date, note, onSave, onClose }: NoteModalProps) {
  const [text, setText] = useState(note);

  const handleSave = () => {
    onSave(text);
    onClose();
  };

  if (!date) return null;

  return (
    <Dialog open={!!date} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <StickyNote className="h-5 w-5 text-warning" />
            Note for {format(date, 'EEEE, MMM d')}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 mt-2">
          <Textarea
            placeholder="Write your thoughts, reflections, or goals for this day..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={5}
            className="resize-none"
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>Cancel</Button>
            <Button onClick={handleSave}>Save Note</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function WeeklyInsights() {
  const { habits, getEntry, toggleEntry, getDayStats, getDailyNote, setDailyNote } = useHabitStore();
  const [selectedNoteDate, setSelectedNoteDate] = useState<Date | null>(null);

  const weekDays = useMemo(() => {
    const start = startOfWeek(new Date(), { weekStartsOn: 1 });
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }, []);

  const weekStats = useMemo(() => {
    return weekDays.map(day => {
      const dateStr = format(day, 'yyyy-MM-dd');
      const stats = getDayStats(dateStr);
      const dayHabits = habits.map(h => ({
        id: h.id,
        name: h.name,
        completed: getEntry(h.id, dateStr)
      }));
      const note = getDailyNote(dateStr);
      return { date: day, ...stats, habits: dayHabits, note };
    });
  }, [weekDays, habits, getEntry, getDayStats, getDailyNote]);

  const weekAverage = useMemo(() => {
    const validDays = weekStats.filter(s => !isFuture(s.date));
    if (validDays.length === 0) return 0;
    return Math.round(validDays.reduce((sum, s) => sum + s.percentage, 0) / validDays.length);
  }, [weekStats]);

  const bestDay = useMemo(() => {
    const pastDays = weekStats.filter(s => !isFuture(s.date));
    if (pastDays.length === 0) return null;
    return pastDays.reduce((best, current) => 
      current.percentage > best.percentage ? current : best
    );
  }, [weekStats]);

  const totalCompleted = useMemo(() => {
    return weekStats
      .filter(s => !isFuture(s.date))
      .reduce((sum, s) => sum + s.completed, 0);
  }, [weekStats]);

  const totalPossible = useMemo(() => {
    return weekStats
      .filter(s => !isFuture(s.date))
      .reduce((sum, s) => sum + s.total, 0);
  }, [weekStats]);

  const handleSaveNote = (note: string) => {
    if (selectedNoteDate) {
      setDailyNote(format(selectedNoteDate, 'yyyy-MM-dd'), note);
    }
  };

  const selectedNote = selectedNoteDate 
    ? getDailyNote(format(selectedNoteDate, 'yyyy-MM-dd'))
    : '';

  return (
    <div className="space-y-6 p-4">
      {/* Week Summary Header */}
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-2">Weekly Performance</h2>
        <p className="text-muted-foreground">
          Week of {format(weekDays[0], 'MMM d')} - {format(weekDays[6], 'MMM d, yyyy')}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-success/10 to-success/5">
          <CardContent className="pt-4 text-center">
            <TrendingUp className="h-8 w-8 mx-auto mb-2 text-success" />
            <div className="text-3xl font-bold text-success">{weekAverage}%</div>
            <div className="text-sm text-muted-foreground">Week Average</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-4 text-center">
            <Target className="h-8 w-8 mx-auto mb-2 text-primary" />
            <div className="text-3xl font-bold">{totalCompleted}/{totalPossible}</div>
            <div className="text-sm text-muted-foreground">Tasks Done</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4 text-center">
            <Award className="h-8 w-8 mx-auto mb-2 text-warning" />
            <div className="text-3xl font-bold">
              {bestDay ? format(bestDay.date, 'EEE') : '-'}
            </div>
            <div className="text-sm text-muted-foreground">
              Best Day {bestDay ? `(${bestDay.percentage}%)` : ''}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4 text-center">
            <div className="h-8 w-8 mx-auto mb-2 rounded-full bg-success flex items-center justify-center">
              <Check className="h-5 w-5 text-primary-foreground" />
            </div>
            <div className="text-3xl font-bold">{habits.length}</div>
            <div className="text-sm text-muted-foreground">Active Habits</div>
          </CardContent>
        </Card>
      </div>

      {/* Daily Cards */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Daily Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="w-full">
            <div className="flex gap-4 pb-4">
              {weekStats.map(({ date, percentage, habits: dayHabits, note }) => (
                <DayCard
                  key={format(date, 'yyyy-MM-dd')}
                  date={date}
                  percentage={percentage}
                  habits={dayHabits}
                  note={note}
                  onToggle={toggleEntry}
                  onNoteClick={() => setSelectedNoteDate(date)}
                />
              ))}
            </div>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Insight Timeline */}
      <InsightTimeline />

      {/* Note Modal */}
      <NoteModal
        date={selectedNoteDate}
        note={selectedNote}
        onSave={handleSaveNote}
        onClose={() => setSelectedNoteDate(null)}
      />
    </div>
  );
}
