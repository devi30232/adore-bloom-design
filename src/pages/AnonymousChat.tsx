import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Header } from '@/components/Header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MessageCircle, Users, Send, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

interface ChatMessage {
  id: string;
  content: string;
  emoji: string;
  created_at: string;
  anonymous_id: string;
}

interface OnlineUser {
  user_id: string;
  online_at: string;
}

export default function AnonymousChat() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [selectedEmoji, setSelectedEmoji] = useState('😊');
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const [anonymousId] = useState(() => `anon_${Math.random().toString(36).substr(2, 9)}`);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const channelRef = useRef<any>(null);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (!user) return;

    // Set up presence channel
    const presenceChannel = supabase.channel('anonymous-chat-presence');
    channelRef.current = presenceChannel;

    presenceChannel
      .on('presence', { event: 'sync' }, () => {
        const state = presenceChannel.presenceState();
        setOnlineUsers(Object.keys(state));
      })
      .on('presence', { event: 'join' }, ({ key, newPresences }) => {
        console.log('User joined:', key);
      })
      .on('presence', { event: 'leave' }, ({ key, leftPresences }) => {
        console.log('User left:', key);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await presenceChannel.track({
            user_id: anonymousId,
            online_at: new Date().toISOString(),
          });
        }
      });

    // Set up realtime subscription for messages
    const messageChannel = supabase
      .channel('anonymous-chat-messages')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'anonymous_mood_posts',
          filter: 'room_name=eq.Live Chat'
        },
        (payload) => {
          const newMsg = payload.new as any;
          setMessages(prev => [...prev, {
            id: newMsg.id,
            content: newMsg.content,
            emoji: newMsg.emoji,
            created_at: newMsg.created_at,
            anonymous_id: newMsg.mood_color // Using mood_color to store anonymous_id
          }]);
          scrollToBottom();
        }
      )
      .subscribe();

    // Fetch initial messages
    fetchMessages();

    return () => {
      supabase.removeChannel(presenceChannel);
      supabase.removeChannel(messageChannel);
    };
  }, [user, anonymousId]);

  const fetchMessages = async () => {
    const { data, error } = await supabase
      .from('anonymous_mood_posts')
      .select('*')
      .eq('room_name', 'Live Chat')
      .order('created_at', { ascending: true })
      .limit(50);

    if (data) {
      setMessages(data.map(msg => ({
        id: msg.id,
        content: msg.content,
        emoji: msg.emoji,
        created_at: msg.created_at,
        anonymous_id: msg.mood_color
      })));
      setTimeout(scrollToBottom, 100);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !user) return;

    const { error } = await supabase
      .from('anonymous_mood_posts')
      .insert({
        content: newMessage,
        emoji: selectedEmoji,
        mood_color: anonymousId,
        room_name: 'Live Chat'
      });

    if (error) {
      toast.error('Failed to send message');
    } else {
      setNewMessage('');
    }
  };

  const quickEmojis = ['😊', '😢', '😰', '🙏', '❤️', '💪', '🌟', '🫂'];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-blue-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 pt-24 pb-8">
        <div className="max-w-4xl mx-auto">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/dashboard')}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>

          <Card className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950 dark:to-purple-950 border-indigo-200 dark:border-indigo-800">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300">
                  <MessageCircle className="h-6 w-6" />
                  Anonymous Live Chat
                </div>
                <div className="flex items-center gap-2 text-sm font-normal">
                  <Users className="h-4 w-4 text-green-500" />
                  <span className="text-muted-foreground">{onlineUsers.length} online</span>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* Messages area */}
              <div className="bg-white dark:bg-gray-900 rounded-lg p-4 h-[500px] overflow-y-auto mb-4 space-y-3">
                {messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                    <MessageCircle className="h-12 w-12 mb-2" />
                    <p>No messages yet. Start the conversation!</p>
                  </div>
                ) : (
                  messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.anonymous_id === anonymousId ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[70%] rounded-lg p-3 ${
                          msg.anonymous_id === anonymousId
                            ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white'
                            : 'bg-gray-100 dark:bg-gray-800'
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          <span className="text-xl">{msg.emoji}</span>
                          <div className="flex-1">
                            <p className="text-sm">{msg.content}</p>
                            <div className={`text-xs mt-1 ${
                              msg.anonymous_id === anonymousId 
                                ? 'text-white/70' 
                                : 'text-muted-foreground'
                            }`}>
                              {new Date(msg.created_at).toLocaleTimeString()}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input area */}
              <div className="space-y-3">
                <div className="flex gap-1 justify-center">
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
                
                <div className="flex gap-2">
                  <Input
                    placeholder="Type your anonymous message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                    className="flex-1"
                  />
                  <Button 
                    onClick={sendMessage}
                    disabled={!newMessage.trim()}
                    className="bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <p className="text-xs text-muted-foreground text-center mt-3">
                All messages are anonymous. Be kind and supportive 💜
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
