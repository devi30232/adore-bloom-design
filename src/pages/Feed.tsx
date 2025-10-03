import { Header } from '@/components/Header';
import { MoodFeed } from '@/components/MoodFeed';
import { MoodPost } from '@/components/MoodPost';
import { DailyMoodChallenge } from '@/components/DailyMoodChallenge';
import { Heart } from 'lucide-react';

export default function Feed() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      
      <main className="container mx-auto px-4 pt-24 pb-8 max-w-2xl">
        <div className="space-y-6">
          {/* Post Creation */}
          <MoodPost />
          
          {/* Daily Challenge */}
          <DailyMoodChallenge />
          
          {/* Feed Header */}
          <div className="border-t border-border pt-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Heart className="h-5 w-5 text-primary" fill="currentColor" />
              Feed
            </h2>
          </div>
          
          {/* Mood Feed */}
          <MoodFeed />
        </div>
      </main>
    </div>
  );
}