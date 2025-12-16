import { useState, useEffect } from 'react';
import { format, parseISO, addDays } from 'date-fns';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useHabitStore } from '@/hooks/useHabitStore';

interface WeeklyReviewModalProps {
  weekStart: string | null;
  onClose: () => void;
}

export function WeeklyReviewModal({ weekStart, onClose }: WeeklyReviewModalProps) {
  const { getWeeklyReview, setWeeklyReview, getDayStats } = useHabitStore();
  const [passed, setPassed] = useState(false);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (weekStart) {
      const review = getWeeklyReview(weekStart);
      setPassed(review?.passed ?? false);
      setNotes(review?.notes ?? '');
    }
  }, [weekStart, getWeeklyReview]);

  const handleSave = () => {
    if (weekStart) {
      setWeeklyReview(weekStart, passed, notes);
      onClose();
    }
  };

  if (!weekStart) return null;

  const weekEnd = addDays(parseISO(weekStart), 6);
  const formattedRange = `${format(parseISO(weekStart), 'MMM d')} - ${format(weekEnd, 'MMM d, yyyy')}`;

  // Calculate week stats
  const weekDays = Array.from({ length: 7 }, (_, i) => 
    format(addDays(parseISO(weekStart), i), 'yyyy-MM-dd')
  );
  const weekStats = weekDays.map(day => getDayStats(day));
  const avgPercentage = Math.round(
    weekStats.reduce((sum, s) => sum + s.percentage, 0) / weekStats.length
  );

  return (
    <Dialog open={!!weekStart} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl">Weekly Review</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 mt-4">
          <p className="text-muted-foreground">{formattedRange}</p>

          {/* Weekly Stats */}
          <div className="p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Week Average</span>
              <span className={`text-lg font-bold ${avgPercentage >= 70 ? 'text-success' : 'text-foreground'}`}>
                {avgPercentage}%
              </span>
            </div>
            <div className="h-3 bg-muted rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  avgPercentage >= 70 ? 'bg-success' : avgPercentage >= 40 ? 'bg-warning' : 'bg-muted-foreground/50'
                }`}
                style={{ width: `${avgPercentage}%` }}
              />
            </div>
            <div className="flex justify-between mt-3 text-xs text-muted-foreground">
              {weekDays.map((day, i) => (
                <div key={day} className="text-center">
                  <div>{format(parseISO(day), 'EEE')}</div>
                  <div className={weekStats[i].percentage >= 70 ? 'text-success font-medium' : ''}>
                    {weekStats[i].percentage}%
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Week Pass/Fail */}
          <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
            <Label htmlFor="week-passed" className="font-medium">
              Mark week as successful
            </Label>
            <Switch
              id="week-passed"
              checked={passed}
              onCheckedChange={setPassed}
            />
          </div>

          {/* Notes */}
          <div>
            <label className="text-sm font-medium mb-2 block">Weekly Summary</label>
            <Textarea
              placeholder="Reflect on your week..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>Cancel</Button>
            <Button onClick={handleSave}>Save Review</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
