import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface HabitCellProps {
  completed: boolean;
  onClick: () => void;
}

export function HabitCell({ completed, onClick }: HabitCellProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'w-10 h-10 border-r flex items-center justify-center transition-all duration-200',
        completed
          ? 'bg-success/20 hover:bg-success/30'
          : 'hover:bg-muted/50'
      )}
    >
      {completed && (
        <div className="w-6 h-6 rounded bg-success flex items-center justify-center animate-check-pop">
          <Check className="h-4 w-4 text-primary-foreground" />
        </div>
      )}
    </button>
  );
}
