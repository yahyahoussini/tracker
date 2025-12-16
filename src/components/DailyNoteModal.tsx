import { useState, useEffect } from 'react';
import { format, parseISO } from 'date-fns';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useHabitStore } from '@/hooks/useHabitStore';

interface DailyNoteModalProps {
  date: string | null;
  onClose: () => void;
}

export function DailyNoteModal({ date, onClose }: DailyNoteModalProps) {
  const { getDailyNote, setDailyNote, getDayStats } = useHabitStore();
  const [note, setNote] = useState('');

  useEffect(() => {
    if (date) {
      setNote(getDailyNote(date));
    }
  }, [date, getDailyNote]);

  const handleSave = () => {
    if (date) {
      setDailyNote(date, note);
      onClose();
    }
  };

  if (!date) return null;

  const stats = getDayStats(date);
  const formattedDate = format(parseISO(date), 'EEEE, MMMM d, yyyy');

  return (
    <Dialog open={!!date} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl">{formattedDate}</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 mt-4">
          {/* Daily Stats */}
          <div className="p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Today's Progress</span>
              <span className={`text-lg font-bold ${stats.percentage >= 70 ? 'text-success' : 'text-foreground'}`}>
                {stats.percentage}%
              </span>
            </div>
            <div className="h-3 bg-muted rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  stats.percentage >= 70 ? 'bg-success' : stats.percentage >= 40 ? 'bg-warning' : 'bg-muted-foreground/50'
                }`}
                style={{ width: `${stats.percentage}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {stats.completed} of {stats.total} habits completed
            </p>
          </div>

          {/* Note */}
          <div>
            <label className="text-sm font-medium mb-2 block">Daily Journal</label>
            <Textarea
              placeholder="How was your day? Any reflections..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={5}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>Cancel</Button>
            <Button onClick={handleSave}>Save Note</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
