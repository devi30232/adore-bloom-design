import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { UserCheck, UserX, User, Inbox } from "lucide-react";
import { toast } from "sonner";

interface FriendRequest {
  id: number;
  requester_id: string;
  requested_id: string;
  status: "pending" | "accepted" | "declined";
  created_at: string;
  requester?: {
    user_id: string;
    display_name: string;
    avatar_url: string;
    bio: string;
  } | null;
}

export const FriendRequests = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      fetchRequests();
    }
  }, [user]);

  // ✅ Fetch all pending friend requests
  const fetchRequests = async () => {
    if (!user) return;
    setLoading(true);

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/friends/requests/${user.id}`
      );
      const data = await res.json();
      if (res.ok) {
        setRequests(data);
      } else {
        console.error("Error fetching friend requests:", data.message);
        toast.error("Failed to fetch friend requests");
      }
    } catch (err) {
      console.error("Error fetching friend requests:", err);
      toast.error("Network error while fetching requests");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Accept friend request
  const acceptRequest = async (requestId: number, requesterId: string) => {
    if (!user) return;

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/friends/accept`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestId,
          userId: user.id,
          requesterId,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success("Friend request accepted!");
        fetchRequests();
      } else {
        console.error("Error:", data.message);
        toast.error("Failed to accept friend request");
      }
    } catch (err) {
      console.error("Error accepting friend request:", err);
      toast.error("Network error while accepting");
    }
  };

  // ✅ Decline friend request
  const declineRequest = async (requestId: number) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/friends/decline`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId }),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success("Friend request declined");
        fetchRequests();
      } else {
        console.error("Error:", data.message);
        toast.error("Failed to decline friend request");
      }
    } catch (err) {
      console.error("Error declining friend request:", err);
      toast.error("Network error while declining");
    }
  };

  // ✅ Loading skeleton
  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="flex items-center space-x-4">
                <div className="rounded-full bg-gray-300 h-12 w-12"></div>
                <div className="space-y-2 flex-1">
                  <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  // ✅ Empty state
  if (requests.length === 0) {
    return null;
  }

  // ✅ UI Display
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <Inbox className="h-5 w-5" />
          Friend Requests
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {requests.map((request) => (
          <div key={request.id} className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Avatar className="h-10 w-10">
                <AvatarImage
                  src={request.requester?.avatar_url}
                  alt={request.requester?.display_name}
                />
                <AvatarFallback>
                  <User className="h-5 w-5" />
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium text-sm">
                  {request.requester?.display_name || "Anonymous"}
                </p>
                {request.requester?.bio && (
                  <p className="text-xs text-muted-foreground truncate max-w-[150px]">
                    {request.requester.bio}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="default"
                onClick={() => acceptRequest(request.id, request.requester_id)}
                className="flex items-center gap-1"
              >
                <UserCheck className="h-3 w-3" />
                Accept
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => declineRequest(request.id)}
                className="flex items-center gap-1"
              >
                <UserX className="h-3 w-3" />
                Decline
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};
