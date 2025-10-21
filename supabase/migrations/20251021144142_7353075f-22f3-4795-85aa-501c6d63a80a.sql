-- Fix RLS policy for mood_posts to show all public posts (not just friends)
-- This allows users to discover content from people they're not friends with yet

DROP POLICY IF EXISTS "Users can view public posts or friends' private posts" ON mood_posts;

-- New policy: Show all public posts + own posts + friends' private posts
CREATE POLICY "Users can view posts based on privacy"
ON mood_posts
FOR SELECT
USING (
  -- Own posts (public or private)
  auth.uid() = user_id
  OR
  -- All public posts from anyone
  (is_private = false)
  OR
  -- Private posts from friends
  (is_private = true AND EXISTS (
    SELECT 1 FROM friendships
    WHERE (
      (friendships.user_id = auth.uid() AND friendships.friend_id = mood_posts.user_id)
      OR
      (friendships.friend_id = auth.uid() AND friendships.user_id = mood_posts.user_id)
    )
  ))
);

-- Ensure profiles are visible for discovery (public accounts)
DROP POLICY IF EXISTS "Users can view profiles based on privacy settings" ON profiles;

CREATE POLICY "Users can view profiles"
ON profiles
FOR SELECT
USING (
  -- Own profile
  auth.uid() = user_id
  OR
  -- Public profiles
  is_private = false
  OR
  -- Private profiles but friends
  (is_private = true AND EXISTS (
    SELECT 1 FROM friendships
    WHERE (
      (friendships.user_id = auth.uid() AND friendships.friend_id = profiles.user_id)
      OR
      (friendships.friend_id = auth.uid() AND friendships.user_id = profiles.user_id)
    )
  ))
);