import { useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { Header } from '@/components/Header';
import { MoodPost } from '@/components/MoodPost';
import { MoodFeed } from '@/components/MoodFeed';
import { Heart, Sparkles } from 'lucide-react';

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
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-blue-100 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-10 animate-float">
          <Heart className="h-8 w-8 text-pink-300/60" fill="currentColor" />
        </div>
        <div className="absolute top-32 right-20 animate-float-delayed">
          <Sparkles className="h-6 w-6 text-purple-300/60" />
        </div>
        <div className="absolute bottom-20 left-32 animate-float">
          <Heart className="h-6 w-6 text-blue-300/60" fill="currentColor" />
        </div>
        <div className="absolute top-1/2 right-10 animate-float-delayed">
          <Sparkles className="h-10 w-10 text-pink-300/60" />
        </div>
        <div className="absolute bottom-32 right-1/3 animate-float">
          <Heart className="h-7 w-7 text-purple-300/60" fill="currentColor" />
        </div>
      </div>

      <Header />

      <main className="container mx-auto px-4 pt-20 pb-8">
        <div className="max-w-2xl mx-auto space-y-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-2">
              Welcome to ADMIREE
            </h1>
            <p className="text-muted-foreground">
              Share your mood and connect with others 🌈
            </p>
          </div>

          <MoodPost />
          <MoodFeed />
        </div>
      </main>
    </div>
  );
}