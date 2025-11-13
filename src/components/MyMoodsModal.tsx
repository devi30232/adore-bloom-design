import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Calendar, Heart, Trash2, Lock, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface MyMoodsModalProps {
  open: boolean;
  onClose: () => void;
}

interface MoodPost {
  id: number;
  content: string;
  emoji: string;
  mood_color: string;
  created_at: string;
  is_private: boolean;
}

const API_URL = import.meta.env.VITE_API_URL;

export const MyMoodsModal = ({ open, onClose }: MyMoodsModalProps) => {
  const { user } = useAuth();
  const [myMoods, setMyMoods] = useState<MoodPost[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open && user) {
      fetchMyMoods();
    }
  }, [open, user]);

  // ✅ Fetch moods from your backend
  const fetchMyMoods = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/mood/${user.id}`);
      const data = await response.json();
      if (data.success) {
        setMyMoods(data.moods);
      } else {
        toast.error('Failed to fetch moods');
      }
    } catch (err) {
      console.error('Error fetching moods:', err);
      toast.error('Server error while fetching moods');
    } finally {
      setLoading(false);
    }
  };

  // ✅ Delete mood from your backend
  const deleteMood = async (moodId: number) => {
    try {
      const response = await fetch(`${API_URL}/mood/delete/${moodId}`, {
        method: 'DELETE',
      });
      const data = await response.json();

      if (data.success) {
        toast.success('Mood deleted successfully');
        setMyMoods(myMoods.filter((m) => m.id !== moodId));
      } else {
        toast.error('Failed to delete mood');
      }
    } catch (err) {
      console.error('Error deleting mood:', err);
      toast.error('Server error while deleting');
    }
  };

  // Helper for relative time display
  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();

    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-gradient-to-br from-white/95 to-pink-50/95 backdrop-blur-md border-white/20 max-w-2xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent flex items-center gap-2">
            <Calendar className="h-6 w-6 text-primary" />
            My Mood Journey
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh]">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : myMoods.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Heart className="h-12 w-12 mx-auto mb-4 text-pink-300" />
              <p>No moods shared yet.</p>
              <p className="text-sm">Start sharing your feelings!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {myMoods.map((mood) => (
                <Card
                  key={mood.id}
                  className="p-4 bg-white/50 border-white/30 hover:bg-white/60 transition-all duration-300"
                  style={{
                    background: `linear-gradient(135deg, ${mood.mood_color}20, white)`,
                    borderLeft: `4px solid ${mood.mood_color}`,
                  }}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      <div
                        className="text-2xl p-2 rounded-full"
                        style={{ backgroundColor: `${mood.mood_color}20` }}
                      >
                        {mood.emoji}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-muted-foreground font-medium">
                          {mood.content}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge
                            variant="secondary"
                            className="text-xs"
                            style={{
                              backgroundColor: `${mood.mood_color}30`,
                              color: mood.mood_color,
                            }}
                          >
                            {getTimeAgo(mood.created_at)}
                          </Badge>
                          <Badge
                            variant="outline"
                            className="text-xs flex items-center gap-1"
                          >
                            {mood.is_private ? (
                              <>
                                <Lock className="h-3 w-3" />
                                Private
                              </>
                            ) : (
                              <>
                                <Globe className="h-3 w-3" />
                                Public
                              </>
                            )}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteMood(mood.id)}
                      className="text-red-500 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </ScrollArea>

        <div className="flex justify-between items-center pt-4 border-t border-white/20">
          <p className="text-sm text-muted-foreground">
            Total moods: {myMoods.length}
          </p>
          <Button onClick={onClose} variant="outline">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
