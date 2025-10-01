-- Create anonymous mood posts table
CREATE TABLE public.anonymous_mood_posts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  room_name TEXT NOT NULL,
  emoji TEXT NOT NULL,
  content TEXT NOT NULL,
  mood_color TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create secret mood shares table
CREATE TABLE public.secret_mood_shares (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  sender_id UUID NOT NULL,
  recipient_id UUID NOT NULL,
  emoji TEXT NOT NULL,
  content TEXT NOT NULL,
  kind_response TEXT,
  is_responded BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.anonymous_mood_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.secret_mood_shares ENABLE ROW LEVEL SECURITY;

-- RLS Policies for anonymous_mood_posts
CREATE POLICY "Anyone can view anonymous posts"
ON public.anonymous_mood_posts
FOR SELECT
USING (true);

CREATE POLICY "Anyone can create anonymous posts"
ON public.anonymous_mood_posts
FOR INSERT
WITH CHECK (true);

-- RLS Policies for secret_mood_shares
CREATE POLICY "Users can view their received shares"
ON public.secret_mood_shares
FOR SELECT
USING (auth.uid() = recipient_id OR auth.uid() = sender_id);

CREATE POLICY "Users can create secret shares"
ON public.secret_mood_shares
FOR INSERT
WITH CHECK (auth.uid() = sender_id);

CREATE POLICY "Recipients can update shares"
ON public.secret_mood_shares
FOR UPDATE
USING (auth.uid() = recipient_id);

-- Add friendships table for proper friend management
CREATE TABLE public.friendships (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  friend_id UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, friend_id)
);

ALTER TABLE public.friendships ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their friendships"
ON public.friendships
FOR SELECT
USING (auth.uid() = user_id OR auth.uid() = friend_id);

CREATE POLICY "Users can create friendships"
ON public.friendships
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Update mood_posts RLS to respect privacy and friendships
DROP POLICY IF EXISTS "Public mood posts are viewable by everyone" ON public.mood_posts;

CREATE POLICY "Users can view public posts or friends' private posts"
ON public.mood_posts
FOR SELECT
USING (
  is_private = false 
  OR auth.uid() = user_id
  OR EXISTS (
    SELECT 1 FROM public.friendships 
    WHERE (user_id = auth.uid() AND friend_id = mood_posts.user_id)
    OR (friend_id = auth.uid() AND user_id = mood_posts.user_id)
  )
);