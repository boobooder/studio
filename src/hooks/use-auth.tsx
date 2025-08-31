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
  const [isMounted, setIsMounted] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted) return;

    const processAuth = async () => {
      try {
        await setPersistence(auth, browserSessionPersistence);
        console.log("[AUTH DEBUG] Auth persistence set.");

        const result = await getRedirectResult(auth);
        console.log("0000 ", result)
        if (result) {
          console.log("1111 ")
          console.log("[AUTH DEBUG] getRedirectResult SUCCESS. User:", result.user.uid);
        } else {
          console.log("2222 ")
           console.log("[AUTH DEBUG] No redirect result found. Setting up onAuthStateChanged.");
        }
      } catch (error: any) {
        console.error("[AUTH DEBUG] Error during getRedirectResult or persistence setting:", error);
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
              description: `An unexpected error occurred during sign-in: ${error.message}. Please check the console and try again.`,
              variant: "destructive",
          });
        }
      }

      const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
        console.log("[AUTH DEBUG] onAuthStateChanged triggered. User:", currentUser?.uid || null);
        setUser(currentUser);
        setLoading(false);
      });

      return () => {
        console.log("[AUTH DEBUG] Cleaning up auth listener.");
        unsubscribe();
      };
    };

    processAuth();
  }, [isMounted, toast]);

  useEffect(() => {
    if (!isMounted || loading) return;

    if (user && pathname === '/login') {
      console.log("[AUTH DEBUG] User is logged in and on login page, redirecting to /");
      router.push('/');
    } else if (!user && pathname !== '/login') {
      console.log("[AUTH DEBUG] User is not logged in and not on login page, redirecting to /login");
      router.push('/login');
    }
  }, [user, loading, pathname, router, isMounted]);

  const signOut = async () => {
    await firebaseSignOut(auth);
    router.push('/login');
  };
  
  const value = { user, loading, signOut };

  // Before the component has mounted on the client, we can't know the auth state.
  // To prevent hydration errors, we render a loading screen on the server and during initial client render.
  if (!isMounted || loading) {
      return (
          <div className="flex min-h-screen w-full flex-col items-center justify-center bg-background">
              <LoaderCircle className="h-12 w-12 animate-spin text-primary" />
              <p className="mt-4 text-muted-foreground">Authenticating...</p>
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
