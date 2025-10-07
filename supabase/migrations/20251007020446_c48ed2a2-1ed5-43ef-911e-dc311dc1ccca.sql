-- Fix profile exposure: require authentication to view profiles
DROP POLICY IF EXISTS "Profiles are viewable by everyone" ON public.profiles;

CREATE POLICY "Authenticated users can view profiles"
ON public.profiles
FOR SELECT
TO authenticated
USING (true);

-- Fix mood posts exposure: require authentication to view public posts
DROP POLICY IF EXISTS "Users can view public posts or friends' private posts" ON public.mood_posts;

CREATE POLICY "Users can view public posts or friends' private posts"
ON public.mood_posts
FOR SELECT
TO authenticated
USING (
  is_private = false 
  OR auth.uid() = user_id
  OR EXISTS (
    SELECT 1 FROM public.friendships 
    WHERE (user_id = auth.uid() AND friend_id = mood_posts.user_id)
    OR (friend_id = auth.uid() AND user_id = mood_posts.user_id)
  )
);

-- Fix reactions exposure: require authentication and verify post visibility
DROP POLICY IF EXISTS "Reactions are viewable by everyone" ON public.reactions;

CREATE POLICY "Authenticated users can view reactions on visible posts"
ON public.reactions
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.mood_posts
    WHERE mood_posts.id = reactions.mood_post_id
    AND (
      mood_posts.is_private = false 
      OR mood_posts.user_id = auth.uid()
      OR EXISTS (
        SELECT 1 FROM public.friendships
        WHERE (user_id = auth.uid() AND friend_id = mood_posts.user_id)
        OR (friend_id = auth.uid() AND user_id = mood_posts.user_id)
      )
    )
  )
);