import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Header } from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { User, Settings, Users, Heart, Calendar, Eye } from 'lucide-react';
import { ProfileModal } from '@/components/ProfileModal';
import { FeedbackModal } from '@/components/FeedbackModal';
import { DeemModal } from '@/components/DeemModal';
import { useNavigate } from 'react-router-dom';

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

  const API_BASE = import.meta.env.VITE_API_URL;

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchAll();
  }, [user, navigate]);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [profileRes, postsRes, statsRes] = await Promise.all([
        fetch(`${API_BASE}/profile/${user.id}`).then(r => r.json()),
        fetch(`${API_BASE}/posts/${user.id}`).then(r => r.json()),
        fetch(`${API_BASE}/stats/${user.id}`).then(r => r.json())
      ]);

      setProfile(profileRes);
      setPosts(postsRes.posts || []);
      setFollowing(statsRes.following || []);
      setFollowers(statsRes.followers || []);
      setFriendsCount(statsRes.following?.length || 0);
      setFollowersCount(statsRes.followers?.length || 0);
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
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
        {/* Profile Card */}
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
                  <Button variant="outline" onClick={() => setShowEditProfile(true)}>
                    <Settings className="h-4 w-4 mr-2" /> Edit Profile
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

                {profile?.bio && <p className="text-muted-foreground">{profile.bio}</p>}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs Section */}
        <Tabs defaultValue="posts" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="posts"><Heart className="h-4 w-4" /> Posts</TabsTrigger>
            <TabsTrigger value="following"><Users className="h-4 w-4" /> Following</TabsTrigger>
            <TabsTrigger value="followers"><Users className="h-4 w-4" /> Followers</TabsTrigger>
            <TabsTrigger value="activity"><Calendar className="h-4 w-4" /> Activity</TabsTrigger>
          </TabsList>

          {/* Posts Tab */}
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
                        <Badge variant="secondary" style={{ backgroundColor: `${post.mood_color}20`, color: post.mood_color }}>
                          Mood
                        </Badge>
                      </div>
                      <p className="text-sm mb-3 line-clamp-3">{post.content}</p>
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-muted-foreground">{formatDate(post.created_at)}</p>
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
        </Tabs>
      </main>

      <ProfileModal open={showEditProfile} onClose={() => setShowEditProfile(false)} />
      <FeedbackModal postId={selectedFeedbackPost} open={!!selectedFeedbackPost} onClose={() => setSelectedFeedbackPost(null)} />
      <DeemModal postId={selectedDeemPost} open={!!selectedDeemPost} onClose={() => setSelectedDeemPost(null)} />
    </div>
  );
}
