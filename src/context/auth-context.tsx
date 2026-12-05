import type { Session } from "@supabase/supabase-js";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  getSession as fetchSession,
  onAuthStateChange,
  signIn as signInWithEmail,
  signOut as signOutFromSupabase,
  signUp as signUpWithEmail,
} from "@/api/auth";

type AuthContextValue = {
  session: Session | null;
  isLoading: boolean;
  initializationError: string;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, username: string, password: string) => Promise<boolean>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function messageFromError(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [initializationError, setInitializationError] = useState("");

  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthStateChange((nextSession) => {
      if (!active) return;
      setSession(nextSession);
      setIsLoading(false);
    });

    void fetchSession()
      .then((currentSession) => {
        if (!active) return;
        setSession(currentSession);
        setInitializationError("");
      })
      .catch((error: unknown) => {
        if (!active) return;
        setInitializationError(messageFromError(error));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    setInitializationError("");
    const nextSession = await signInWithEmail(email, password);
    setSession(nextSession);
  }, []);

  const signUp = useCallback(
    async (email: string, username: string, password: string) => {
      setInitializationError("");
      const result = await signUpWithEmail(email, password, username);
      if (result.session) setSession(result.session);
      return result.session !== null;
    },
    [],
  );

  const signOut = useCallback(async () => {
    await signOutFromSupabase();
    setSession(null);
  }, []);

  const value = useMemo(
    () => ({ session, isLoading, initializationError, signIn, signUp, signOut }),
    [session, isLoading, initializationError, signIn, signUp, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
