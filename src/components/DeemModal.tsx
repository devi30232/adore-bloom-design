import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { MessageCircle, Heart } from 'lucide-react';
import { toast } from 'sonner';

// ✅ Access backend API URL from .env
const API_URL = import.meta.env.VITE_API_URL;

interface DeemModalProps {
  postId: string | null;
  open: boolean;
  onClose: () => void;
}

export const DeemModal = ({ postId, open, onClose }: DeemModalProps) => {
  const [feedback, setFeedback] = useState('');
  const [sending, setSending] = useState(false);

  const handleSubmit = async () => {
    if (!postId || !feedback.trim()) return;

    setSending(true);

    try {
      // ✅ Sending feedback to your backend API instead of Supabase
      const response = await fetch(`${API_URL}/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mood_post_id: postId,
          feedback_text: feedback.trim(),
        }),
      });

      if (!response.ok) throw new Error('Failed to send feedback');

      toast.success('Your anonymous feedback was sent! 💌');
      setFeedback('');
      onClose();
    } catch (error) {
      console.error('Error submitting feedback:', error);
      toast.error('Failed to send feedback');
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-gradient-to-br from-white/95 to-purple-50/95 backdrop-blur-md border-white/20">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-purple-600" />
            Share Your Thoughts Anonymously
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="bg-purple-50/50 p-4 rounded-lg border border-purple-200/50">
            <div className="flex items-center gap-2 mb-2">
              <Heart className="h-4 w-4 text-purple-600" />
              <span className="text-sm font-medium text-purple-800">
                Anonymous Feedback
              </span>
            </div>
            <p className="text-xs text-purple-700">
              Your identity will remain completely anonymous. Share your honest thoughts, support, or advice.
            </p>
          </div>

          <div>
            <Textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Share your thoughts, encouragement, or advice anonymously..."
              className="bg-white/60 border-purple-200/50 min-h-[120px] resize-none"
              maxLength={500}
            />
            <div className="text-xs text-muted-foreground text-right mt-1">
              {feedback.length}/500
            </div>
          </div>

          <div className="flex gap-3">
            <Button onClick={onClose} variant="outline" className="flex-1">
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!feedback.trim() || sending}
              className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
            >
              {sending ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin h-4 w-4 border-2 border-white/30 border-t-white rounded-full" />
                  Sending...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <MessageCircle className="h-4 w-4" />
                  Send Anonymously
                </div>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
