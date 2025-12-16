import { useState, useEffect } from 'react';
import { Bell, BellOff, Clock, Flame, Calendar } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import {
  isPushSupported,
  requestNotificationPermission,
  subscribeToPush,
  unsubscribeFromPush,
  getNotificationPreferences,
  updateNotificationPreferences,
} from '@/lib/pushNotifications';

export function NotificationSettings() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [supported, setSupported] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [loading, setLoading] = useState(true);
  
  const [preferences, setPreferences] = useState({
    daily_reminder: true,
    daily_reminder_time: '09:00',
    streak_alerts: true,
    weekly_review_reminder: true,
  });

  useEffect(() => {
    async function init() {
      const isSupported = await isPushSupported();
      setSupported(isSupported);
      
      if ('Notification' in window) {
        setPermission(Notification.permission);
      }

      if (user) {
        const prefs = await getNotificationPreferences(user.id);
        if (prefs) {
          setPreferences({
            daily_reminder: prefs.daily_reminder,
            daily_reminder_time: prefs.daily_reminder_time,
            streak_alerts: prefs.streak_alerts,
            weekly_review_reminder: prefs.weekly_review_reminder,
          });
        }
        
        // Check if user has an active subscription
        if ('serviceWorker' in navigator) {
          const registration = await navigator.serviceWorker.ready;
          const subscription = await registration.pushManager.getSubscription();
          setEnabled(!!subscription);
        }
      }
      
      setLoading(false);
    }
    
    init();
  }, [user]);

  const handleEnableNotifications = async () => {
    if (!user) return;
    
    try {
      const perm = await requestNotificationPermission();
      setPermission(perm);
      
      if (perm === 'granted') {
        const success = await subscribeToPush(user.id);
        if (success) {
          setEnabled(true);
          await updateNotificationPreferences(user.id, preferences);
          toast({
            title: 'Notifications enabled',
            description: 'You will receive habit reminders.',
          });
        } else {
          toast({
            title: 'Error',
            description: 'Failed to enable notifications. Make sure VAPID key is configured.',
            variant: 'destructive',
          });
        }
      } else {
        toast({
          title: 'Permission denied',
          description: 'Please allow notifications in your browser settings.',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Error enabling notifications:', error);
      toast({
        title: 'Error',
        description: 'Failed to enable notifications.',
        variant: 'destructive',
      });
    }
  };

  const handleDisableNotifications = async () => {
    if (!user) return;
    
    const success = await unsubscribeFromPush(user.id);
    if (success) {
      setEnabled(false);
      toast({
        title: 'Notifications disabled',
        description: 'You will no longer receive reminders.',
      });
    }
  };

  const handlePreferenceChange = async (key: string, value: boolean | string) => {
    if (!user) return;
    
    const newPrefs = { ...preferences, [key]: value };
    setPreferences(newPrefs);
    
    try {
      await updateNotificationPreferences(user.id, { [key]: value });
    } catch (error) {
      console.error('Error updating preferences:', error);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!supported) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BellOff className="h-5 w-5" />
            Notifications
          </CardTitle>
          <CardDescription>
            Push notifications are not supported in this browser.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5" />
          Notifications
        </CardTitle>
        <CardDescription>
          Get reminded to complete your habits and maintain streaks.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {!enabled ? (
          <Button onClick={handleEnableNotifications} className="w-full">
            <Bell className="mr-2 h-4 w-4" />
            Enable Notifications
          </Button>
        ) : (
          <>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <Label htmlFor="daily-reminder">Daily Reminder</Label>
                </div>
                <Switch
                  id="daily-reminder"
                  checked={preferences.daily_reminder}
                  onCheckedChange={(checked) => handlePreferenceChange('daily_reminder', checked)}
                />
              </div>
              
              {preferences.daily_reminder && (
                <div className="ml-7">
                  <Label htmlFor="reminder-time" className="text-sm text-muted-foreground">
                    Reminder Time
                  </Label>
                  <Input
                    id="reminder-time"
                    type="time"
                    value={preferences.daily_reminder_time}
                    onChange={(e) => handlePreferenceChange('daily_reminder_time', e.target.value)}
                    className="w-32 mt-1"
                  />
                </div>
              )}

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Flame className="h-4 w-4 text-muted-foreground" />
                  <Label htmlFor="streak-alerts">Streak Alerts</Label>
                </div>
                <Switch
                  id="streak-alerts"
                  checked={preferences.streak_alerts}
                  onCheckedChange={(checked) => handlePreferenceChange('streak_alerts', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <Label htmlFor="weekly-review">Weekly Review Reminder</Label>
                </div>
                <Switch
                  id="weekly-review"
                  checked={preferences.weekly_review_reminder}
                  onCheckedChange={(checked) => handlePreferenceChange('weekly_review_reminder', checked)}
                />
              </div>
            </div>

            <Button variant="outline" onClick={handleDisableNotifications} className="w-full">
              <BellOff className="mr-2 h-4 w-4" />
              Disable Notifications
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
