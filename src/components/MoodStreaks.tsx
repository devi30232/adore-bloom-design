import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Flame, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';

interface StreakData {
  currentStreak: number;
  longestStreak: number;
  totalDays: number;
  todayPosted: boolean;
}

export const MoodStreaks = () => {
  const { user } = useAuth();
  const [streakData, setStreakData] = useState<StreakData>({
    currentStreak: 0,
    longestStreak: 0,
    totalDays: 0,
    todayPosted: false
  });

  useEffect(() => {
    if (user) {
      fetchStreaks();
    }
  }, [user]);

  // ✅ Fetch mood post dates from your backend API
  const fetchStreaks = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/moods/${user.id}`);
      if (!res.ok) throw new Error('Failed to fetch streak data');
      const posts = await res.json(); // expected: [{ created_at: '2025-11-02T12:00:00Z' }, ...]
      calculateStreaks(posts);
    } catch (error) {
      console.error(error);
      toast.error('Unable to load streak data.');
    }
  };

  // ✅ Calculate streaks locally
  const calculateStreaks = (posts: { created_at: string }[]) => {
    if (!posts || posts.length === 0) return;

    const dates = posts.map(post => new Date(post.created_at).toDateString());
    const uniqueDates = [...new Set(dates)];
    const today = new Date().toDateString();
    const todayPosted = dates.includes(today);

    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;

    const sortedDates = uniqueDates.sort(
      (a, b) => new Date(b).getTime() - new Date(a).getTime()
    );

    // ✅ Current streak
    for (let i = 0; i < sortedDates.length; i++) {
      const currentDate = new Date(sortedDates[i]);
      const expectedDate = new Date();
      expectedDate.setDate(expectedDate.getDate() - i);
      if (currentDate.toDateString() === expectedDate.toDateString()) {
        currentStreak++;
      } else break;
    }

    // ✅ Longest streak
    for (let i = 0; i < sortedDates.length; i++) {
      if (i === 0) {
        tempStreak = 1;
        continue;
      }
      const currentDate = new Date(sortedDates[i]);
      const previousDate = new Date(sortedDates[i - 1]);
      const dayDiff =
        Math.abs(previousDate.getTime() - currentDate.getTime()) /
        (1000 * 60 * 60 * 24);
      if (dayDiff === 1) {
        tempStreak++;
      } else {
        longestStreak = Math.max(longestStreak, tempStreak);
        tempStreak = 1;
      }
    }
    longestStreak = Math.max(longestStreak, tempStreak);

    setStreakData({
      currentStreak,
      longestStreak,
      totalDays: uniqueDates.length,
      todayPosted
    });
  };

  return (
    <Card className="bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-950 dark:to-red-950 border-orange-200 dark:border-orange-800">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-orange-700 dark:text-orange-300">
          <Flame className="h-5 w-5" />
          Mood Streak
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
              {streakData.currentStreak}
            </div>
            <div className="text-xs text-muted-foreground">Current</div>
          </div>

          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
              {streakData.longestStreak}
            </div>
            <div className="text-xs text-muted-foreground">Longest</div>
          </div>

          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
              {streakData.totalDays}
            </div>
            <div className="text-xs text-muted-foreground">Total</div>
          </div>
        </div>

        <div className="flex justify-center">
          <Badge
            variant={streakData.todayPosted ? 'default' : 'secondary'}
            className="flex items-center gap-1"
          >
            <Calendar className="h-3 w-3" />
            {streakData.todayPosted ? 'Posted Today!' : 'Post Today'}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
};
