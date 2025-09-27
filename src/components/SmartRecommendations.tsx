import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Music, BookOpen, Coffee, Video, ExternalLink } from 'lucide-react';

interface Recommendation {
  type: 'music' | 'quote' | 'activity' | 'video';
  title: string;
  description: string;
  url?: string;
  icon: React.ReactNode;
  color: string;
}

interface SmartRecommendationsProps {
  currentMood?: string;
  moodEmoji?: string;
}

export const SmartRecommendations = ({ currentMood, moodEmoji }: SmartRecommendationsProps) => {
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    generateRecommendations();
  }, [currentMood, moodEmoji, refreshKey]);

  const generateRecommendations = () => {
    const moodCategories = {
      happy: ['😊', '😍', '🥰', '😘', '🥳', '😎', '🤗', '🤩'],
      sad: ['😢', '😔', '😭', '😰'],
      neutral: ['😐', '🙂', '😴', '🤔'],
      excited: ['🔥', '⭐', '✨', '💫', '🌟'],
      love: ['❤️', '💖', '💕', '💘'],
      anxious: ['😰', '😤', '🫨']
    };

    const getCurrentMoodCategory = () => {
      if (!moodEmoji) return 'neutral';
      for (const [category, emojis] of Object.entries(moodCategories)) {
        if (emojis.includes(moodEmoji)) return category;
      }
      return 'neutral';
    };

    const category = getCurrentMoodCategory();
    let recs: Recommendation[] = [];

    switch (category) {
      case 'happy':
        recs = [
          {
            type: 'music',
            title: 'Upbeat Playlist',
            description: 'Happy songs to keep the vibe going',
            url: 'https://open.spotify.com/playlist/37i9dQZF1DX9XIFQuFvzM4',
            icon: <Music className="h-4 w-4" />,
            color: '#FFD700'
          },
          {
            type: 'activity',
            title: 'Dance it Out',
            description: 'Put on your favorite song and dance for 5 minutes',
            icon: <Coffee className="h-4 w-4" />,
            color: '#FF69B4'
          },
          {
            type: 'quote',
            title: 'Inspirational Quote',
            description: '"Happiness is not something ready made. It comes from your own actions." - Dalai Lama',
            icon: <BookOpen className="h-4 w-4" />,
            color: '#32CD32'
          }
        ];
        break;

      case 'sad':
        recs = [
          {
            type: 'music',
            title: 'Calm & Peaceful',
            description: 'Soothing music for emotional healing',
            url: 'https://open.spotify.com/playlist/37i9dQZF1DX3Ogo9pFvBkY',
            icon: <Music className="h-4 w-4" />,
            color: '#87CEEB'
          },
          {
            type: 'activity',
            title: 'Gentle Breathing',
            description: 'Try deep breathing: 4 counts in, hold for 4, exhale for 6',
            icon: <Coffee className="h-4 w-4" />,
            color: '#9932CC'
          },
          {
            type: 'quote',
            title: 'Comfort Quote',
            description: '"This too shall pass. Your feelings are temporary and valid." - Anonymous',
            icon: <BookOpen className="h-4 w-4" />,
            color: '#FF69B4'
          }
        ];
        break;

      case 'anxious':
        recs = [
          {
            type: 'video',
            title: '5-Minute Meditation',
            description: 'Quick anxiety relief meditation',
            url: 'https://www.youtube.com/watch?v=inpok4MKVLM',
            icon: <Video className="h-4 w-4" />,
            color: '#20B2AA'
          },
          {
            type: 'activity',
            title: 'Grounding Exercise',
            description: 'Name 5 things you see, 4 you hear, 3 you touch, 2 you smell, 1 you taste',
            icon: <Coffee className="h-4 w-4" />,
            color: '#9932CC'
          },
          {
            type: 'quote',
            title: 'Calming Reminder',
            description: '"You are braver than you believe, stronger than you seem." - A.A. Milne',
            icon: <BookOpen className="h-4 w-4" />,
            color: '#87CEEB'
          }
        ];
        break;

      case 'excited':
        recs = [
          {
            type: 'music',
            title: 'High Energy Hits',
            description: 'Songs to match your energetic mood',
            url: 'https://open.spotify.com/playlist/37i9dQZF1DX0XUsuxWHRQd',
            icon: <Music className="h-4 w-4" />,
            color: '#FF4500'
          },
          {
            type: 'activity',
            title: 'Channel That Energy',
            description: 'Start a creative project or go for a energetic walk',
            icon: <Coffee className="h-4 w-4" />,
            color: '#FFD700'
          },
          {
            type: 'quote',
            title: 'Motivation Quote',
            description: '"Energy and persistence conquer all things." - Benjamin Franklin',
            icon: <BookOpen className="h-4 w-4" />,
            color: '#32CD32'
          }
        ];
        break;

      default:
        recs = [
          {
            type: 'music',
            title: 'Chill Vibes',
            description: 'Relaxing background music',
            url: 'https://open.spotify.com/playlist/37i9dQZF1DWZd79rJ6a7lp',
            icon: <Music className="h-4 w-4" />,
            color: '#9932CC'
          },
          {
            type: 'activity',
            title: 'Mindful Moment',
            description: 'Take 3 deep breaths and notice how you feel',
            icon: <Coffee className="h-4 w-4" />,
            color: '#20B2AA'
          },
          {
            type: 'quote',
            title: 'Daily Wisdom',
            description: '"The present moment is the only time over which we have dominion." - Thích Nhất Hạnh',
            icon: <BookOpen className="h-4 w-4" />,
            color: '#87CEEB'
          }
        ];
    }

    setRecommendations(recs);
  };

  const openLink = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <Card className="bg-gradient-to-br from-violet-50 to-purple-50 dark:from-violet-950 dark:to-purple-950 border-violet-200 dark:border-violet-800">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-violet-700 dark:text-violet-300">
            <Coffee className="h-5 w-5" />
            Smart Recommendations
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setRefreshKey(prev => prev + 1)}
            className="text-xs"
          >
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {currentMood && (
          <div className="text-center mb-3">
            <Badge variant="outline" className="flex items-center gap-1 w-fit mx-auto">
              {moodEmoji} Based on your current mood
            </Badge>
          </div>
        )}

        {recommendations.map((rec, index) => (
          <div
            key={index}
            className="p-3 rounded-lg bg-white/50 dark:bg-gray-800/50 border border-white/30 dark:border-gray-600/30 hover:scale-102 transition-all duration-200"
          >
            <div className="flex items-start gap-3">
              <div 
                className="p-2 rounded-full"
                style={{ backgroundColor: `${rec.color}20` }}
              >
                <div style={{ color: rec.color }}>
                  {rec.icon}
                </div>
              </div>
              <div className="flex-1">
                <div className="font-medium text-sm flex items-center gap-2">
                  {rec.title}
                  {rec.url && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openLink(rec.url!)}
                      className="h-6 w-6 p-0"
                    >
                      <ExternalLink className="h-3 w-3" />
                    </Button>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {rec.description}
                </p>
                <Badge 
                  variant="secondary" 
                  className="mt-2 text-xs"
                  style={{ backgroundColor: `${rec.color}15`, color: rec.color }}
                >
                  {rec.type}
                </Badge>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};