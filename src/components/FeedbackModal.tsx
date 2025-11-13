import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { Eye, MessageCircle, Calendar } from 'lucide-react';

interface FeedbackModalProps {
  postId: string | null;
  open: boolean;
  onClose: () => void;
}

interface Feedback {
  id: string;
  feedback_text: string;
  created_at: string;
}

// ✅ Load backend URL from .env
const API_URL = import.meta.env.VITE_API_URL;

export const FeedbackModal = ({ postId, open, onClose }: FeedbackModalProps) => {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open && postId) {
      fetchFeedbacks();
    }
  }, [open, postId]);

  const fetchFeedbacks = async () => {
    if (!postId) return;
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/feedback/${postId}`);
      if (!response.ok) throw new Error('Failed to fetch feedbacks');

      const data = await response.json();
      setFeedbacks(data);
    } catch (error) {
      console.error('Error fetching feedback:', error);
    } finally {
      setLoading(false);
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

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-gradient-to-br from-white/95 to-blue-50/95 backdrop-blur-md border-white/20 max-w-2xl max-h-[80vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-2">
            <Eye className="h-5 w-5 text-blue-600" />
            Anonymous Feedback on Your Post
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 max-h-[60vh] overflow-y-auto">
          {loading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <Card key={i} className="animate-pulse bg-white/50">
                  <CardContent className="p-4">
                    <div className="h-16 bg-gray-200/50 rounded"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : feedbacks.length === 0 ? (
            <div className="text-center py-8">
              <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">No anonymous feedback yet</p>
              <p className="text-gray-400 text-sm">
                When people share their thoughts, they'll appear here
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {feedbacks.map((feedback) => (
                <Card
                  key={feedback.id}
                  className="bg-white/80 backdrop-blur-sm border-white/40 shadow-sm hover:shadow-md transition-shadow"
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center flex-shrink-0">
                        <MessageCircle className="h-4 w-4 text-white" />
                      </div>
                      <div className="flex-1">
                        <p className="text-gray-800 leading-relaxed mb-2">
                          {feedback.feedback_text}
                        </p>
                        <div className="flex items-center gap-1 text-xs text-gray-500">
                          <Calendar className="h-3 w-3" />
                          {getTimeAgo(feedback.created_at)}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
