import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Award, Star, Moon, Sun, Heart, Zap } from 'lucide-react';

interface BadgeData {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  earned: boolean;
  progress?: number;
  total?: number;
}

export const MoodBadges = () => {
  const { user } = useAuth();
  const [badges, setBadges] = useState<BadgeData[]>([]);

  useEffect(() => {
    if (user) {
      calculateBadges();
      
      // Set up realtime subscription for mood posts
      const channel = supabase
        .channel('mood-posts-changes')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'mood_posts',
            filter: `user_id=eq.${user.id}`
          },
          () => {
            calculateBadges();
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [user]);

  const calculateBadges = async () => {
    if (!user) return;

    const { data: posts, error } = await supabase
      .from('mood_posts')
      .select('*')
      .eq('user_id', user.id);

    if (error || !posts) return;

    const now = new Date();
    const nightPosts = posts.filter(post => {
      const hour = new Date(post.created_at).getHours();
      return hour >= 22 || hour <= 5;
    });

    const positiveMoods = ['😊', '😍', '🥰', '😘', '❤️', '💖', '🥳', '😎', '🤗', '🤩'];
    const positiveEmojiPosts = posts.filter(post => positiveMoods.includes(post.emoji));

    const streakDays = getConsecutiveDays(posts);
    
    const badgeList: BadgeData[] = [
      {
        id: 'first-post',
        name: 'First Steps',
        description: 'Share your first mood',
        icon: <Star className="h-4 w-4" />,
        earned: posts.length >= 1
      },
      {
        id: 'optimist',
        name: 'Optimist',
        description: 'Share 10 positive moods',
        icon: <Sun className="h-4 w-4" />,
        earned: positiveEmojiPosts.length >= 10,
        progress: positiveEmojiPosts.length,
        total: 10
      },
      {
        id: 'night-owl',
        name: 'Night Owl',
        description: 'Share 5 late-night moods',
        icon: <Moon className="h-4 w-4" />,
        earned: nightPosts.length >= 5,
        progress: nightPosts.length,
        total: 5
      },
      {
        id: 'consistent',
        name: 'Consistent',
        description: 'Post for 7 days in a row',
        icon: <Zap className="h-4 w-4" />,
        earned: streakDays >= 7,
        progress: streakDays,
        total: 7
      },
      {
        id: 'prolific',
        name: 'Prolific',
        description: 'Share 50 moods total',
        icon: <Heart className="h-4 w-4" />,
        earned: posts.length >= 50,
        progress: posts.length,
        total: 50
      }
    ];

    setBadges(badgeList);
  };

  const getConsecutiveDays = (posts: any[]) => {
    const dates = posts.map(post => new Date(post.created_at).toDateString());
    const uniqueDates = [...new Set(dates)].sort();
    
    let maxStreak = 0;
    let currentStreak = 1;
    
    for (let i = 1; i < uniqueDates.length; i++) {
      const prevDate = new Date(uniqueDates[i - 1]);
      const currDate = new Date(uniqueDates[i]);
      const diffTime = currDate.getTime() - prevDate.getTime();
      const diffDays = diffTime / (1000 * 60 * 60 * 24);
      
      if (diffDays === 1) {
        currentStreak++;
      } else {
        maxStreak = Math.max(maxStreak, currentStreak);
        currentStreak = 1;
      }
    }
    
    return Math.max(maxStreak, currentStreak);
  };

  return (
    <Card className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950 dark:to-pink-950 border-purple-200 dark:border-purple-800">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-purple-700 dark:text-purple-300">
          <Award className="h-5 w-5" />
          Mood Badges
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3">
          {badges.map(badge => (
            <div
              key={badge.id}
              className={`p-3 rounded-lg border-2 transition-all ${
                badge.earned 
                  ? 'bg-gradient-to-br from-yellow-100 to-orange-100 dark:from-yellow-900 dark:to-orange-900 border-yellow-300 dark:border-yellow-600' 
                  : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700'
              }`}
            >
              <div className="flex items-start gap-2">
                <div className={`p-1 rounded ${badge.earned ? 'text-yellow-600 dark:text-yellow-400' : 'text-gray-400'}`}>
                  {badge.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm truncate">{badge.name}</div>
                  <div className="text-xs text-muted-foreground">{badge.description}</div>
                  {badge.total && (
                    <div className="mt-1">
                      <div className="text-xs text-muted-foreground">
                        {badge.progress}/{badge.total}
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1 mt-1">
                        <div 
                          className="bg-gradient-to-r from-primary to-secondary h-1 rounded-full transition-all"
                          style={{ width: `${Math.min((badge.progress || 0) / badge.total * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};