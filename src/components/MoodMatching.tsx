import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Heart, MessageCircle, Users, Zap } from 'lucide-react';
import { toast } from 'sonner';

interface MatchedUser {
  id: string;
  user_id: string;
  display_name: string;
  avatar_url: string;
  current_mood: string;
  emoji: string;
  mood_color: string;
  similarity_type: 'similar' | 'opposite';
}

export const MoodMatching = () => {
  const { user } = useAuth();
  const [matches, setMatches] = useState<MatchedUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [userMood, setUserMood] = useState<string>('');

  useEffect(() => {
    if (user) {
      getUserCurrentMood();
    }
  }, [user]);

  const getUserCurrentMood = async () => {
    if (!user) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const { data } = await supabase
      .from('mood_posts')
      .select('emoji, mood_color')
      .eq('user_id', user.id)
      .gte('created_at', today.toISOString())
      .order('created_at', { ascending: false })
      .limit(1);

    if (data && data.length > 0) {
      setUserMood(data[0].emoji);
      findMatches(data[0].emoji);
    }
  };

  const findMatches = async (currentMoodEmoji: string) => {
    if (!user) return;

    setLoading(true);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Get other users' recent moods
    const { data: recentMoods } = await supabase
      .from('mood_posts')
      .select(`
        user_id,
        emoji,
        mood_color,
        profiles (
          display_name,
          avatar_url
        )
      `)
      .neq('user_id', user.id)
      .gte('created_at', today.toISOString())
      .order('created_at', { ascending: false });

    if (!recentMoods) {
      setLoading(false);
      return;
    }

    // Group by user and get their latest mood
    const userMoods = recentMoods.reduce((acc: any, mood: any) => {
      if (!acc[mood.user_id]) {
        acc[mood.user_id] = mood;
      }
      return acc;
    }, {});

    // Define mood categories for matching
    const moodCategories = {
      happy: ['😊', '😍', '🥰', '😘', '🥳', '😎', '🤗', '🤩'],
      sad: ['😢', '😔', '😭', '😰'],
      neutral: ['😐', '🙂', '😴', '🤔'],
      excited: ['🔥', '⭐', '✨', '💫', '🌟'],
      love: ['❤️', '💖', '💕', '💘']
    };

    const getCurrentCategory = (emoji: string) => {
      for (const [category, emojis] of Object.entries(moodCategories)) {
        if (emojis.includes(emoji)) return category;
      }
      return 'neutral';
    };

    const userCategory = getCurrentCategory(currentMoodEmoji);
    const similarMatches: MatchedUser[] = [];
    const oppositeMatches: MatchedUser[] = [];

    Object.values(userMoods).forEach((mood: any) => {
      const otherCategory = getCurrentCategory(mood.emoji);
      
      if (otherCategory === userCategory) {
        similarMatches.push({
          id: mood.user_id,
          user_id: mood.user_id,
          display_name: mood.profiles?.display_name || 'Anonymous',
          avatar_url: mood.profiles?.avatar_url || '',
          current_mood: otherCategory,
          emoji: mood.emoji,
          mood_color: mood.mood_color,
          similarity_type: 'similar'
        });
      } else if (
        (userCategory === 'happy' && otherCategory === 'sad') ||
        (userCategory === 'sad' && otherCategory === 'happy') ||
        (userCategory === 'excited' && otherCategory === 'neutral')
      ) {
        oppositeMatches.push({
          id: mood.user_id,
          user_id: mood.user_id,
          display_name: mood.profiles?.display_name || 'Anonymous',
          avatar_url: mood.profiles?.avatar_url || '',
          current_mood: otherCategory,
          emoji: mood.emoji,
          mood_color: mood.mood_color,
          similarity_type: 'opposite'
        });
      }
    });

    // Combine and shuffle
    const allMatches = [...similarMatches.slice(0, 3), ...oppositeMatches.slice(0, 2)];
    setMatches(allMatches.sort(() => Math.random() - 0.5));
    setLoading(false);
  };

  const sendSupportMessage = async (targetUserId: string) => {
    if (!user) return;

    // For now, just show success (would normally save to database)
    toast.success('Support message sent! 💝');
  };

  if (!userMood) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <div className="text-muted-foreground">
            <Heart className="h-8 w-8 mx-auto mb-2" />
            <p className="text-sm">Share your mood today to find matches!</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gradient-to-br from-rose-50 to-pink-50 dark:from-rose-950 dark:to-pink-950 border-rose-200 dark:border-rose-800">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-rose-700 dark:text-rose-300">
          <Zap className="h-5 w-5" />
          Mood Matches
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-center">
          <div className="text-2xl mb-1">{userMood}</div>
          <p className="text-xs text-muted-foreground">Your current mood</p>
        </div>

        {loading ? (
          <div className="text-center py-4">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto"></div>
          </div>
        ) : matches.length === 0 ? (
          <div className="text-center py-4 text-muted-foreground">
            <Users className="h-6 w-6 mx-auto mb-2" />
            <p className="text-sm">No matches found right now</p>
          </div>
        ) : (
          <div className="space-y-3">
            {matches.map((match) => (
              <div
                key={match.id}
                className="flex items-center justify-between p-3 rounded-lg bg-white/50 dark:bg-gray-800/50 border border-white/30 dark:border-gray-600/30"
              >
                <div className="flex items-center gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={match.avatar_url} />
                    <AvatarFallback className="text-xs">
                      {match.display_name[0]?.toUpperCase() || '?'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-medium text-sm">{match.display_name}</div>
                    <div className="flex items-center gap-1">
                      <span className="text-sm">{match.emoji}</span>
                      <Badge 
                        variant={match.similarity_type === 'similar' ? 'default' : 'secondary'}
                        className="text-xs"
                      >
                        {match.similarity_type === 'similar' ? 'Similar' : 'Opposite'} mood
                      </Badge>
                    </div>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => sendSupportMessage(match.user_id)}
                  className="text-xs"
                >
                  <Heart className="h-3 w-3 mr-1" />
                  Send Love
                </Button>
              </div>
            ))}
          </div>
        )}

        <Button
          variant="outline"
          size="sm"
          onClick={() => findMatches(userMood)}
          className="w-full"
        >
          Find New Matches
        </Button>
      </CardContent>
    </Card>
  );
};