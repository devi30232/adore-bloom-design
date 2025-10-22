import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Heart, MessageCircle, User, Eye, MoreHorizontal } from 'lucide-react';
import { toast } from 'sonner';
import { DeemModal } from './DeemModal';
import { FeedbackModal } from './FeedbackModal';

interface MoodPost {
  id: string;
  content: string;
  emoji: string;
  mood_color: string;
  created_at: string;
  user_id: string;
  profiles?: {
    display_name: string;
    avatar_url: string;
  } | null;
}

interface Reaction {
  id: string;
  emoji: string;
  user_id: string;
}

const supportEmojis = ['❤️', '🫂', '👏', '🌟', '💪', '🙏', '✨', '🔥'];

export const MoodFeed = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState<MoodPost[]>([]);
  const [reactions, setReactions] = useState<{ [key: string]: Reaction[] }>({});
  const [loading, setLoading] = useState(true);
  const [selectedPost, setSelectedPost] = useState<string | null>(null);
  const [feedbackPost, setFeedbackPost] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      fetchPosts();
      fetchReactions();
    }
  }, [user]);

  const fetchPosts = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    // Fetch posts with RLS handling visibility automatically (avoid profile join blocking results)
    const { data: postData, error: postsError } = await supabase
      .from('mood_posts')
      .select('id, content, emoji, mood_color, created_at, user_id')
      .order('created_at', { ascending: false })
      .limit(20);

    if (postsError) {
      console.error('Error fetching posts:', postsError);
      setLoading(false);
      return;
    }

    // Map profiles separately to ensure public posts are visible even if profile is private
    const userIds = Array.from(new Set((postData || []).map(p => p.user_id)));
    let profileMap: Record<string, { display_name: string; avatar_url: string } | null> = {};
    if (userIds.length > 0) {
      const { data: profileData } = await supabase
        .from('profiles')
        .select('user_id, display_name, avatar_url')
        .in('user_id', userIds);

      profileMap = (profileData || []).reduce((acc, p) => {
        acc[p.user_id] = { display_name: p.display_name, avatar_url: p.avatar_url };
        return acc;
      }, {} as Record<string, { display_name: string; avatar_url: string } | null>);
    }

    const merged = (postData || []).map(p => ({
      ...p,
      profiles: profileMap[p.user_id] || null,
    })) as MoodPost[];

    const filtered = (merged || []).filter(p => p.user_id !== user?.id);
    setPosts(filtered);
    setLoading(false);
  };

  const fetchReactions = async () => {
    const { data } = await supabase
      .from('reactions')
      .select('*');

    if (data) {
      const reactionsByPost = data.reduce((acc, reaction) => {
        if (!acc[reaction.mood_post_id]) {
          acc[reaction.mood_post_id] = [];
        }
        acc[reaction.mood_post_id].push(reaction);
        return acc;
      }, {} as { [key: string]: Reaction[] });
      
      setReactions(reactionsByPost);
    }
  };

  const addReaction = async (postId: string, emoji: string) => {
    if (!user) return;

    // Check if user already reacted to this post
    const existingReaction = reactions[postId]?.find(r => r.user_id === user.id);
    
    if (existingReaction) {
      // Update existing reaction
      const { error } = await supabase
        .from('reactions')
        .update({ emoji })
        .eq('id', existingReaction.id);
        
      if (!error) {
        fetchReactions();
      }
    } else {
      // Add new reaction
      const { error } = await supabase
        .from('reactions')
        .insert({
          user_id: user.id,
          mood_post_id: postId,
          emoji
        });
        
      if (!error) {
        fetchReactions();
      }
    }
  };

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    return `${Math.floor(diffInHours / 24)}d ago`;
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="animate-pulse bg-white/50">
            <CardContent className="p-6">
              <div className="h-20 bg-gray-200/50 rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        {posts.map((post) => {
          const postReactions = reactions[post.id] || [];
          const userReaction = postReactions.find(r => r.user_id === user?.id);
          
          return (
            <Card 
              key={post.id} 
              className="bg-white/90 backdrop-blur-md border-white/30 shadow-lg hover:shadow-xl transition-all duration-300"
              style={{ 
                borderLeft: `4px solid ${post.mood_color}`,
                background: `linear-gradient(135deg, rgba(255,255,255,0.9), ${post.mood_color}15)`
              }}
            >
              <CardContent className="p-6">
                <div className="flex items-start gap-4 mb-4">
                  <Avatar className="h-12 w-12 border-2 border-white/50 shadow-md">
                    <AvatarImage src={post.profiles?.avatar_url} alt="User" />
                    <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-white">
                      <User className="h-6 w-6" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-gray-900">
                          {post.profiles?.display_name || 'Anonymous'}
                        </span>
                        <span className="text-xs text-gray-500">•</span>
                        <span className="text-gray-500 text-xs">{getTimeAgo(post.created_at)}</span>
                      </div>
                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="mb-4 ml-16">
                  <div className="flex items-center gap-3 mb-2">
                    <span 
                      className="text-3xl p-2 rounded-full"
                      style={{ backgroundColor: `${post.mood_color}20` }}
                    >
                      {post.emoji}
                    </span>
                    <p className="text-lg text-gray-800 font-medium flex-1">{post.content}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    {supportEmojis.map((emoji) => (
                      <Button
                        key={emoji}
                        variant="ghost"
                        size="sm"
                        onClick={() => addReaction(post.id, emoji)}
                        className={`text-xl hover:scale-110 transition-transform ${
                          userReaction?.emoji === emoji ? 'bg-primary/20' : ''
                        }`}
                      >
                        {emoji}
                      </Button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    {post.user_id === user?.id && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setFeedbackPost(post.id)}
                        className="text-xs"
                      >
                        <Eye className="h-3 w-3 mr-1" />
                        View Deems
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedPost(post.id)}
                      className="text-xs"
                    >
                      <MessageCircle className="h-3 w-3 mr-1" />
                      {`Deem ${post.profiles?.display_name?.split(' ')[0] || ''}`}
                    </Button>
                  </div>
                </div>

                {postReactions.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-gray-200/50">
                    <div className="flex items-center gap-1 text-sm text-gray-600">
                      {Object.entries(
                        postReactions.reduce((acc, reaction) => {
                          acc[reaction.emoji] = (acc[reaction.emoji] || 0) + 1;
                          return acc;
                        }, {} as { [key: string]: number })
                      ).map(([emoji, count]) => (
                        <span key={emoji} className="bg-gray-100/50 px-2 py-1 rounded-full">
                          {emoji} {count}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <DeemModal
        postId={selectedPost}
        open={!!selectedPost}
        onClose={() => setSelectedPost(null)}
      />

      <FeedbackModal
        postId={feedbackPost}
        open={!!feedbackPost}
        onClose={() => setFeedbackPost(null)}
      />
    </>
  );
};