import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Palette, Sparkles } from 'lucide-react';

// 🎨 Mood color options with gradient backgrounds
const moodColors = [
  { name: 'Joyful', color: '#FFD700', gradient: 'linear-gradient(135deg, #FFD700, #FFA500)' },
  { name: 'Love', color: '#FF69B4', gradient: 'linear-gradient(135deg, #FF69B4, #FF1493)' },
  { name: 'Peaceful', color: '#87CEEB', gradient: 'linear-gradient(135deg, #87CEEB, #4682B4)' },
  { name: 'Energetic', color: '#FF4500', gradient: 'linear-gradient(135deg, #FF4500, #FF6347)' },
  { name: 'Nature', color: '#32CD32', gradient: 'linear-gradient(135deg, #32CD32, #228B22)' },
  { name: 'Mysterious', color: '#9932CC', gradient: 'linear-gradient(135deg, #9932CC, #8A2BE2)' },
  { name: 'Calm', color: '#20B2AA', gradient: 'linear-gradient(135deg, #20B2AA, #008B8B)' },
  { name: 'Passionate', color: '#DC143C', gradient: 'linear-gradient(135deg, #DC143C, #B22222)' },
];

// 😊 Emoji selection list
const moodEmojis = [
  '😊', '😍', '🥰', '😘', '❤️', '💖', '🥳', '😎',
  '🤗', '🤩', '😢', '😔', '😐', '🙂', '😭', '😰',
  '😤', '😴', '🤔', '😋', '🌈', '✨', '🌟', '💫',
  '🔥', '💪', '🌸', '🌺', '🦋', '🌙', '☀️', '⭐'
];

interface EnhancedMoodPickerProps {
  selectedEmoji: string;
  selectedColor: string;
  onEmojiSelect: (emoji: string) => void;
  onColorSelect: (color: string) => void;
}

export const EnhancedMoodPicker = ({
  selectedEmoji,
  selectedColor,
  onEmojiSelect,
  onColorSelect,
}: EnhancedMoodPickerProps) => {
  const [showAnimations, setShowAnimations] = useState(false);

  return (
    <Card className="bg-gradient-to-br from-white/50 to-pink-50/50 dark:from-gray-800/50 dark:to-gray-900/50 border-white/30 dark:border-gray-700/30">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Palette className="h-5 w-5" />
          Express Your Mood
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* 🧿 Emoji Selection */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-sm font-medium">Choose an Emoji</h4>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAnimations(!showAnimations)}
              className="text-xs"
            >
              <Sparkles className="h-3 w-3 mr-1" />
              {showAnimations ? 'Static' : 'Animate'}
            </Button>
          </div>

          <div className="grid grid-cols-8 gap-2">
            {moodEmojis.map((emoji) => (
              <Button
                key={emoji}
                variant="ghost"
                className={`text-2xl h-12 w-12 p-1 hover:scale-110 transition-all duration-200 ${
                  selectedEmoji === emoji
                    ? 'bg-primary/20 ring-2 ring-primary'
                    : 'hover:bg-white/50 dark:hover:bg-gray-700/50'
                } ${showAnimations ? 'animate-bounce' : ''}`}
                onClick={() => onEmojiSelect(emoji)}
                style={{ animationDelay: `${Math.random() * 2}s` }}
              >
                {emoji}
              </Button>
            ))}
          </div>
        </div>

        {/* 🎨 Color Palette Selection */}
        <div>
          <h4 className="text-sm font-medium mb-2">Pick a Color Vibe</h4>
          <div className="grid grid-cols-4 gap-3">
            {moodColors.map((mood) => (
              <Button
                key={mood.name}
                variant="ghost"
                className={`h-16 p-2 rounded-xl border-2 transition-all duration-300 hover:scale-105 ${
                  selectedColor === mood.color
                    ? 'ring-2 ring-primary ring-offset-2 scale-105'
                    : 'border-white/30 dark:border-gray-600/30'
                }`}
                style={{ background: mood.gradient }}
                onClick={() => onColorSelect(mood.color)}
              >
                <div className="text-center">
                  <div className="text-white text-xs font-medium drop-shadow-md">
                    {mood.name}
                  </div>
                </div>
              </Button>
            ))}
          </div>
        </div>

        {/* 🌈 Selected Mood Preview */}
        {selectedEmoji && selectedColor && (
          <div className="flex items-center justify-center p-4 rounded-lg border-2 border-dashed border-primary/30">
            <div
              className="p-4 rounded-full text-4xl"
              style={{ backgroundColor: `${selectedColor}30` }}
            >
              {selectedEmoji}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
