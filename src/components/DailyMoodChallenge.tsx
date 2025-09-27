import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Sparkles, CheckCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

interface Challenge {
  id: string;
  prompt: string;
  type: 'color' | 'animal' | 'song' | 'weather' | 'food';
}

const challenges: Challenge[] = [
  { id: '1', prompt: 'Describe your day in one color', type: 'color' },
  { id: '2', prompt: 'What animal represents your mood today?', type: 'animal' },
  { id: '3', prompt: 'If your mood was weather, what would it be?', type: 'weather' },
  { id: '4', prompt: 'What song matches your current vibe?', type: 'song' },
  { id: '5', prompt: 'What food describes your energy today?', type: 'food' }
];

export const DailyMoodChallenge = () => {
  const { user } = useAuth();
  const [todayChallenge, setTodayChallenge] = useState<Challenge | null>(null);
  const [response, setResponse] = useState('');
  const [hasCompleted, setHasCompleted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      initializeDailyChallenge();
      checkIfCompleted();
    }
  }, [user]);

  const initializeDailyChallenge = () => {
    const today = new Date().toDateString();
    const savedChallenge = localStorage.getItem(`challenge-${today}`);
    
    if (savedChallenge) {
      setTodayChallenge(JSON.parse(savedChallenge));
    } else {
      const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
      const challengeIndex = dayOfYear % challenges.length;
      const challenge = challenges[challengeIndex];
      
      setTodayChallenge(challenge);
      localStorage.setItem(`challenge-${today}`, JSON.stringify(challenge));
    }
  };

  const checkIfCompleted = async () => {
    if (!user) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    const { data, error } = await supabase
      .from('mood_posts')
      .select('id')
      .eq('user_id', user.id)
      .gte('created_at', today.toISOString())
      .lt('created_at', tomorrow.toISOString())
      .limit(1);

    if (data && data.length > 0) {
      setHasCompleted(true);
    }
  };

  const submitChallenge = async () => {
    if (!user || !todayChallenge || !response.trim()) return;

    setIsSubmitting(true);

    // Find a matching emoji based on the challenge type
    const getEmojiForChallenge = (type: string, response: string): string => {
      const lowerResponse = response.toLowerCase();
      
      switch (type) {
        case 'color':
          if (lowerResponse.includes('red') || lowerResponse.includes('pink')) return '💖';
          if (lowerResponse.includes('blue')) return '💙';
          if (lowerResponse.includes('green')) return '💚';
          if (lowerResponse.includes('yellow')) return '💛';
          return '🎨';
        case 'animal':
          if (lowerResponse.includes('cat')) return '🐱';
          if (lowerResponse.includes('dog')) return '🐶';
          if (lowerResponse.includes('bird')) return '🐦';
          if (lowerResponse.includes('butterfly')) return '🦋';
          return '🐾';
        case 'weather':
          if (lowerResponse.includes('sunny') || lowerResponse.includes('bright')) return '☀️';
          if (lowerResponse.includes('rain')) return '🌧️';
          if (lowerResponse.includes('cloud')) return '☁️';
          if (lowerResponse.includes('storm')) return '⛈️';
          return '🌈';
        case 'song':
          return '🎵';
        case 'food':
          return '🍽️';
        default:
          return '✨';
      }
    };

    const emoji = getEmojiForChallenge(todayChallenge.type, response);
    const moodColor = '#ff69b4'; // Default pink color

    const { error } = await supabase
      .from('mood_posts')
      .insert({
        user_id: user.id,
        content: `Daily Challenge: ${todayChallenge.prompt}\n\n${response}`,
        emoji,
        mood_color: moodColor,
        is_private: false
      });

    if (error) {
      toast.error('Failed to submit challenge');
    } else {
      toast.success('Challenge completed! 🎉');
      setHasCompleted(true);
      setResponse('');
    }

    setIsSubmitting(false);
  };

  if (!todayChallenge) return null;

  return (
    <Card className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950 dark:to-teal-950 border-emerald-200 dark:border-emerald-800">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
          <Sparkles className="h-5 w-5" />
          Daily Challenge
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {hasCompleted ? (
          <div className="text-center py-4">
            <CheckCircle className="h-12 w-12 mx-auto text-emerald-500 mb-2" />
            <p className="font-medium text-emerald-700 dark:text-emerald-300">
              Challenge Completed!
            </p>
            <p className="text-sm text-muted-foreground">
              Come back tomorrow for a new challenge
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-2">
              <Badge variant="secondary" className="w-fit">
                {todayChallenge.type}
              </Badge>
              <p className="font-medium text-lg">{todayChallenge.prompt}</p>
            </div>
            
            <Textarea
              placeholder="Share your response..."
              value={response}
              onChange={(e) => setResponse(e.target.value)}
              className="min-h-[80px]"
            />
            
            <Button 
              onClick={submitChallenge}
              disabled={!response.trim() || isSubmitting}
              className="w-full"
            >
              {isSubmitting ? 'Submitting...' : 'Complete Challenge'}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
};