import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { api } from "@/lib/api"; // ✅ make sure this exists (api.ts in src/lib)

// -----------------------------
// Define interfaces
// -----------------------------
interface User {
  id: string;
  email: string;
  display_name?: string;
}

interface Session {
  user: User;
  token: string;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signUp: (
    email: string,
    password: string,
    displayName: string
  ) => Promise<{ success?: boolean; error?: string }>;
  signIn: (
    email: string,
    password: string
  ) => Promise<{ success?: boolean; error?: string }>;
  signOut: () => void;
}

// -----------------------------
// Create context
// -----------------------------
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// -----------------------------
// Provider Component
// -----------------------------
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  // Load session on mount
  useEffect(() => {
    const storedSession = localStorage.getItem("session");
    if (storedSession) {
      const parsedSession = JSON.parse(storedSession);
      setUser(parsedSession.user);
      setSession(parsedSession);
    }
    setLoading(false);
  }, []);

  // -----------------------------
  // Sign Up
  // -----------------------------
  const signUp = async (email: string, password: string, displayName: string) => {
    try {
      const { user: newUser, token } = await api.auth.signup(email, password, displayName);

      const newSession = { user: newUser, token };
      setUser(newUser);
      setSession(newSession);
      localStorage.setItem("session", JSON.stringify(newSession));

      return { success: true };
    } catch (error: unknown) {
      if (error instanceof Error) {
        return { error: error.message };
      }
      return { error: "Signup failed. Please try again." };
    }
  };

  // -----------------------------
  // Sign In
  // -----------------------------
  const signIn = async (email: string, password: string) => {
    try {
      const { user: userData, token } = await api.auth.login(email, password);

      const newSession = { user: userData, token };
      setUser(userData);
      setSession(newSession);
      localStorage.setItem("session", JSON.stringify(newSession));

      return { success: true };
    } catch (error: unknown) {
      if (error instanceof Error) {
        return { error: error.message };
      }
      return { error: "Sign in failed. Please try again." };
    }
  };

  // -----------------------------
  // Sign Out
  // -----------------------------
  const signOut = () => {
    setUser(null);
    setSession(null);
    localStorage.removeItem("session");
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

// -----------------------------
// Custom Hook
// -----------------------------
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};
