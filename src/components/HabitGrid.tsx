import { useState, useMemo } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, startOfWeek, getWeek, addMonths, subMonths } from 'date-fns';
import { ChevronLeft, ChevronRight, Plus, Pencil, Trash2, Check, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { useHabitStore } from '@/hooks/useHabitStore';
import { DailyNoteModal } from './DailyNoteModal';
import { WeeklyReviewModal } from './WeeklyReviewModal';
import { HabitCell } from './HabitCell';
import { ProgressBar } from './ProgressBar';

export function HabitGrid() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [newHabitName, setNewHabitName] = useState('');
  const [editingHabit, setEditingHabit] = useState<{ id: string; name: string } | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedWeekStart, setSelectedWeekStart] = useState<string | null>(null);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  
  const {
    habits,
    loading,
    addHabit,
    updateHabit,
    deleteHabit,
    toggleEntry,
    getEntry,
    getHabitStats,
    getDayStats,
  } = useHabitStore();

  const daysInMonth = useMemo(() => {
    const start = startOfMonth(currentMonth);
    const end = endOfMonth(currentMonth);
    return eachDayOfInterval({ start, end });
  }, [currentMonth]);

  const weeks = useMemo(() => {
    const weekMap = new Map<number, Date[]>();
    daysInMonth.forEach(day => {
      const weekNum = getWeek(day, { weekStartsOn: 1 });
      if (!weekMap.has(weekNum)) weekMap.set(weekNum, []);
      weekMap.get(weekNum)!.push(day);
    });
    return Array.from(weekMap.entries()).sort((a, b) => a[0] - b[0]);
  }, [daysInMonth]);

  const handleAddHabit = async () => {
    if (newHabitName.trim()) {
      await addHabit(newHabitName.trim());
      setNewHabitName('');
      setAddDialogOpen(false);
    }
  };

  const handleUpdateHabit = async () => {
    if (editingHabit && editingHabit.name.trim()) {
      await updateHabit(editingHabit.id, editingHabit.name.trim());
      setEditingHabit(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 px-4">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <h2 className="text-2xl font-semibold min-w-[200px] text-center">
            {format(currentMonth, 'MMMM yyyy')}
          </h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
          >
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>
        
        <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Add Habit
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Habit</DialogTitle>
            </DialogHeader>
            <div className="flex gap-2 mt-4">
              <Input
                placeholder="Enter habit name..."
                value={newHabitName}
                onChange={(e) => setNewHabitName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddHabit()}
              />
              <Button onClick={handleAddHabit}>Add</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Empty State */}
      {habits.length === 0 && (
        <div className="flex flex-col items-center justify-center h-64 text-center">
          <p className="text-muted-foreground mb-4">No habits yet. Add your first habit to get started!</p>
          <Button onClick={() => setAddDialogOpen(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Your First Habit
          </Button>
        </div>
      )}

      {/* Grid */}
      {habits.length > 0 && (
        <ScrollArea className="flex-1 border rounded-lg bg-card">
          <div className="min-w-max">
            {/* Header Row */}
            <div className="flex border-b sticky top-0 bg-card z-10">
              <div className="w-60 shrink-0 p-3 font-medium border-r bg-muted/50">
                Habits
              </div>
              {weeks.map(([weekNum, days], weekIndex) => (
                <div key={weekNum} className="flex">
                  {days.map(day => {
                    const dateStr = format(day, 'yyyy-MM-dd');
                    const isToday = format(new Date(), 'yyyy-MM-dd') === dateStr;
                    return (
                      <button
                        key={dateStr}
                        onClick={() => setSelectedDate(dateStr)}
                        className={`w-10 h-12 flex flex-col items-center justify-center text-xs border-r hover:bg-muted/50 transition-colors ${
                          isToday ? 'bg-primary/10 font-semibold' : ''
                        }`}
                      >
                        <span className="text-muted-foreground">{format(day, 'EEE')}</span>
                        <span className={isToday ? 'text-primary' : ''}>{format(day, 'd')}</span>
                      </button>
                    );
                  })}
                  {/* Weekly Review Column */}
                  <button
                    onClick={() => setSelectedWeekStart(format(startOfWeek(days[0], { weekStartsOn: 1 }), 'yyyy-MM-dd'))}
                    className="w-16 h-12 flex flex-col items-center justify-center text-xs border-r bg-muted/30 hover:bg-muted/50 transition-colors font-medium"
                  >
                    <span className="text-muted-foreground">Week</span>
                    <span>{weekIndex + 1}</span>
                  </button>
                </div>
              ))}
              {/* Stats Column */}
              <div className="w-32 shrink-0 p-3 font-medium bg-muted/50 text-center">
                Progress
              </div>
            </div>

            {/* Habit Rows */}
            {habits.map(habit => {
              const stats = getHabitStats(habit.id, currentMonth);
              return (
                <div key={habit.id} className="flex border-b hover:bg-muted/20 transition-colors group">
                  <div className="w-60 shrink-0 p-3 border-r flex items-center justify-between">
                    {editingHabit?.id === habit.id ? (
                      <div className="flex gap-1 w-full">
                        <Input
                          value={editingHabit.name}
                          onChange={(e) => setEditingHabit({ ...editingHabit, name: e.target.value })}
                          onKeyDown={(e) => e.key === 'Enter' && handleUpdateHabit()}
                          className="h-8 text-sm"
                          autoFocus
                        />
                        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={handleUpdateHabit}>
                          <Check className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <>
                        <span className="font-medium truncate">{habit.name}</span>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7"
                            onClick={() => setEditingHabit({ id: habit.id, name: habit.name })}
                          >
                            <Pencil className="h-3 w-3" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7 hover:text-destructive"
                            onClick={() => deleteHabit(habit.id)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </>
                    )}
                  </div>
                  
                  {weeks.map(([weekNum, days]) => (
                    <div key={weekNum} className="flex">
                      {days.map(day => {
                        const dateStr = format(day, 'yyyy-MM-dd');
                        return (
                          <HabitCell
                            key={dateStr}
                            completed={getEntry(habit.id, dateStr)}
                            onClick={() => toggleEntry(habit.id, dateStr)}
                          />
                        );
                      })}
                      {/* Weekly Review Cell */}
                      <div className="w-16 h-10 border-r bg-muted/10" />
                    </div>
                  ))}
                  
                  {/* Stats Cell */}
                  <div className="w-32 shrink-0 p-2 flex flex-col justify-center gap-1">
                    <ProgressBar percentage={stats.percentage} />
                    <div className="text-xs text-muted-foreground text-center">
                      {stats.completed}/{stats.goal} ({stats.percentage}%)
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Daily Stats Row */}
            <div className="flex border-t bg-muted/30">
              <div className="w-60 shrink-0 p-3 border-r font-medium">
                Daily Score
              </div>
              {weeks.map(([weekNum, days]) => (
                <div key={weekNum} className="flex">
                  {days.map(day => {
                    const dateStr = format(day, 'yyyy-MM-dd');
                    const stats = getDayStats(dateStr);
                    return (
                      <div
                        key={dateStr}
                        className="w-10 h-10 flex items-center justify-center text-xs border-r"
                      >
                        <span className={stats.percentage >= 70 ? 'text-primary font-medium' : 'text-muted-foreground'}>
                          {stats.percentage}%
                        </span>
                      </div>
                    );
                  })}
                  <div className="w-16 h-10 border-r" />
                </div>
              ))}
              <div className="w-32 shrink-0" />
            </div>
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      )}

      {/* Modals */}
      <DailyNoteModal
        date={selectedDate}
        onClose={() => setSelectedDate(null)}
      />
      <WeeklyReviewModal
        weekStart={selectedWeekStart}
        onClose={() => setSelectedWeekStart(null)}
      />
    </div>
  );
}
