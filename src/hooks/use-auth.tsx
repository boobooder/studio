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
    // This effect runs once on mount to handle the entire auth flow.
    const processAuth = async () => {
      await setPersistence(auth, browserSessionPersistence).catch((error) => {
        console.error("Failed to set auth persistence:", error);
      });

      // 1. Process redirect result FIRST.
      try {
        console.log("[AUTH DEBUG] Checking for redirect result...");
        const result = await getRedirectResult(auth);
        if (result) {
          console.log("[AUTH DEBUG] Redirect result found. User:", result.user.uid);
          // If a result is found, onAuthStateChanged will handle the user state.
          // No need to manually set user here.
        } else {
            console.log("[AUTH DEBUG] No redirect result found. This is normal on initial page load.");
        }
      } catch (error: any) {
        console.error("[AUTH DEBUG] Error processing redirect result:", error);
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
                description: "Something went wrong during sign-in. Please try again.",
                variant: "destructive",
            });
        }
      }

      // 2. Set up the onAuthStateChanged listener.
      // This will be the single source of truth for the user state.
      const unsubscribe = onAuthStateChanged(auth, (user) => {
        console.log("[AUTH DEBUG] onAuthStateChanged triggered. User:", user?.uid || null);
        setUser(user);
        setLoading(false); // Stop loading ONLY AFTER the auth state is confirmed.
      });

      return () => unsubscribe();
    };

    processAuth();
  }, []); // The empty dependency array ensures this runs only once.

  useEffect(() => {
    // This effect handles all redirection logic based on the final auth state.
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
    // Redirection to /login will be handled by the effect above.
  };
  
  const value = { user, loading, signOut };

  // Show a loader while authentication status is being determined.
  if (loading) {
      return (
          <div className="flex min-h-screen w-full flex-col items-center justify-center">
              <LoaderCircle className="h-12 w-12 animate-spin text-primary" />
          </div>
      );
  }

  // Render children only when not loading and redirection logic has been evaluated
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
