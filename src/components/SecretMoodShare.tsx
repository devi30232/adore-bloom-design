import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Gift, Heart, Send, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

interface SecretShare {
  id: string;
  content: string;
  emoji: string;
  kind_response?: string;
  created_at: string;
  is_responded: boolean;
}

export const SecretMoodShare = () => {
  const { user } = useAuth();
  const [myShares, setMyShares] = useState<SecretShare[]>([]);
  const [receivedShares, setReceivedShares] = useState<SecretShare[]>([]);
  const [newShare, setNewShare] = useState('');
  const [selectedEmoji, setSelectedEmoji] = useState('💝');
  const [responseText, setResponseText] = useState('');
  const [respondingTo, setRespondingTo] = useState<string | null>(null);
  const sb = supabase as any;

  useEffect(() => {
    if (user) {
      fetchMyShares();
      fetchReceivedShares();
    }
  }, [user]);

  const fetchMyShares = async () => {
    if (!user) return;

    const { data } = await sb
      .from('secret_mood_shares')
      .select('*')
      .eq('sender_id', user.id)
      .order('created_at', { ascending: false })
      .limit(5);

    if (data) {
      setMyShares(data);
    }
  };

  const fetchReceivedShares = async () => {
    if (!user) return;

    const { data } = await sb
      .from('secret_mood_shares')
      .select('*')
      .eq('recipient_id', user.id)
      .order('created_at', { ascending: false })
      .limit(5);

    if (data) {
      setReceivedShares(data);
    }
  };

  const sendSecretShare = async () => {
    if (!user || !newShare.trim()) return;

    // Get random user to send to
    const { data: profiles } = await supabase
      .from('profiles')
      .select('user_id')
      .neq('user_id', user.id)
      .limit(50);

    if (!profiles || profiles.length === 0) {
      toast.error('No users available to share with');
      return;
    }

    const randomProfile = profiles[Math.floor(Math.random() * profiles.length)];

    const { error } = await sb
      .from('secret_mood_shares')
      .insert({
        sender_id: user.id,
        recipient_id: randomProfile.user_id,
        content: newShare,
        emoji: selectedEmoji,
        is_responded: false
      });

    if (error) {
      toast.error('Failed to send secret share');
    } else {
      toast.success('Secret mood sent to a random person! 🎁');
      setNewShare('');
      fetchMyShares();
    }
  };

  const sendKindResponse = async (shareId: string) => {
    if (!responseText.trim()) return;

    const { error } = await sb
      .from('secret_mood_shares')
      .update({
        kind_response: responseText,
        is_responded: true
      })
      .eq('id', shareId);

    if (error) {
      toast.error('Failed to send response');
    } else {
      toast.success('Kind response sent! 💝');
      setResponseText('');
      setRespondingTo(null);
      fetchReceivedShares();
    }
  };

  const quickEmojis = ['💝', '🤗', '✨', '🌟', '💫', '🎁', '💖', '🌈'];
  const kindnessPrompts = [
    "You're not alone in feeling this way 🤗",
    "Sending you positive vibes ✨",
    "Your feelings are valid 💝",
    "Tomorrow is a new day 🌅",
    "You're stronger than you know 💪"
  ];

  return (
    <Card className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950 dark:to-orange-950 border-amber-200 dark:border-amber-800">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-amber-700 dark:text-amber-300">
          <Gift className="h-5 w-5" />
          Secret Mood Share
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Send Secret Share */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium">Send Anonymous Mood</h4>
          <Textarea
            placeholder="Share your feelings anonymously with a stranger..."
            value={newShare}
            onChange={(e) => setNewShare(e.target.value)}
            className="min-h-[80px]"
          />
          <div className="flex items-center justify-between">
            <div className="flex gap-1">
              {quickEmojis.map(emoji => (
                <Button
                  key={emoji}
                  variant="ghost"
                  size="sm"
                  className={`text-lg ${selectedEmoji === emoji ? 'bg-primary/20' : ''}`}
                  onClick={() => setSelectedEmoji(emoji)}
                >
                  {emoji}
                </Button>
              ))}
            </div>
            <Button onClick={sendSecretShare} disabled={!newShare.trim()} size="sm">
              <Send className="h-3 w-3 mr-1" />
              Send
            </Button>
          </div>
        </div>

        {/* Received Secret Shares */}
        {receivedShares.length > 0 && (
          <div className="space-y-3">
            <h4 className="text-sm font-medium">Received Secret Moods</h4>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {receivedShares.map((share) => (
                <div
                  key={share.id}
                  className="p-3 rounded-lg bg-white/50 dark:bg-gray-800/50 border border-white/30 dark:border-gray-600/30"
                >
                  <div className="flex items-start gap-2 mb-2">
                    <span className="text-lg">{share.emoji}</span>
                    <div className="flex-1">
                      <p className="text-sm">{share.content}</p>
                      <div className="text-xs text-muted-foreground">
                        {new Date(share.created_at).toLocaleString()}
                      </div>
                    </div>
                  </div>
                  
                  {!share.is_responded && (
                    <div className="space-y-2">
                      {respondingTo === share.id ? (
                        <div className="space-y-2">
                          <Textarea
                            placeholder="Send a kind response..."
                            value={responseText}
                            onChange={(e) => setResponseText(e.target.value)}
                            className="min-h-[60px] text-sm"
                          />
                          <div className="flex gap-1 flex-wrap">
                            {kindnessPrompts.map((prompt, index) => (
                              <Button
                                key={index}
                                variant="outline"
                                size="sm"
                                className="text-xs h-6"
                                onClick={() => setResponseText(prompt)}
                              >
                                {prompt}
                              </Button>
                            ))}
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => sendKindResponse(share.id)}
                              disabled={!responseText.trim()}
                            >
                              <Heart className="h-3 w-3 mr-1" />
                              Send Love
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setRespondingTo(null)}
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setRespondingTo(share.id)}
                          className="w-full"
                        >
                          <Sparkles className="h-3 w-3 mr-1" />
                          Send Kindness
                        </Button>
                      )}
                    </div>
                  )}
                  
                  {share.is_responded && (
                    <Badge variant="secondary" className="text-xs">
                      Responded with kindness ✨
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* My Secret Shares Status */}
        {myShares.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium">My Secret Shares</h4>
            <div className="text-xs text-muted-foreground">
              Sent: {myShares.length} | Received responses: {myShares.filter(s => s.is_responded).length}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};