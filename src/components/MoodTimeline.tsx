import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, Calendar } from 'lucide-react';
import { toast } from 'sonner';

interface MoodData {
  date: string;
  moodScore: number;
  count: number;
}

export const MoodTimeline = () => {
  const { user } = useAuth();
  const [moodData, setMoodData] = useState<MoodData[]>([]);

  useEffect(() => {
    if (user) {
      fetchMoodTimeline();
    }
  }, [user]);

  // Map emojis to mood scores
  const getMoodScore = (emoji: string): number => {
    const moodScores: { [key: string]: number } = {
      '😢': 1, '😭': 1,
      '😔': 2, '😰': 2, '😤': 2,
      '😐': 3, '😴': 3, '🤔': 3,
      '🙂': 4, '😎': 4, '🤗': 4, '😋': 4,
      '😊': 5, '😍': 5, '🥰': 5, '😘': 5, '❤️': 5, '💖': 5, '🥳': 5, '🤩': 5
    };
    return moodScores[emoji] || 3;
  };

  // ✅ Fetch user mood posts from backend (if needed)
  const fetchMoodTimeline = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/moods/${user.id}`);
      if (!res.ok) throw new Error('Failed to fetch mood data');
      const data = await res.json(); // Expect: [{ created_at, emoji }, ...]

      // Process the mood data
      const groupedData: { [key: string]: { total: number; count: number } } = {};

      data.forEach((post: { created_at: string; emoji: string }) => {
        const date = new Date(post.created_at).toISOString().split('T')[0];
        const score = getMoodScore(post.emoji);

        if (!groupedData[date]) {
          groupedData[date] = { total: 0, count: 0 };
        }

        groupedData[date].total += score;
        groupedData[date].count += 1;
      });

      const chartData = Object.entries(groupedData).map(([date, data]) => ({
        date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        moodScore: Math.round((data.total / data.count) * 10) / 10,
        count: data.count
      }));

      setMoodData(chartData);
    } catch (error) {
      console.error(error);
      toast.error('Unable to load mood timeline.');
    }
  };

  return (
    <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 border-blue-200 dark:border-blue-800">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-blue-700 dark:text-blue-300">
          <TrendingUp className="h-5 w-5" />
          Mood Timeline
        </CardTitle>
      </CardHeader>

      <CardContent>
        {moodData.length > 0 ? (
          <div className="space-y-3">
            <div className="text-xs text-muted-foreground text-center mb-2">
              Mood Score (1–5) over the last 30 days
            </div>

            <div className="space-y-2">
              {moodData.slice(-7).map((data, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{data.date}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-24 bg-muted rounded-full h-2 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-300"
                        style={{ width: `${(data.moodScore / 5) * 100}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium w-8 text-right">{data.moodScore}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="text-xs text-center text-muted-foreground mt-3">
              Average: {(moodData.reduce((acc, d) => acc + d.moodScore, 0) / moodData.length).toFixed(1)}/5
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <Calendar className="h-8 w-8 mx-auto mb-2" />
            <p className="text-sm">Share more moods to see your timeline</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
