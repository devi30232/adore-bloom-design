import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Header } from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { User, Settings, Users, Heart, Calendar } from 'lucide-react';
import { ProfileModal } from '@/components/ProfileModal';
import { FeedbackModal } from '@/components/FeedbackModal';
import { DeemModal } from '@/components/DeemModal';
import { useNavigate } from 'react-router-dom';
import { Eye } from 'lucide-react';

interface Profile {
  display_name: string;
  bio: string;
  avatar_url: string;
}

interface MoodPost {
  id: string;
  content: string;
  emoji: string;
  mood_color: string;
  created_at: string;
}

interface UserSummary {
  user_id: string;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
}

interface Following {
  id: string;
  friend_id: string;
  profiles: {
    display_name: string | null;
    avatar_url: string | null;
    bio: string | null;
  } | null;
}

export default function Profile() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [posts, setPosts] = useState<MoodPost[]>([]);
  const [friendsCount, setFriendsCount] = useState(0);
  const [followersCount, setFollowersCount] = useState(0);
  const [following, setFollowing] = useState<Following[]>([]);
  const [followers, setFollowers] = useState<Following[]>([]);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedFeedbackPost, setSelectedFeedbackPost] = useState<string | null>(null);
  const [selectedDeemPost, setSelectedDeemPost] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchProfile();
    fetchPosts();
    fetchStats();
  }, [user, navigate]);

  const fetchProfile = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('profiles')
      .select('display_name, bio, avatar_url')
      .eq('user_id', user.id)
      .single();

    if (data) {
      setProfile(data);
    }
  };

  const fetchPosts = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('mood_posts')
      .select('id, content, emoji, mood_color, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (data) {
      setPosts(data);
    }
  };

  const fetchStats = async () => {
    if (!user) return;

    // Following (who I follow)
    const { data: followingRows } = await supabase
      .from('friendships')
      .select('id, friend_id')
      .eq('user_id', user.id);

    const followingIds = (followingRows || []).map(f => f.friend_id);
    let followingProfilesMap: Record<string, { display_name: string | null; avatar_url: string | null; bio: string | null }> = {};
    if (followingIds.length > 0) {
      const { data: followingProfiles } = await supabase
        .from('profiles')
        .select('user_id, display_name, avatar_url, bio')
        .in('user_id', followingIds);
      followingProfilesMap = (followingProfiles || []).reduce((acc, p) => {
        acc[p.user_id] = { display_name: p.display_name, avatar_url: p.avatar_url, bio: p.bio };
        return acc;
      }, {} as Record<string, any>);
    }
    const followingCombined = (followingRows || []).map((f: any) => ({
      id: f.id,
      friend_id: f.friend_id,
      profiles: followingProfilesMap[f.friend_id] || null,
    })) as any;

    // Followers (who follows me)
    const { data: followersRows } = await supabase
      .from('friendships')
      .select('id, user_id')
      .eq('friend_id', user.id);

    const followerIds = (followersRows || []).map(fr => fr.user_id);
    let followersProfilesMap: Record<string, { display_name: string | null; avatar_url: string | null; bio: string | null }> = {};
    if (followerIds.length > 0) {
      const { data: followersProfiles } = await supabase
        .from('profiles')
        .select('user_id, display_name, avatar_url, bio')
        .in('user_id', followerIds);
      followersProfilesMap = (followersProfiles || []).reduce((acc, p) => {
        acc[p.user_id] = { display_name: p.display_name, avatar_url: p.avatar_url, bio: p.bio };
        return acc;
      }, {} as Record<string, any>);
    }
    const followersCombined = (followersRows || []).map((fr: any) => ({
      id: fr.id,
      friend_id: fr.user_id,
      profiles: followersProfilesMap[fr.user_id] || null,
    })) as any;

    setFollowing(followingCombined);
    setFollowers(followersCombined);
    setFriendsCount(followingCombined.length);
    setFollowersCount(followersCombined.length);
    setLoading(false);
  };
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 pt-24 pb-8 max-w-4xl">
          <div className="animate-pulse space-y-6">
            <div className="h-32 bg-muted rounded-lg"></div>
            <div className="h-48 bg-muted rounded-lg"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      
      <main className="container mx-auto px-4 pt-24 pb-8 max-w-4xl">
        {/* Profile Header */}
        <Card className="mb-8">
          <CardContent className="p-8">
            <div className="flex flex-col md:flex-row gap-6">
              <Avatar className="w-32 h-32 mx-auto md:mx-0">
                <AvatarImage src={profile?.avatar_url || ""} alt="Profile" />
                <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-white text-4xl">
                  <User className="h-16 w-16" />
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1 text-center md:text-left">
                <div className="flex flex-col md:flex-row md:items-center gap-4 mb-4">
                  <h1 className="text-2xl font-bold">
                    {profile?.display_name || 'Anonymous User'}
                  </h1>
                  <Button 
                    variant="outline" 
                    onClick={() => setShowEditProfile(true)}
                    className="w-fit mx-auto md:mx-0"
                  >
                    <Settings className="h-4 w-4 mr-2" />
                    Edit Profile
                  </Button>
                </div>
                
                {/* Stats */}
                <div className="flex justify-center md:justify-start gap-6 mb-4">
                  <div className="text-center">
                    <div className="font-bold text-lg">{posts.length}</div>
                    <div className="text-sm text-muted-foreground">Posts</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-lg">{followersCount}</div>
                    <div className="text-sm text-muted-foreground">Followers</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-lg">{friendsCount}</div>
                    <div className="text-sm text-muted-foreground">Following</div>
                  </div>
                </div>
                
                {profile?.bio && (
                  <p className="text-muted-foreground">{profile.bio}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Content Tabs */}
        <Tabs defaultValue="posts" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="posts" className="flex items-center gap-2">
              <Heart className="h-4 w-4" />
              Posts
            </TabsTrigger>
            <TabsTrigger value="following" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Following
            </TabsTrigger>
            <TabsTrigger value="followers" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Followers
            </TabsTrigger>
            <TabsTrigger value="activity" className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Activity
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="posts" className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {posts.length === 0 ? (
                <div className="col-span-full text-center py-12">
                  <Heart className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">No posts yet</p>
                </div>
              ) : (
                posts.map(post => (
                  <Card key={post.id} className="hover:shadow-md transition-shadow group">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-2xl">{post.emoji}</span>
                        <Badge 
                          variant="secondary" 
                          style={{ backgroundColor: `${post.mood_color}20`, color: post.mood_color }}
                        >
                          Mood
                        </Badge>
                      </div>
                      <p className="text-sm mb-3 line-clamp-3">{post.content}</p>
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-muted-foreground">
                          {formatDate(post.created_at)}
                        </p>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedFeedbackPost(post.id)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity text-xs"
                        >
                          <Eye className="h-3 w-3 mr-1" />
                          View Deems
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="following" className="mt-6">
            <div className="space-y-4">
              {following.length === 0 ? (
                <Card>
                  <CardContent className="p-6">
                    <div className="text-center text-muted-foreground">
                      <Users className="h-12 w-12 mx-auto mb-4" />
                      <p>Not following anyone yet</p>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                following.map(f => (
                  <Card key={f.id}>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-4">
                        <Avatar className="h-12 w-12">
                          <AvatarImage src={f.profiles?.avatar_url || ""} alt={f.profiles?.display_name || ""} />
                          <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-white">
                            <User className="h-6 w-6" />
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <h3 className="font-semibold">{f.profiles?.display_name || 'Anonymous'}</h3>
                          {f.profiles?.bio && (
                            <p className="text-sm text-muted-foreground line-clamp-1">{f.profiles.bio}</p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="followers" className="mt-6">
            <div className="space-y-4">
              {followers.length === 0 ? (
                <Card>
                  <CardContent className="p-6">
                    <div className="text-center text-muted-foreground">
                      <Users className="h-12 w-12 mx-auto mb-4" />
                      <p>No followers yet</p>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                followers.map(f => (
                  <Card key={f.id}>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-4">
                        <Avatar className="h-12 w-12">
                          <AvatarImage src={f.profiles?.avatar_url || ""} alt={f.profiles?.display_name || ""} />
                          <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-white">
                            <User className="h-6 w-6" />
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <h3 className="font-semibold">{f.profiles?.display_name || 'Anonymous'}</h3>
                          {f.profiles?.bio && (
                            <p className="text-sm text-muted-foreground line-clamp-1">{f.profiles.bio}</p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="activity" className="mt-6">
            <Card>
              <CardContent className="p-6">
                <div className="text-center text-muted-foreground">
                  <Calendar className="h-12 w-12 mx-auto mb-4" />
                  <p>Activity timeline coming soon</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      <ProfileModal 
        open={showEditProfile} 
        onClose={() => {
          setShowEditProfile(false);
          fetchProfile(); // Refresh profile data
        }} 
      />
      <FeedbackModal
        postId={selectedFeedbackPost}
        open={!!selectedFeedbackPost}
        onClose={() => setSelectedFeedbackPost(null)}
      />
      <DeemModal
        postId={selectedDeemPost}
        open={!!selectedDeemPost}
        onClose={() => setSelectedDeemPost(null)}
      />
    </div>
  );
}