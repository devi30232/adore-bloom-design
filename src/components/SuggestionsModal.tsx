import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { User, UserPlus, Heart, Sparkles, TrendingUp } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

interface SuggestionsModalProps {
  open: boolean;
  onClose: () => void;
}

interface UserProfile {
  id: string;
  user_id: string;
  display_name: string;
  avatar_url: string;
  bio: string;
}

export const SuggestionsModal = ({ open, onClose }: SuggestionsModalProps) => {
  const { user } = useAuth();
  const [suggestions, setSuggestions] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [sentRequests, setSentRequests] = useState<string[]>([]);

  useEffect(() => {
    if (open && user) {
      fetchSuggestions();
      fetchSentRequests();
    }
  }, [open, user]);

  const fetchSuggestions = async () => {
    if (!user) return;
    
    setLoading(true);
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .neq('user_id', user.id)
      .not('display_name', 'is', null)
      .limit(8);
    
    if (data) {
      setSuggestions(data as UserProfile[]);
    }
    setLoading(false);
  };

  const fetchSentRequests = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('friend_requests')
      .select('requested_id')
      .eq('requester_id', user.id)
      .eq('status', 'pending');

    if (data) {
      setSentRequests(data.map(req => req.requested_id));
    }
  };

  const sendFriendRequest = async (targetUserId: string) => {
    if (!user) return;

    try {
      // 1) If they already requested you, auto-accept and create friendship (Instagram-like mutual)
      const { data: reverseReq } = await supabase
        .from('friend_requests')
        .select('id, requester_id')
        .eq('requester_id', targetUserId)
        .eq('requested_id', user.id)
        .eq('status', 'pending')
        .maybeSingle();

      if (reverseReq?.id) {
        const { error: updateErr } = await supabase
          .from('friend_requests')
          .update({ status: 'accepted' })
          .eq('id', reverseReq.id);
        if (updateErr) throw updateErr;

        const { error: friendshipErr } = await supabase
          .from('friendships')
          .insert([
            { user_id: user.id, friend_id: targetUserId },
            { user_id: targetUserId, friend_id: user.id }
          ]);

        if (friendshipErr) {
          const code = (friendshipErr as any)?.code;
          const msg = String((friendshipErr as any)?.message || '').toLowerCase();
          if (code !== '23505' && !msg.includes('duplicate')) {
            throw friendshipErr;
          }
        }

        toast.success("You're now friends! ✨");
        setSentRequests(prev => [...prev, targetUserId]);
        return;
      }

      // 2) Avoid duplicates if we already sent
      const { data: existing } = await supabase
        .from('friend_requests')
        .select('id')
        .eq('requester_id', user.id)
        .eq('requested_id', targetUserId)
        .eq('status', 'pending')
        .maybeSingle();

      if (existing?.id) {
        toast.success('Friend request already sent');
        setSentRequests(prev => [...prev, targetUserId]);
        return;
      }

      // 3) Send new request
      const { error } = await supabase
        .from('friend_requests')
        .insert({
          requester_id: user.id,
          requested_id: targetUserId,
          status: 'pending'
        });

      if (error) {
        console.error('Error sending friend request:', error);
        toast.error('Failed to send friend request');
        return;
      }

      toast.success('Friend request sent!');
      setSentRequests(prev => [...prev, targetUserId]);
    } catch (error) {
      console.error('Error sending friend request:', error);
      toast.error('Failed to send friend request');
    }
  };

  const suggestionCategories = [
    {
      title: "Active Mood Sharers",
      icon: <Heart className="h-4 w-4 text-red-500" />,
      description: "People who regularly share their feelings"
    },
    {
      title: "Positive Vibes",
      icon: <Sparkles className="h-4 w-4 text-yellow-500" />,
      description: "Users spreading positivity"
    },
    {
      title: "Trending Supporters",
      icon: <TrendingUp className="h-4 w-4 text-blue-500" />,
      description: "Most supportive community members"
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
                <div className="flex justify-center mb-2">
                  {category.icon}
                </div>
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
                {suggestions.map((profile) => (
                  <div key={profile.id} className="flex items-center justify-between p-4 border rounded-lg bg-card hover:shadow-md transition-shadow">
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
                          <Badge variant="secondary" className="text-xs">New</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-1">
                          {profile.bio || "Spreading positive vibes"}
                        </p>
                      </div>
                    </div>
                    <Button 
                      size="sm" 
                      variant={sentRequests.includes(profile.user_id) ? "secondary" : "outline"}
                      onClick={() => sendFriendRequest(profile.user_id)}
                      disabled={sentRequests.includes(profile.user_id)}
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