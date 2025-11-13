import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Sparkles, CheckCircle } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

const API_URL = import.meta.env.VITE_API_URL; // ✅ From your .env

// Define mood challenges
const challenges = [
  { id: "1", prompt: "Describe your day in one color", type: "color" },
  { id: "2", prompt: "What animal represents your mood today?", type: "animal" },
  { id: "3", prompt: "If your mood was weather, what would it be?", type: "weather" },
  { id: "4", prompt: "What song matches your current vibe?", type: "song" },
  { id: "5", prompt: "What food describes your energy today?", type: "food" },
];

export const DailyMoodChallenge = () => {
  const { user } = useAuth();
  const [todayChallenge, setTodayChallenge] = useState(null);
  const [response, setResponse] = useState("");
  const [hasCompleted, setHasCompleted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      initializeDailyChallenge();
      checkIfCompleted();
    }
  }, [user]);

  // ✅ Select today’s challenge
  const initializeDailyChallenge = () => {
    const today = new Date().toDateString();
    const savedChallenge = localStorage.getItem(`challenge-${today}`);

    if (savedChallenge) {
      setTodayChallenge(JSON.parse(savedChallenge));
    } else {
      const dayOfYear = Math.floor(
        (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) /
          (1000 * 60 * 60 * 24)
      );
      const challengeIndex = dayOfYear % challenges.length;
      const challenge = challenges[challengeIndex];
      setTodayChallenge(challenge);
      localStorage.setItem(`challenge-${today}`, JSON.stringify(challenge));
    }
  };

  // ✅ Check if today’s challenge already completed (via backend)
  const checkIfCompleted = async () => {
    if (!user) return;

    try {
      const res = await fetch(`${API_URL}/mood/check/${user.id}`);
      const data = await res.json();
      if (res.ok && data.completed) {
        setHasCompleted(true);
      }
    } catch (err) {
      console.error("Error checking challenge:", err);
    }
  };

  // ✅ Submit challenge to backend
  const submitChallenge = async () => {
    if (!user || !todayChallenge || !response.trim()) return;
    setIsSubmitting(true);

    const getEmojiForChallenge = (type, response) => {
      const lower = response.toLowerCase();
      switch (type) {
        case "color":
          if (lower.includes("red") || lower.includes("pink")) return "💖";
          if (lower.includes("blue")) return "💙";
          if (lower.includes("green")) return "💚";
          if (lower.includes("yellow")) return "💛";
          return "🎨";
        case "animal":
          if (lower.includes("cat")) return "🐱";
          if (lower.includes("dog")) return "🐶";
          if (lower.includes("bird")) return "🐦";
          if (lower.includes("butterfly")) return "🦋";
          return "🐾";
        case "weather":
          if (lower.includes("sunny") || lower.includes("bright")) return "☀️";
          if (lower.includes("rain")) return "🌧️";
          if (lower.includes("cloud")) return "☁️";
          if (lower.includes("storm")) return "⛈️";
          return "🌈";
        case "song":
          return "🎵";
        case "food":
          return "🍽️";
        default:
          return "✨";
      }
    };

    const emoji = getEmojiForChallenge(todayChallenge.type, response);
    const moodColor = "#ff69b4"; // Default color

    try {
      const res = await fetch(`${API_URL}/mood/post`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: user.id,
          content: response.trim(),
          emoji,
          mood_color: moodColor,
          challenge_type: todayChallenge.type,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("Challenge completed! 🎉");
        setHasCompleted(true);
        setResponse("");
      } else {
        toast.error(data.message || "Failed to submit challenge");
      }
    } catch (err) {
      console.error(err);
      toast.error("Server error while submitting challenge");
    }

    setIsSubmitting(false);
  };

  if (!todayChallenge) return null;

  return (
    <Card className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950 dark:to-teal-950 border-emerald-200 dark:border-emerald-800">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
          <Sparkles className="h-5 w-5" />
          Daily Challenge
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {hasCompleted ? (
          <div className="text-center py-4">
            <CheckCircle className="h-12 w-12 mx-auto text-emerald-500 mb-2" />
            <p className="font-medium text-emerald-700 dark:text-emerald-300">
              Challenge Completed!
            </p>
            <p className="text-sm text-muted-foreground">
              Come back tomorrow for a new challenge
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-2">
              <Badge variant="secondary" className="w-fit">
                {todayChallenge.type}
              </Badge>
              <p className="font-medium text-lg">{todayChallenge.prompt}</p>
            </div>

            <Textarea
              placeholder="Share your response..."
              value={response}
              onChange={(e) => setResponse(e.target.value)}
              className="min-h-[80px]"
            />

            <Button
              onClick={submitChallenge}
              disabled={!response.trim() || isSubmitting}
              className="w-full"
            >
              {isSubmitting ? "Submitting..." : "Complete Challenge"}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
};
