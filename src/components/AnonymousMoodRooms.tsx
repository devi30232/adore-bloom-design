import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Users, MessageCircle, EyeOff } from "lucide-react";
import { toast } from "sonner";

const API_URL = import.meta.env.VITE_API_URL; // ✅ from your .env file

const moodRooms = [
  { name: "Anxiety Support", color: "#87CEEB", description: "Safe space for anxious feelings" },
  { name: "Gratitude Circle", color: "#FFD700", description: "Share what you're grateful for" },
  { name: "Midnight Thoughts", color: "#9932CC", description: "Late night contemplations" },
  { name: "Heartbreak Healing", color: "#FF69B4", description: "Processing difficult emotions" },
  { name: "Victory Vibes", color: "#32CD32", description: "Celebrate your wins" },
  { name: "Creative Flow", color: "#FF4500", description: "Artistic and inspired moods" },
];

export const AnonymousMoodRooms = () => {
  const { user } = useAuth();
  const [selectedRoom, setSelectedRoom] = useState("");
  const [roomPosts, setRoomPosts] = useState([]);
  const [newPost, setNewPost] = useState("");
  const [selectedEmoji, setSelectedEmoji] = useState("😊");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (selectedRoom) fetchRoomPosts();
  }, [selectedRoom]);

  // ✅ Fetch posts from backend (MySQL)
  const fetchRoomPosts = async () => {
    if (!selectedRoom) return;
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/moodroom/${encodeURIComponent(selectedRoom)}`);
      const data = await res.json();

      if (res.ok) setRoomPosts(data);
      else toast.error(data.message || "Failed to fetch posts");
    } catch (err) {
      console.error(err);
      toast.error("Server error while fetching posts");
    }

    setLoading(false);
  };

  // ✅ Post new message to backend
  const postToRoom = async () => {
    if (!selectedRoom || !newPost.trim()) return;

    const roomColor = moodRooms.find((r) => r.name === selectedRoom)?.color || "#FFD700";

    try {
      const res = await fetch(`${API_URL}/moodroom`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: user?.id || null,
          content: newPost,
          emoji: selectedEmoji,
          mood_color: roomColor,
          room_name: selectedRoom,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("Posted anonymously!");
        setNewPost("");
        fetchRoomPosts();
      } else {
        toast.error(data.message || "Failed to post");
      }
    } catch (err) {
      console.error(err);
      toast.error("Server error while posting");
    }
  };

  const quickEmojis = ["😊", "😢", "😰", "🙏", "❤️", "💪", "🌟", "🫂"];

  return (
    <Card className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950 dark:to-purple-950 border-indigo-200 dark:border-indigo-800">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300">
          <Users className="h-5 w-5" />
          Anonymous Mood Rooms
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        {!selectedRoom ? (
          <div className="grid grid-cols-2 gap-3">
            {moodRooms.map((room) => (
              <Button
                key={room.name}
                variant="outline"
                className="h-20 p-3 flex flex-col items-start justify-center hover:scale-105 transition-all duration-200"
                style={{ borderColor: room.color }}
                onClick={() => setSelectedRoom(room.name)}
              >
                <div className="font-medium text-sm">{room.name}</div>
                <div className="text-xs text-muted-foreground">{room.description}</div>
              </Button>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {/* Header with room name */}
            <div className="flex items-center justify-between">
              <Badge
                style={{ backgroundColor: moodRooms.find((r) => r.name === selectedRoom)?.color }}
                className="text-white"
              >
                {selectedRoom}
              </Badge>
              <Button variant="ghost" size="sm" onClick={() => setSelectedRoom("")}>
                <EyeOff className="h-4 w-4" />
              </Button>
            </div>

            {/* Post area */}
            <div className="space-y-2">
              <Textarea
                placeholder="Share anonymously..."
                value={newPost}
                onChange={(e) => setNewPost(e.target.value)}
                className="min-h-[60px]"
              />
              <div className="flex items-center justify-between">
                <div className="flex gap-1">
                  {quickEmojis.map((emoji) => (
                    <Button
                      key={emoji}
                      variant="ghost"
                      size="sm"
                      className={`text-lg ${selectedEmoji === emoji ? "bg-primary/20" : ""}`}
                      onClick={() => setSelectedEmoji(emoji)}
                    >
                      {emoji}
                    </Button>
                  ))}
                </div>
                <Button onClick={postToRoom} disabled={!newPost.trim()} size="sm">
                  Share
                </Button>
              </div>
            </div>

            {/* Room posts */}
            <div className="space-y-3 max-h-60 overflow-y-auto">
              {loading ? (
                <div className="text-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto"></div>
                </div>
              ) : roomPosts.length === 0 ? (
                <div className="text-center py-4 text-muted-foreground">
                  <MessageCircle className="h-6 w-6 mx-auto mb-2" />
                  <p className="text-sm">Be the first to share in this room</p>
                </div>
              ) : (
                roomPosts.map((post) => (
                  <div
                    key={post.id}
                    className="p-3 rounded-lg bg-white/50 dark:bg-gray-800/50 border border-white/30 dark:border-gray-600/30"
                  >
                    <div className="flex items-start gap-2">
                      <span className="text-xl">{post.emoji}</span>
                      <div className="flex-1">
                        <p className="text-sm">{post.content}</p>
                        <div className="text-xs text-muted-foreground mt-1">
                          {new Date(post.created_at).toLocaleTimeString()}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
