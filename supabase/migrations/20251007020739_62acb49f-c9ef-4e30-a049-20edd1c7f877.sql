-- Add privacy flag to profiles (if it doesn't exist)
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'profiles' 
    AND column_name = 'is_private'
  ) THEN
    ALTER TABLE public.profiles ADD COLUMN is_private BOOLEAN NOT NULL DEFAULT false;
  END IF;
END $$;

-- Update profiles RLS to support Instagram-style privacy
DROP POLICY IF EXISTS "Users can view profiles based on privacy settings" ON public.profiles;

CREATE POLICY "Users can view profiles based on privacy settings"
ON public.profiles
FOR SELECT
TO authenticated
USING (
  auth.uid() = user_id
  OR is_private = false
  OR EXISTS (
    SELECT 1 FROM public.friendships
    WHERE (user_id = auth.uid() AND friend_id = profiles.user_id)
    OR (friend_id = auth.uid() AND user_id = profiles.user_id)
  )
);

-- Fix missing DELETE policy for friendships (if it doesn't exist)
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
    AND tablename = 'friendships' 
    AND policyname = 'Users can delete their own friendships'
  ) THEN
    EXECUTE 'CREATE POLICY "Users can delete their own friendships" ON public.friendships FOR DELETE TO authenticated USING (auth.uid() = user_id OR auth.uid() = friend_id)';
  END IF;
END $$;