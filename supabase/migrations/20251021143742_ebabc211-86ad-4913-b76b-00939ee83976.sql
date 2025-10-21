-- Add foreign key constraints to friend_requests table for better data integrity
ALTER TABLE public.friend_requests
ADD CONSTRAINT friend_requests_requester_id_fkey 
FOREIGN KEY (requester_id) 
REFERENCES public.profiles(user_id) 
ON DELETE CASCADE;

ALTER TABLE public.friend_requests
ADD CONSTRAINT friend_requests_requested_id_fkey 
FOREIGN KEY (requested_id) 
REFERENCES public.profiles(user_id) 
ON DELETE CASCADE;

-- Add foreign key constraints to friendships table for better data integrity
ALTER TABLE public.friendships
ADD CONSTRAINT friendships_user_id_fkey 
FOREIGN KEY (user_id) 
REFERENCES public.profiles(user_id) 
ON DELETE CASCADE;

ALTER TABLE public.friendships
ADD CONSTRAINT friendships_friend_id_fkey 
FOREIGN KEY (friend_id) 
REFERENCES public.profiles(user_id) 
ON DELETE CASCADE;