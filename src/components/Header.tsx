import { useNavigate } from 'react-router-dom';
import { LayoutGrid, Calendar, BarChart3, LogOut, TrendingUp, Download, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

interface HeaderProps {
  activeView: 'grid' | 'daily' | 'insights' | 'settings';
  onViewChange: (view: 'grid' | 'daily' | 'insights' | 'settings') => void;
}

export function Header({ activeView, onViewChange }: HeaderProps) {
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    const { error } = await signOut();
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Signed out', description: 'See you next time!' });
    }
  };

  const isStandalone = window.matchMedia('(display-mode: standalone)').matches;

  return (
    <header className="border-b bg-card/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
            <BarChart3 className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-xl font-bold">Habit Tracker</h1>
            <p className="text-xs text-muted-foreground">Track your daily progress</p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <nav className="flex items-center gap-1 bg-muted p-1 rounded-lg">
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                'gap-2',
                activeView === 'grid' && 'bg-background shadow-sm'
              )}
              onClick={() => onViewChange('grid')}
            >
              <LayoutGrid className="h-4 w-4" />
              <span className="hidden sm:inline">Monthly</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                'gap-2',
                activeView === 'daily' && 'bg-background shadow-sm'
              )}
              onClick={() => onViewChange('daily')}
            >
              <Calendar className="h-4 w-4" />
              <span className="hidden sm:inline">Today</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                'gap-2',
                activeView === 'insights' && 'bg-background shadow-sm'
              )}
              onClick={() => onViewChange('insights')}
            >
              <TrendingUp className="h-4 w-4" />
              <span className="hidden sm:inline">Insights</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                'gap-2',
                activeView === 'settings' && 'bg-background shadow-sm'
              )}
              onClick={() => onViewChange('settings')}
            >
              <Settings className="h-4 w-4" />
              <span className="hidden sm:inline">Settings</span>
            </Button>
          </nav>

          {!isStandalone && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => navigate('/install')}
              className="gap-2"
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Install</span>
            </Button>
          )}

          {user && (
            <Button variant="ghost" size="sm" onClick={handleSignOut} className="gap-2">
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sign Out</span>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
