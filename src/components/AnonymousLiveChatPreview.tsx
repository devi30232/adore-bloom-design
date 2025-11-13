import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MessageCircle, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL; // ✅ Base URL from .env

export const AnonymousLiveChatPreview = () => {
  const [onlineCount, setOnlineCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    // ✅ Fetch online user count from backend every few seconds
    const fetchOnlineUsers = async () => {
      try {
        const res = await fetch(`${API_URL}/chat/online-users`);
        const data = await res.json();

        if (res.ok && typeof data.onlineCount === "number") {
          setOnlineCount(data.onlineCount);
        }
      } catch (error) {
        console.error("Failed to fetch online users:", error);
      }
    };

    // Fetch immediately
    fetchOnlineUsers();

    // Then refresh every 5 seconds
    const interval = setInterval(fetchOnlineUsers, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <Card className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950 dark:to-purple-950 border-indigo-200 dark:border-indigo-800">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300">
          <MessageCircle className="h-5 w-5" />
          Anonymous Live Chat
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between p-3 rounded-lg bg-white/50 dark:bg-gray-800/50">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-green-500" />
            <span className="text-sm font-medium">
              {onlineCount} users online
            </span>
          </div>
          <div className="flex gap-1">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            <div
              className="w-2 h-2 rounded-full bg-green-500 animate-pulse"
              style={{ animationDelay: "0.3s" }}
            ></div>
            <div
              className="w-2 h-2 rounded-full bg-green-500 animate-pulse"
              style={{ animationDelay: "0.6s" }}
            ></div>
          </div>
        </div>

        <p className="text-xs text-muted-foreground text-center">
          Connect anonymously with others who are feeling the same way
        </p>

        <Button
          className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600"
          onClick={() => navigate("/anonymous-chat")}
        >
          Join Live Chat
        </Button>
      </CardContent>
    </Card>
  );
};
