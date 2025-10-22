-- Adjust friendships INSERT policy to allow either party to create the row (fix accept failures)
-- This lets the receiving user insert both sides of the friendship in one action.

-- Ensure table has RLS (it already does per schema, but safe to re-assert)
ALTER TABLE public.friendships ENABLE ROW LEVEL SECURITY;

-- Replace the insert policy
DROP POLICY IF EXISTS "Users can create friendships" ON public.friendships;

CREATE POLICY "Users can create friendships"
ON public.friendships
FOR INSERT
WITH CHECK (
  auth.uid() = user_id OR auth.uid() = friend_id
);

-- Keep existing SELECT and DELETE policies unchanged