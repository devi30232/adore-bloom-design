-- Add privacy flag to profiles
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS is_private BOOLEAN NOT NULL DEFAULT false;

-- Update profiles RLS: Allow viewing basic info for discovery, but respect privacy for sensitive data
-- This maintains friend discovery (search/suggestions) while adding privacy controls
DROP POLICY IF EXISTS "Authenticated users can view profiles" ON public.profiles;

CREATE POLICY "Users can view profiles based on privacy settings"
ON public.profiles
FOR SELECT
TO authenticated
USING (
  -- Users can always view their own profile
  auth.uid() = user_id
  OR
  -- Public profiles: everyone can see everything
  is_private = false
  OR
  -- Private profiles: only friends can see full details
  EXISTS (
    SELECT 1 FROM public.friendships
    WHERE (user_id = auth.uid() AND friend_id = profiles.user_id)
    OR (friend_id = auth.uid() AND user_id = profiles.user_id)
  )
);

-- Fix missing DELETE policy for friendships
CREATE POLICY "Users can delete their own friendships"
ON public.friendships
FOR DELETE
TO authenticated
USING (auth.uid() = user_id OR auth.uid() = friend_id);