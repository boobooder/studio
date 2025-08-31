"use client";

import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { onAuthStateChanged, signOut as firebaseSignOut, setPersistence, browserSessionPersistence, User, getRedirectResult, FirebaseError } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter, usePathname } from 'next/navigation';
import { LoaderCircle } from 'lucide-react';
import { useToast } from './use-toast';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();

  useEffect(() => {
    // This single effect will run only once on mount.
    // It's responsible for the entire authentication flow.
    const processAuth = async () => {
      try {
        console.log("[AUTH DEBUG] Starting authentication process...");

        // 1. Set persistence. This is quick and can be awaited.
        await setPersistence(auth, browserSessionPersistence);
        console.log("[AUTH DEBUG] Auth persistence set to session.");

        // 2. Check for redirect result. This is the most crucial part.
        // It returns a result only if the user is coming back from a successful redirect.
        const result = await getRedirectResult(auth);

        if (result) {
          // If we have a result, a user has just signed in via redirect.
          // `onAuthStateChanged` will also fire, but we have the user info here.
          console.log("[AUTH DEBUG] getRedirectResult SUCCESS. User:", result.user.uid);
          // The user state will be set by the onAuthStateChanged listener below.
        } else {
          // This is the normal case for a user who is already logged in or not logged in at all.
          console.log("[AUTH DEBUG] No redirect result found. Waiting for onAuthStateChanged.");
        }
      } catch (error: any) {
        console.error("[AUTH DEBUG] Error during getRedirectResult:", error);
        if (error.code === 'auth/unauthorized-domain') {
           const unauthorizedDomain = window.location.hostname;
            console.error(
              `
              ======================================================================
              [FIREBASE AUTH HELP]: The current domain is not authorized.
              
              DOMAIN TO ADD: ${unauthorizedDomain}
              
              Please add this domain to the list of authorized domains in your
              Firebase console under:
              Authentication > Settings > Authorized domains
              ======================================================================
              `
            );
            toast({
              title: "Login Failed: Unauthorized Domain",
              description: `The domain "${unauthorizedDomain}" is not authorized. Please add it to your Firebase project's settings.`,
              variant: "destructive",
              duration: 15000,
            });
        } else {
           toast({
              title: "Login Failed",
              description: "An unexpected error occurred during sign-in. Please check the console and try again.",
              variant: "destructive",
          });
        }
      }

      // 3. Set up the onAuthStateChanged listener. This will be the final source of truth for the user's auth state.
      // It will fire after getRedirectResult has been processed.
      const unsubscribe = onAuthStateChanged(auth, (user) => {
        console.log("[AUTH DEBUG] onAuthStateChanged triggered. User:", user?.uid || null);
        setUser(user);
        // We only stop loading after the first auth state has been determined.
        setLoading(false);
      });

      return () => {
        console.log("[AUTH DEBUG] Cleaning up auth listener.");
        unsubscribe();
      };
    };

    processAuth();
  }, [toast]); // Dependencies are empty to ensure it runs only once. `toast` is stable.

  useEffect(() => {
    // This effect handles all redirection logic based on the FINAL auth state.
    // It will only run when `loading` becomes false.
    if (!loading) {
      if (user && pathname === '/login') {
        console.log("[AUTH DEBUG] User is logged in and on login page, redirecting to /");
        router.push('/');
      } else if (!user && pathname !== '/login') {
        console.log("[AUTH DEBUG] User is not logged in and not on login page, redirecting to /login");
        router.push('/login');
      }
    }
  }, [user, loading, pathname, router]);

  const signOut = async () => {
    await firebaseSignOut(auth);
    // Redirection to /login will be handled by the effect above after state changes.
  };
  
  const value = { user, loading, signOut };

  // Show a loader while authentication status is being determined.
  // This prevents rendering the app in an intermediate state.
  if (loading) {
      return (
          <div className="flex min-h-screen w-full flex-col items-center justify-center bg-background">
              <LoaderCircle className="h-12 w-12 animate-spin text-primary" />
              <p className="mt-4 text-muted-foreground">Authenticating...</p>
          </div>
      );
  }

  // Render children only when not loading and the correct auth state is known.
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
