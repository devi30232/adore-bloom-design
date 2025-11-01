import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { UserCheck, UserX, User, Inbox } from 'lucide-react';
import { toast } from 'sonner';

interface FriendRequest {
  id: string;
  requester_id: string;
  requested_id: string;
  status: 'pending' | 'accepted' | 'declined';
  created_at: string;
  requester?: {
    user_id: string;
    display_name: string;
    avatar_url: string;
    bio: string;
  } | null;
}

export const FriendRequests = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      fetchRequests();
      
      // Subscribe to real-time updates
      const channel = supabase
        .channel('friend_requests_changes')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'friend_requests',
            filter: `requested_id=eq.${user.id}`
          },
          () => {
            fetchRequests();
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [user]);

  const fetchRequests = async () => {
    if (!user) return;

    setLoading(true);
    // Fetch pending requests without FK joins (no DB FK defined). We'll enrich with profiles manually.
    const { data: reqs, error } = await supabase
      .from('friend_requests')
      .select('id, requester_id, requested_id, status, created_at')
      .eq('requested_id', user.id)
      .eq('status', 'pending')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching friend requests:', error);
      setLoading(false);
      return;
    }

    const requesterIds = Array.from(new Set((reqs || []).map(r => r.requester_id)));
    let profileMap: Record<string, { user_id: string; display_name: string; avatar_url: string; bio: string } | null> = {};
    if (requesterIds.length > 0) {
      const { data: profilesData } = await supabase
        .from('profiles')
        .select('user_id, display_name, avatar_url, bio')
        .in('user_id', requesterIds);
      profileMap = (profilesData || []).reduce((acc, p) => {
        acc[p.user_id] = p as any;
        return acc;
      }, {} as Record<string, any>);
    }

    const withProfiles = (reqs || []).map(r => ({
      ...r,
      requester: profileMap[r.requester_id] || null,
    })) as any;

    setRequests(withProfiles);
    setLoading(false);
  };

  const acceptRequest = async (requestId: string, requesterId: string) => {
    if (!user) return;

    try {
      // Update request status
      const { error: updateError } = await supabase
        .from('friend_requests')
        .update({ status: 'accepted' })
        .eq('id', requestId);

      if (updateError) throw updateError;

      // Create friendship (bidirectional). Allow either side to insert; ignore duplicate errors
      const { error: friendshipError } = await supabase
        .from('friendships')
        .insert([
          { user_id: user.id, friend_id: requesterId },
          { user_id: requesterId, friend_id: user.id }
        ]);

      if (friendshipError) {
        const code = (friendshipError as any)?.code;
        const msg = String((friendshipError as any)?.message || '').toLowerCase();
        if (code !== '23505' && !msg.includes('duplicate')) {
          throw friendshipError;
        }
      }

      toast.success('Friend request accepted!');
      fetchRequests();
    } catch (error) {
      console.error('Error accepting friend request:', error);
      toast.error('Failed to accept friend request');
    }
  };

  const declineRequest = async (requestId: string) => {
    try {
      const { error } = await supabase
        .from('friend_requests')
        .update({ status: 'declined' })
        .eq('id', requestId);

      if (error) throw error;

      toast.success('Friend request declined');
      fetchRequests();
    } catch (error) {
      console.error('Error declining friend request:', error);
      toast.error('Failed to decline friend request');
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            {[...Array(2)].map((_, i) => (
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

  if (requests.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <Inbox className="h-5 w-5" />
          Friend Requests
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {requests.map((request) => (
          <div key={request.id} className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Avatar className="h-10 w-10">
                <AvatarImage src={request.requester?.avatar_url} alt={request.requester?.display_name} />
                <AvatarFallback>
                  <User className="h-5 w-5" />
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium text-sm">
                  {request.requester?.display_name || 'Anonymous'}
                </p>
                {request.requester?.bio && (
                  <p className="text-xs text-muted-foreground truncate max-w-[150px]">
                    {request.requester.bio}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="default"
                onClick={() => acceptRequest(request.id, request.requester_id)}
                className="flex items-center gap-1"
              >
                <UserCheck className="h-3 w-3" />
                Accept
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => declineRequest(request.id)}
                className="flex items-center gap-1"
              >
                <UserX className="h-3 w-3" />
                Decline
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};
