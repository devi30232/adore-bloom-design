-- Add privacy control to mood_posts table
ALTER TABLE public.mood_posts 
ADD COLUMN is_private BOOLEAN NOT NULL DEFAULT false;

-- Update RLS policy to respect privacy settings
DROP POLICY IF EXISTS "Mood posts are viewable by everyone" ON public.mood_posts;

-- Create new policy that only shows public posts to everyone
CREATE POLICY "Public mood posts are viewable by everyone" 
ON public.mood_posts 
FOR SELECT 
USING (is_private = false);

-- Create policy for users to view their own private posts
CREATE POLICY "Users can view their own mood posts" 
ON public.mood_posts 
FOR SELECT 
USING (auth.uid() = user_id);