import { useState, useEffect } from 'react';
import { User, LogOut, Settings, HelpCircle, Bookmark, History } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { ProfileModal } from './ProfileModal';
import { MyMoodsModal } from './MyMoodsModal';

export const Header = () => {
  const { user, signOut } = useAuth();
  const [showProfile, setShowProfile] = useState(false);
  const [showMyMoods, setShowMyMoods] = useState(false);
  const [userProfile, setUserProfile] = useState<{ avatar_url?: string; display_name?: string } | null>(null);

  useEffect(() => {
    if (user) {
      fetchUserProfile();
    }
  }, [user]);

  const fetchUserProfile = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('profiles')
      .select('avatar_url, display_name')
      .eq('user_id', user.id)
      .single();

    if (data) {
      setUserProfile(data);
    }
  };

  if (!user) return null;

  return (
    <>
      <header className="fixed top-0 right-0 z-50 p-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-12 w-12 rounded-full bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 hover:scale-105 transition-all">
              <Avatar className="h-10 w-10 border-2 border-white/30">
                <AvatarImage src={userProfile?.avatar_url || ""} alt="Profile" />
                <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-white">
                  <User className="h-5 w-5" />
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56 bg-white/95 backdrop-blur-md border-white/20" align="end">
            <DropdownMenuItem onClick={() => setShowProfile(true)} className="cursor-pointer">
              <User className="mr-2 h-4 w-4" />
              Edit Profile
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setShowMyMoods(true)} className="cursor-pointer">
              <History className="mr-2 h-4 w-4" />
              My Moods
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="cursor-pointer">
              <Bookmark className="mr-2 h-4 w-4" />
              Saved Moods
            </DropdownMenuItem>
            <DropdownMenuItem className="cursor-pointer">
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuItem className="cursor-pointer">
              <HelpCircle className="mr-2 h-4 w-4" />
              Help & Support
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={signOut} className="cursor-pointer text-red-600">
              <LogOut className="mr-2 h-4 w-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>

      <ProfileModal open={showProfile} onClose={() => setShowProfile(false)} />
      <MyMoodsModal open={showMyMoods} onClose={() => setShowMyMoods(false)} />
    </>
  );
};