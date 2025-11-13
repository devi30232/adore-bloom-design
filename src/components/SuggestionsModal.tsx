import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { User, UserPlus, Heart, Sparkles, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';

interface SuggestionsModalProps {
  open: boolean;
  onClose: () => void;
}

interface UserProfile {
  id: string;
  display_name: string;
  avatar_url: string;
  bio: string;
}

export const SuggestionsModal = ({ open, onClose }: SuggestionsModalProps) => {
  const { user } = useAuth(); // assumes your frontend already has logged-in user info
  const [suggestions, setSuggestions] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [sentRequests, setSentRequests] = useState<string[]>([]);

  useEffect(() => {
    if (open && user) {
      fetchSuggestions();
      fetchSentRequests();
    }
  }, [open, user]);

  // ✅ Fetch suggestions from your backend
  const fetchSuggestions = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const res = await fetch(`/api/users/suggestions/${user.id}`);
      const data = await res.json();
      if (data.success) setSuggestions(data.users);
    } catch (err) {
      console.error('Error fetching suggestions:', err);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Fetch friend requests that the user already sent
  const fetchSentRequests = async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/friends/requests/sent/${user.id}`);
      const data = await res.json();
      if (data.success) setSentRequests(data.sentRequests);
    } catch (err) {
      console.error('Error fetching sent requests:', err);
    }
  };

  // ✅ Send a friend request
  const sendFriendRequest = async (targetUserId: string) => {
    if (!user) return;
    try {
      const res = await fetch('/api/friends/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requester_id: user.id,
          requested_id: targetUserId
        })
      });

      const data = await res.json();
      if (data.success) {
        toast.success('Friend request sent!');
        setSentRequests(prev => [...prev, targetUserId]);
      } else {
        toast.error(data.message || 'Failed to send friend request');
      }
    } catch (err) {
      console.error('Error sending friend request:', err);
      toast.error('Error sending friend request');
    }
  };

  const suggestionCategories = [
    {
      title: 'Active Mood Sharers',
      icon: <Heart className="h-4 w-4 text-red-500" />,
      description: 'People who regularly share their feelings'
    },
    {
      title: 'Positive Vibes',
      icon: <Sparkles className="h-4 w-4 text-yellow-500" />,
      description: 'Users spreading positivity'
    },
    {
      title: 'Trending Supporters',
      icon: <TrendingUp className="h-4 w-4 text-blue-500" />,
      description: 'Most supportive community members'
    }
  ];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5" />
            People You Might Connect With
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Categories */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {suggestionCategories.map((category, index) => (
              <div key={index} className="p-3 border rounded-lg bg-card text-center">
                <div className="flex justify-center mb-2">{category.icon}</div>
                <h4 className="font-medium text-sm mb-1">{category.title}</h4>
                <p className="text-xs text-muted-foreground">{category.description}</p>
              </div>
            ))}
          </div>

          {/* User Suggestions */}
          <div className="space-y-3">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="flex items-center gap-3 p-4 border rounded-lg">
                      <div className="h-12 w-12 bg-gray-200 rounded-full"></div>
                      <div className="flex-1">
                        <div className="h-4 bg-gray-200 rounded mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {suggestions.map(profile => (
                  <div
                    key={profile.id}
                    className="flex items-center justify-between p-4 border rounded-lg bg-card hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={profile.avatar_url} />
                        <AvatarFallback>
                          <User className="h-6 w-6" />
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-medium text-sm">{profile.display_name || 'Anonymous'}</p>
                          <Badge variant="secondary" className="text-xs">
                            New
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-1">
                          {profile.bio || 'Spreading positive vibes'}
                        </p>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant={sentRequests.includes(profile.id) ? 'secondary' : 'outline'}
                      onClick={() => sendFriendRequest(profile.id)}
                      disabled={sentRequests.includes(profile.id)}
                      className="ml-2"
                    >
                      <UserPlus className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Refresh Button */}
          <div className="flex justify-center">
            <Button variant="outline" onClick={fetchSuggestions} disabled={loading}>
              <Sparkles className="h-4 w-4 mr-2" />
              {loading ? 'Loading...' : 'Refresh Suggestions'}
            </Button>
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <Button onClick={onClose}>Close</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
