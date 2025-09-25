import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  HelpCircle, 
  MessageCircle, 
  Mail, 
  Phone,
  FileText,
  Shield,
  Heart,
  Users,
  Settings,
  Send
} from 'lucide-react';

interface HelpModalProps {
  open: boolean;
  onClose: () => void;
}

export const HelpModal = ({ open, onClose }: HelpModalProps) => {
  const faqItems = [
    {
      question: "How do I share my mood?",
      answer: "Click the mood sharing section, choose an emoji that represents your mood, select a color, and write about how you're feeling."
    },
    {
      question: "What are deems?",
      answer: "Deems are anonymous supportive messages you can send to others. They're like comments but focused on encouragement and positivity."
    },
    {
      question: "How do I react to someone's mood?",
      answer: "Use the emoji reactions below each mood post to show your support and understanding."
    },
    {
      question: "Can I make my moods private?",
      answer: "Yes! When sharing a mood, toggle the privacy setting to make it visible only to you."
    },
    {
      question: "How do I change my profile picture?",
      answer: "Go to your profile settings and paste a URL of your desired avatar image."
    }
  ];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5" />
            Help & Support
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Quick Actions */}
          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline" className="h-auto p-4 flex-col gap-2">
              <MessageCircle className="h-6 w-6 text-blue-500" />
              <span className="text-sm font-medium">Live Chat</span>
              <Badge variant="secondary" className="text-xs">24/7 Support</Badge>
            </Button>
            
            <Button variant="outline" className="h-auto p-4 flex-col gap-2">
              <Mail className="h-6 w-6 text-green-500" />
              <span className="text-sm font-medium">Email Us</span>
              <span className="text-xs text-muted-foreground">support@admiree.com</span>
            </Button>
          </div>
          
          <Separator />
          
          {/* FAQ Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              <h3 className="font-medium">Frequently Asked Questions</h3>
            </div>
            
            <div className="space-y-3">
              {faqItems.map((item, index) => (
                <details key={index} className="group border rounded-lg p-3">
                  <summary className="cursor-pointer font-medium text-sm hover:text-primary">
                    {item.question}
                  </summary>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
          
          <Separator />
          
          {/* Contact Form */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Send className="h-4 w-4" />
              <h3 className="font-medium">Send us a message</h3>
            </div>
            
            <div className="space-y-3">
              <Input placeholder="Your email address" type="email" />
              <Input placeholder="Subject" />
              <Textarea 
                placeholder="Describe your issue or feedback..." 
                className="min-h-[100px]"
              />
              <Button className="w-full">
                <Send className="h-4 w-4 mr-2" />
                Send Message
              </Button>
            </div>
          </div>
          
          <Separator />
          
          {/* Guidelines */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              <h3 className="font-medium">Community Guidelines</h3>
            </div>
            
            <div className="grid gap-2 text-sm">
              <div className="flex items-start gap-2">
                <Heart className="h-4 w-4 text-red-500 mt-0.5" />
                <span>Be kind and supportive to others</span>
              </div>
              <div className="flex items-start gap-2">
                <Users className="h-4 w-4 text-blue-500 mt-0.5" />
                <span>Respect everyone's feelings and experiences</span>
              </div>
              <div className="flex items-start gap-2">
                <Shield className="h-4 w-4 text-green-500 mt-0.5" />
                <span>Keep personal information safe</span>
              </div>
              <div className="flex items-start gap-2">
                <Settings className="h-4 w-4 text-purple-500 mt-0.5" />
                <span>Report inappropriate content</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex justify-end pt-4">
          <Button onClick={onClose}>Close</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};