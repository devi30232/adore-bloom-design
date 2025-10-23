import { Header } from '@/components/Header';
import { MoodPost } from '@/components/MoodPost';
import { DailyMoodChallenge } from '@/components/DailyMoodChallenge';
import { Heart } from 'lucide-react';

export default function ShareMood() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      
      <main className="container mx-auto px-4 pt-24 pb-8 max-w-2xl">
        <div className="space-y-6">
          <div className="text-center mb-6">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-2 flex items-center justify-center gap-2">
              <Heart className="h-8 w-8 text-primary" fill="currentColor" />
              Share Your Mood
            </h1>
            <p className="text-muted-foreground">Let the world know how you're feeling today</p>
          </div>
          
          {/* Post Creation */}
          <MoodPost />
          
          {/* Daily Challenge */}
          <DailyMoodChallenge />
        </div>
      </main>
    </div>
  );
}
