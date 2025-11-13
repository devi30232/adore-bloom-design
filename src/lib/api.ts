const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Helper to get auth token
const getToken = () => localStorage.getItem('auth_token');

// Helper to make authenticated requests
const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
  const token = getToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${url}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || 'Request failed');
  }

  return response.json();
};

export const api = {
  // Authentication
  auth: {
    signup: async (email: string, password: string, displayName: string) => {
      const data = await fetchWithAuth('/auth/signup', {
        method: 'POST',
        body: JSON.stringify({ email, password, displayName }),
      });
      if (data.token) {
        localStorage.setItem('auth_token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
      }
      return data;
    },

    login: async (email: string, password: string) => {
      const data = await fetchWithAuth('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      if (data.token) {
        localStorage.setItem('auth_token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
      }
      return data;
    },

    logout: () => {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
    },

    getUser: () => {
      const userStr = localStorage.getItem('user');
      return userStr ? JSON.parse(userStr) : null;
    },

    getCurrentUser: async () => {
      return fetchWithAuth('/auth/me');
    },

    getProfile: async () => {
      return fetchWithAuth('/auth/me');
    },
  },

  // Mood Posts
  moods: {
    getAll: async () => {
      return fetchWithAuth('/moods');
    },

    getMy: async () => {
      return fetchWithAuth('/moods/my');
    },

    create: async (data: { content: string; emoji: string; mood_color: string; is_private: boolean }) => {
      return fetchWithAuth('/moods', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },

    delete: async (id: string) => {
      return fetchWithAuth(`/moods/${id}`, {
        method: 'DELETE',
      });
    },
  },

  // Profiles
  profiles: {
    get: async (userId: string) => {
      return fetchWithAuth(`/profiles/${userId}`);
    },

    update: async (data: { display_name?: string; bio?: string; avatar_url?: string }) => {
      const userStr = localStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : null;
      if (!user) throw new Error('Not authenticated');
      
      return fetchWithAuth(`/profiles/${user.id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
    },

    search: async (searchTerm: string) => {
      return fetchWithAuth(`/profiles/search?search=${encodeURIComponent(searchTerm)}`);
    },
  },

  // Friends
  friends: {
    getRequests: async () => {
      return fetchWithAuth('/friends/requests');
    },

    getSentRequests: async () => {
      return fetchWithAuth('/friends/requests/sent');
    },

    getSuggestions: async () => {
      return fetchWithAuth('/friends/suggestions');
    },

    sendRequest: async (receiverId: string) => {
      return fetchWithAuth('/friends/request', {
        method: 'POST',
        body: JSON.stringify({ receiverId }),
      });
    },

    acceptRequest: async (requestId: string) => {
      return fetchWithAuth(`/friends/request/${requestId}`, {
        method: 'PUT',
        body: JSON.stringify({ status: 'accepted' }),
      });
    },

    declineRequest: async (requestId: string) => {
      return fetchWithAuth(`/friends/request/${requestId}`, {
        method: 'PUT',
        body: JSON.stringify({ status: 'rejected' }),
      });
    },

    respondToRequest: async (requestId: string, status: 'accepted' | 'rejected') => {
      return fetchWithAuth(`/friends/request/${requestId}`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
    },

    getAll: async () => {
      return fetchWithAuth('/friends');
    },
  },

  // Reactions
  reactions: {
    add: async (postId: string, emoji: string) => {
      return fetchWithAuth('/reactions', {
        method: 'POST',
        body: JSON.stringify({ postId, emoji }),
      });
    },

    getAll: async () => {
      return fetchWithAuth('/reactions');
    },

    getForPost: async (postId: string) => {
      return fetchWithAuth(`/reactions/${postId}`);
    },
  },
};
