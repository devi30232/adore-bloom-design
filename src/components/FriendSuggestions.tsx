import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Users, UserPlus, User } from 'lucide-react';
import { toast } from 'sonner';

// Define TypeScript interfaces
interface ProfileData {
  id: number;
  user_id: string;
  display_name: string;
  avatar_url?: string;
  bio?: string;
}

export const FriendSuggestions = () => {
  const { user } = useAuth();
  const [suggestions, setSuggestions] = useState<ProfileData[]>([]);
  const [sentRequests, setSentRequests] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      fetchSuggestions();
      fetchSentRequests();
    }
  }, [user]);

  // ✅ Fetch friend suggestions from backend
  const fetchSuggestions = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const response = await fetch(`/api/friends/suggestions/${user.id}`);
      const data = await response.json();

      if (response.ok) {
        setSuggestions(data.suggestions || []);
      } else {
        toast.error(data.message || 'Failed to load suggestions');
      }
    } catch (err) {
      console.error('Error fetching suggestions:', err);
      toast.error('Failed to fetch friend suggestions');
    } finally {
      setLoading(false);
    }
  };

  // ✅ Fetch sent friend requests
  const fetchSentRequests = async () => {
    if (!user) return;
    try {
      const response = await fetch(`/api/friends/sent/${user.id}`);
      const data = await response.json();

      if (response.ok) {
        setSentRequests(data.sentRequests || []);
      }
    } catch (err) {
      console.error('Error fetching sent requests:', err);
    }
  };

  // ✅ Send a friend request
  const sendFriendRequest = async (targetUserId: string) => {
    if (!user) return;

    try {
      const response = await fetch('/api/friends/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requester_id: user.id,
          requested_id: targetUserId
        })
      });

      const data = await response.json();
      if (response.ok) {
        toast.success('Friend request sent!');
        setSentRequests(prev => [...prev, targetUserId]);
      } else {
        toast.error(data.message || 'Failed to send friend request');
      }
    } catch (err) {
      console.error('Error sending friend request:', err);
      toast.error('Failed to send friend request');
    }
  };

  // ✅ Loading state UI
  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center space-x-4">
                <div className="rounded-full bg-gray-300 h-12 w-12"></div>
                <div className="space-y-2 flex-1">
                  <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  // ✅ Main UI
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          People You May Know
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {suggestions.length === 0 ? (
          <div className="text-center py-4 text-muted-foreground">
            <Users className="h-8 w-8 mx-auto mb-2" />
            <p className="text-sm">No suggestions available</p>
          </div>
        ) : (
          suggestions.map(profile => (
            <div key={profile.id} className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={profile.avatar_url} alt={profile.display_name} />
                  <AvatarFallback>
                    <User className="h-5 w-5" />
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium text-sm">{profile.display_name || 'Anonymous'}</p>
                  {profile.bio && (
                    <p className="text-xs text-muted-foreground truncate max-w-[150px]">
                      {profile.bio}
                    </p>
                  )}
                </div>
              </div>
              <Button
                size="sm"
                variant={sentRequests.includes(profile.user_id) ? "secondary" : "outline"}
                onClick={() => sendFriendRequest(profile.user_id)}
                disabled={sentRequests.includes(profile.user_id)}
                className="flex items-center gap-1"
              >
                <UserPlus className="h-3 w-3" />
                {sentRequests.includes(profile.user_id) ? 'Sent' : 'Add'}
              </Button>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
};
