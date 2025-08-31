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
    // Set persistence at the start of the app.
    setPersistence(auth, browserSessionPersistence).catch((error) => {
      console.error("Failed to set auth persistence:", error);
    });

    const handleRedirectResult = async () => {
      console.log("[AUTH DEBUG] Checking for redirect result...");
      try {
        const result = await getRedirectResult(auth);
        if (result && result.user) {
          console.log("[AUTH DEBUG] Redirect result found. User:", result.user.uid);
          // User signed in via redirect.
          // The onAuthStateChanged listener will handle setting user state and redirection.
          // No router.push('/') needed here to avoid race conditions.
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
      } finally {
        // After processing redirect, let onAuthStateChanged handle the rest.
        // It's safer to let onAuthStateChanged be the single source of truth for loading state.
      }
    };
    
    // We must process the redirect result before setting up the auth state listener.
    handleRedirectResult().then(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
          console.log("[AUTH DEBUG] onAuthStateChanged triggered. User:", user?.uid || null);
          setUser(user);
          setLoading(false);
        });
        return () => unsubscribe();
    });

  }, [router, toast]);

  useEffect(() => {
    // This effect handles all redirection logic to prevent "setstate-in-render" errors.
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
    router.push('/login');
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

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
