import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User, Camera } from 'lucide-react';
import { toast } from 'sonner';
import { ImageUpload } from './ImageUpload';

// ✅ API base URL from .env
const API_URL = import.meta.env.VITE_API_URL;

interface ProfileModalProps {
  open: boolean;
  onClose: () => void;
}

interface Profile {
  display_name: string;
  bio: string;
  avatar_url: string;
}

export const ProfileModal = ({ open, onClose }: ProfileModalProps) => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile>({
    display_name: '',
    bio: '',
    avatar_url: '',
  });
  const [loading, setLoading] = useState(false);
  const [showImageUpload, setShowImageUpload] = useState(false);

  // ✅ Fetch profile only when modal opens and user is logged in
  useEffect(() => {
    if (open && user) {
      fetchProfile();
    }
  }, [open, user]);

  // ✅ GET user profile from backend
  const fetchProfile = async () => {
    try {
      const response = await fetch(`${API_URL}/profile/${user.id}`);
      const data = await response.json();
      if (data.success && data.profile) {
        setProfile({
          display_name: data.profile.display_name || '',
          bio: data.profile.bio || '',
          avatar_url: data.profile.avatar_url || '',
        });
      } else {
        toast.error('Failed to load profile');
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast.error('Server error while fetching profile');
    }
  };

  // ✅ Update profile via backend
  const updateProfile = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/profile/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user.id,
          display_name: profile.display_name,
          bio: profile.bio,
          avatar_url: profile.avatar_url,
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success('Profile updated successfully!');
        onClose();
      } else {
        toast.error(data.message || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Server error while updating profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-gradient-to-br from-white/95 to-pink-50/95 backdrop-blur-md border-white/20">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Edit Profile
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Avatar Section */}
          <div className="flex items-center justify-center">
            <div className="relative">
              <Avatar className="h-24 w-24 border-4 border-white/50 shadow-lg">
                <AvatarImage src={profile.avatar_url} alt="Profile" />
                <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-white text-xl">
                  <User className="h-10 w-10" />
                </AvatarFallback>
              </Avatar>
              <Button
                size="icon"
                variant="outline"
                onClick={() => setShowImageUpload(true)}
                className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full bg-gradient-to-r from-primary to-secondary text-white border-none shadow-lg hover:scale-110 transition-transform"
              >
                <Camera className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Input Fields */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="displayName">Display Name</Label>
              <Input
                id="displayName"
                value={profile.display_name}
                onChange={(e) =>
                  setProfile({ ...profile, display_name: e.target.value })
                }
                placeholder="Your display name"
                className="bg-white/50 border-white/30"
              />
            </div>

            <div>
              <Label htmlFor="bio">Bio</Label>
              <Textarea
                id="bio"
                value={profile.bio}
                onChange={(e) =>
                  setProfile({ ...profile, bio: e.target.value })
                }
                placeholder="Tell everyone about yourself..."
                className="bg-white/50 border-white/30 min-h-[100px]"
              />
            </div>

            <div>
              <Label htmlFor="avatarUrl">Avatar URL</Label>
              <Input
                id="avatarUrl"
                value={profile.avatar_url}
                onChange={(e) =>
                  setProfile({ ...profile, avatar_url: e.target.value })
                }
                placeholder="https://example.com/avatar.jpg"
                className="bg-white/50 border-white/30"
              />
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-3">
            <Button onClick={onClose} variant="outline" className="flex-1">
              Cancel
            </Button>
            <Button
              onClick={updateProfile}
              disabled={loading}
              className="flex-1 bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90"
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </div>

        {/* Image Upload Dialog */}
        <ImageUpload
          open={showImageUpload}
          onClose={() => setShowImageUpload(false)}
          onImageSelect={(imageUrl) =>
            setProfile({ ...profile, avatar_url: imageUrl })
          }
          title="Change Profile Picture"
        />
      </DialogContent>
    </Dialog>
  );
};
