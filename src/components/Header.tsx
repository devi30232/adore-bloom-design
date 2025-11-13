import { useState, useEffect } from 'react';
import {
  User,
  LogOut,
  Settings,
  HelpCircle,
  Bookmark,
  History,
  Search,
  UserPlus,
  Edit,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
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
import { SearchModal } from './SearchModal';
import { SettingsModal } from './SettingsModal';
import { HelpModal } from './HelpModal';
import { SuggestionsModal } from './SuggestionsModal';
import { useNavigate } from 'react-router-dom';
import admireLogo from '@/assets/admiree-logo.png';
import { toast } from 'sonner';

export const Header = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const [showProfile, setShowProfile] = useState(false);
  const [showMyMoods, setShowMyMoods] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [userProfile, setUserProfile] = useState<{ avatar_url?: string; display_name?: string } | null>(null);

  useEffect(() => {
    if (user) {
      fetchUserProfile();
    }
  }, [user]);

  // ✅ Fetch user profile from backend
  const fetchUserProfile = async () => {
    if (!user) return;

    try {
      const response = await fetch(`/api/profile/${user.id}`);
      const data = await response.json();

      if (response.ok && data.profile) {
        setUserProfile(data.profile);
      } else {
        toast.error(data.message || 'Failed to load profile');
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
      toast.error('Unable to load user profile');
    }
  };

  if (!user) return null;

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-b border-white/30 shadow-sm">
        <div className="flex items-center justify-between px-4 py-3">
          {/* Logo */}
          <div
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => navigate('/feed')}
          >
            <img src={admireLogo} alt="ADMIREE" className="h-8 w-8" />
            <h1 className="font-bold text-xl text-primary">ADMIREE</h1>
          </div>

          {/* Navigation Actions */}
          <div className="flex items-center gap-2">
            {/* Search Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowSearch(true)}
              className="h-9 w-9 p-0"
            >
              <Search className="h-4 w-4" />
            </Button>

            {/* Friend Suggestions Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowSuggestions(true)}
              className="h-9 w-9 p-0"
            >
              <UserPlus className="h-4 w-4" />
            </Button>

            {/* Profile Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="relative h-9 w-9 rounded-full hover:scale-105 transition-all"
                >
                  <Avatar className="h-8 w-8 border-2 border-white/30">
                    <AvatarImage
                      src={userProfile?.avatar_url || ''}
                      alt="Profile"
                    />
                    <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-white">
                      <User className="h-4 w-4" />
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>

              <DropdownMenuContent
                className="w-56 bg-white/95 backdrop-blur-md border-white/20"
                align="end"
              >
                <DropdownMenuItem
                  onClick={() => navigate('/profile')}
                  className="cursor-pointer"
                >
                  <Edit className="mr-2 h-4 w-4" />
                  Profile
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() => setShowMyMoods(true)}
                  className="cursor-pointer"
                >
                  <History className="mr-2 h-4 w-4" />
                  My Moods
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  onClick={() => setShowSuggestions(true)}
                  className="cursor-pointer"
                >
                  <UserPlus className="mr-2 h-4 w-4" />
                  Find People
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() => setShowSearch(true)}
                  className="cursor-pointer"
                >
                  <Search className="mr-2 h-4 w-4" />
                  Search
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                <DropdownMenuItem className="cursor-pointer">
                  <Bookmark className="mr-2 h-4 w-4" />
                  Saved Moods
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() => navigate('/settings')}
                  className="cursor-pointer"
                >
                  <Settings className="mr-2 h-4 w-4" />
                  Settings
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() => navigate('/help')}
                  className="cursor-pointer"
                >
                  <HelpCircle className="mr-2 h-4 w-4" />
                  Help & Support
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  onClick={signOut}
                  className="cursor-pointer text-red-600"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Modals */}
      <ProfileModal open={showProfile} onClose={() => setShowProfile(false)} />
      <MyMoodsModal open={showMyMoods} onClose={() => setShowMyMoods(false)} />
      <SearchModal open={showSearch} onClose={() => setShowSearch(false)} />
      <SettingsModal open={showSettings} onClose={() => setShowSettings(false)} />
      <HelpModal open={showHelp} onClose={() => setShowHelp(false)} />
      <SuggestionsModal open={showSuggestions} onClose={() => setShowSuggestions(false)} />
    </>
  );
};
