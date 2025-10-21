import { useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { Header } from '@/components/Header';
import { MoodStreaks } from '@/components/MoodStreaks';
import { MoodTimeline } from '@/components/MoodTimeline';
import { MoodBadges } from '@/components/MoodBadges';
import { FriendSuggestions } from '@/components/FriendSuggestions';
import { FriendRequests } from '@/components/FriendRequests';
import { AnonymousLiveChatPreview } from '@/components/AnonymousLiveChatPreview';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Heart, Sparkles, Plus, Users, TrendingUp } from 'lucide-react';

export default function Dashboard() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login');
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-blue-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background text-foreground relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-10 animate-float">
          <Heart className="h-8 w-8 text-pink-300/60 dark:text-pink-400/60" fill="currentColor" />
        </div>
        <div className="absolute top-32 right-20 animate-float-delayed">
          <Sparkles className="h-6 w-6 text-purple-300/60 dark:text-purple-400/60" />
        </div>
        <div className="absolute bottom-20 left-32 animate-float">
          <Heart className="h-6 w-6 text-blue-300/60 dark:text-blue-400/60" fill="currentColor" />
        </div>
        <div className="absolute top-1/2 right-10 animate-float-delayed">
          <Sparkles className="h-10 w-10 text-pink-300/60 dark:text-pink-400/60" />
        </div>
        <div className="absolute bottom-32 right-1/3 animate-float">
          <Heart className="h-7 w-7 text-purple-300/60 dark:text-purple-400/60" fill="currentColor" />
        </div>
      </div>

      <Header />

      <main className="container mx-auto px-4 pt-24 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Sidebar */}
          <div className="space-y-4">
            <MoodStreaks />
            <MoodBadges />
            <FriendRequests />
            <FriendSuggestions />
          </div>

          {/* Main Content */}
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent mb-2">
                Welcome Back!
              </h1>
              <p className="text-muted-foreground text-base">
                Express your feelings • Connect with souls 💝
              </p>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate('/feed')}>
                <CardContent className="p-6 text-center">
                  <Plus className="h-8 w-8 mx-auto mb-2 text-primary" />
                  <h3 className="font-semibold mb-1">Share Mood</h3>
                  <p className="text-sm text-muted-foreground">Express how you're feeling</p>
                </CardContent>
              </Card>
              
              <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate('/profile')}>
                <CardContent className="p-6 text-center">
                  <Users className="h-8 w-8 mx-auto mb-2 text-primary" />
                  <h3 className="font-semibold mb-1">My Profile</h3>
                  <p className="text-sm text-muted-foreground">View your posts & stats</p>
                </CardContent>
              </Card>
              
              <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate('/feed')}>
                <CardContent className="p-6 text-center">
                  <TrendingUp className="h-8 w-8 mx-auto mb-2 text-primary" />
                  <h3 className="font-semibold mb-1">Feed</h3>
                  <p className="text-sm text-muted-foreground">See what friends are sharing</p>
                </CardContent>
              </Card>
            </div>

            {/* Navigation to Feed */}
            <div className="text-center">
              <Button 
                onClick={() => navigate('/feed')} 
                size="lg"
                className="bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90"
              >
                <Heart className="h-4 w-4 mr-2" fill="currentColor" />
                Go to Feed
              </Button>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-4">
            <MoodTimeline />
            <AnonymousLiveChatPreview />
          </div>
        </div>
      </main>
    </div>
  );
}