import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Heart, Sparkles, Lock, Globe } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";

const moodColors = [
  { name: "Happy", color: "#FFD700", emoji: "😊" },
  { name: "Sad", color: "#87CEEB", emoji: "😢" },
  { name: "Excited", color: "#FF69B4", emoji: "🤩" },
  { name: "Calm", color: "#98FB98", emoji: "😌" },
  { name: "Anxious", color: "#DDA0DD", emoji: "😰" },
  { name: "Grateful", color: "#F0E68C", emoji: "🙏" },
  { name: "Motivated", color: "#FF6347", emoji: "💪" },
  { name: "Dreamy", color: "#E6E6FA", emoji: "✨" },
];

export const MoodPost = () => {
  const { user } = useAuth();
  const [content, setContent] = useState("");
  const [selectedMood, setSelectedMood] = useState(moodColors[0]);
  const [isPosting, setIsPosting] = useState(false);
  const [isPrivate, setIsPrivate] = useState(false);

  const handlePost = async () => {
    if (!user || !content.trim()) {
      toast.error("Please log in and write something first!");
      return;
    }

    setIsPosting(true);

    try {
      const res = await fetch("http://localhost:5000/api/mood/post", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: user.id,
          content: content.trim(),
          emoji: selectedMood.emoji,
          mood_color: selectedMood.color,
          is_private: isPrivate,
        }),
      });

      const data = await res.json();

      if (data.success) {
        toast.success("Mood shared! 🌈");
        setContent("");
      } else {
        toast.error("Failed to share mood");
      }
    } catch (err) {
      console.error("Error posting mood:", err);
      toast.error("Something went wrong while posting your mood.");
    }

    setIsPosting(false);
  };

  return (
    <Card className="bg-gradient-to-br from-white/90 to-pink-50/90 backdrop-blur-md border-white/30 shadow-xl">
      <CardContent className="p-6">
        <div className="space-y-4">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Sparkles className="h-5 w-5 text-primary" />
              <h3 className="text-lg font-semibold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Share Your Mood
              </h3>
              <Sparkles className="h-5 w-5 text-secondary" />
            </div>
            <p className="text-sm text-muted-foreground">
              Let the world know how you're feeling today
            </p>
          </div>

          <div>
            <Input
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="How are you feeling? ✨"
              className="bg-white/60 border-white/40 text-center text-lg"
              maxLength={100}
            />
            <div className="text-xs text-muted-foreground text-right mt-1">
              {content.length}/100
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-muted-foreground mb-2 block">
              Choose your mood color:
            </label>
            <div className="grid grid-cols-4 gap-2">
              {moodColors.map((mood) => (
                <button
                  key={mood.name}
                  onClick={() => setSelectedMood(mood)}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    selectedMood.name === mood.name
                      ? "border-primary shadow-lg scale-105"
                      : "border-white/30 hover:border-white/50"
                  }`}
                  style={{ backgroundColor: mood.color + "40" }}
                >
                  <div className="text-2xl mb-1">{mood.emoji}</div>
                  <div className="text-xs font-medium">{mood.name}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between p-3 bg-white/40 rounded-lg border border-white/30">
            <div className="flex items-center gap-2">
              {isPrivate ? (
                <Lock className="h-4 w-4 text-muted-foreground" />
              ) : (
                <Globe className="h-4 w-4 text-muted-foreground" />
              )}
              <span className="text-sm font-medium text-muted-foreground">
                {isPrivate ? "Private mood" : "Public mood"}
              </span>
            </div>
            <Switch checked={isPrivate} onCheckedChange={setIsPrivate} />
          </div>

          <Button
            onClick={handlePost}
            disabled={!content.trim() || isPosting}
            className="w-full bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white font-medium py-3"
          >
            {isPosting ? (
              <div className="flex items-center gap-2">
                <div className="animate-spin h-4 w-4 border-2 border-white/30 border-t-white rounded-full" />
                Sharing...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Heart className="h-4 w-4" />
                Share Mood {selectedMood.emoji}
              </div>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
