import { useState } from 'react';
import { Header } from '@/components/Header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { 
  HelpCircle, 
  MessageCircle, 
  Mail, 
  Send,
  Users,
  Shield,
  Heart,
  Smartphone
} from 'lucide-react';
import { toast } from 'sonner';

export default function Help() {
  const [contactForm, setContactForm] = useState({
    subject: '',
    message: ''
  });

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.subject.trim() || !contactForm.message.trim()) {
      toast.error('Please fill in all fields');
      return;
    }
    
    // Here you would typically send the message to your support system
    toast.success('Message sent! We\'ll get back to you soon.');
    setContactForm({ subject: '', message: '' });
  };

  const openLiveChat = () => {
    // In a real app, this would open a live chat widget
    toast.info('Live chat feature coming soon! Please use email for now.');
  };

  const openEmailSupport = () => {
    window.location.href = 'mailto:support@admiree.com?subject=Support Request';
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      
      <main className="container mx-auto px-4 pt-24 pb-8 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <HelpCircle className="h-8 w-8" />
            Help & Support
          </h1>
          <p className="text-muted-foreground mt-2">
            We're here to help you with any questions or issues
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button 
                  onClick={openLiveChat}
                  className="h-auto p-4 flex flex-col items-center gap-2"
                  variant="outline"
                >
                  <MessageCircle className="h-6 w-6" />
                  <div className="text-center">
                    <div className="font-medium">Live Chat</div>
                    <div className="text-xs text-muted-foreground">
                      Chat with our support team
                    </div>
                  </div>
                  <Badge variant="secondary">Coming Soon</Badge>
                </Button>
                
                <Button 
                  onClick={openEmailSupport}
                  className="h-auto p-4 flex flex-col items-center gap-2"
                  variant="outline"
                >
                  <Mail className="h-6 w-6" />
                  <div className="text-center">
                    <div className="font-medium">Email Support</div>
                    <div className="text-xs text-muted-foreground">
                      Send us an email
                    </div>
                  </div>
                </Button>
              </CardContent>
            </Card>

            {/* FAQ */}
            <Card>
              <CardHeader>
                <CardTitle>Frequently Asked Questions</CardTitle>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  <AccordionItem value="item-1">
                    <AccordionTrigger>How do I add friends?</AccordionTrigger>
                    <AccordionContent>
                      You can add friends by going to the "Find People" section in the header menu or through friend suggestions on your dashboard. Click the "Add" button next to someone's profile to send them a friend request.
                    </AccordionContent>
                  </AccordionItem>
                  
                  <AccordionItem value="item-2">
                    <AccordionTrigger>How do I make my posts private?</AccordionTrigger>
                    <AccordionContent>
                      When creating a post, toggle the privacy setting to &quot;Private&quot;. You can also set your posts to be private by default in Settings &gt; Privacy &amp; Safety.
                    </AccordionContent>
                  </AccordionItem>
                  
                  <AccordionItem value="item-3">
                    <AccordionTrigger>Can I delete my mood posts?</AccordionTrigger>
                    <AccordionContent>
                      Yes, you can delete your mood posts. Go to your profile and click on any post to see the delete option.
                    </AccordionContent>
                  </AccordionItem>
                  
                  <AccordionItem value="item-4">
                    <AccordionTrigger>How do mood streaks work?</AccordionTrigger>
                    <AccordionContent>
                      Mood streaks track how many consecutive days you've posted a mood. The longer your streak, the more motivated you'll be to continue sharing your feelings!
                    </AccordionContent>
                  </AccordionItem>
                  
                  <AccordionItem value="item-5">
                    <AccordionTrigger>Is my data safe and private?</AccordionTrigger>
                    <AccordionContent>
                      Yes, we take your privacy seriously. Your data is encrypted and stored securely. You control who can see your posts through privacy settings, and you can export or delete your data at any time.
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            {/* Contact Form */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Send className="h-5 w-5" />
                  Send us a message
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div>
                    <Input
                      placeholder="Subject"
                      value={contactForm.subject}
                      onChange={(e) => setContactForm(prev => ({ ...prev, subject: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Textarea
                      placeholder="Describe your issue or question..."
                      value={contactForm.message}
                      onChange={(e) => setContactForm(prev => ({ ...prev, message: e.target.value }))}
                      rows={4}
                    />
                  </div>
                  <Button type="submit" className="w-full">
                    <Send className="h-4 w-4 mr-2" />
                    Send Message
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Community Guidelines */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Community Guidelines
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start gap-3">
                  <Heart className="h-5 w-5 text-pink-500 mt-0.5 flex-shrink-0" />
                  <div className="text-sm">
                    <div className="font-medium">Be Kind & Respectful</div>
                    <div className="text-muted-foreground">
                      Treat others with empathy and understanding
                    </div>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <Shield className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />
                  <div className="text-sm">
                    <div className="font-medium">Respect Privacy</div>
                    <div className="text-muted-foreground">
                      Don't share personal information without permission
                    </div>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <Smartphone className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                  <div className="text-sm">
                    <div className="font-medium">Share Mindfully</div>
                    <div className="text-muted-foreground">
                      Consider how your posts might affect others
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}