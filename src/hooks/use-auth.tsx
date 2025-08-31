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
      console.log("Failed to set persistence", error);
    });

    const handleRedirectResult = async () => {
      try {
        const result = await getRedirectResult(auth);
        if (result && result.user) {
          // User signed in via redirect.
          // The onAuthStateChanged listener below will handle setting the user.
          // We just need to ensure we redirect them to the main page.
          router.push('/');
        }
      } catch (error: any) {
        console.error("Error getting redirect result:", error);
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
        // This part is tricky. We set loading to false here, but onAuthStateChanged
        // might still be running. The logic below handles the final state.
      }
    };
    
    handleRedirectResult();
      
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [router, toast]);

  useEffect(() => {
    // This effect handles all redirection logic to prevent "setstate-in-render" errors.
    if (!loading) {
      if (user && pathname === '/login') {
        // If user is logged in and on the login page, redirect to home.
        router.push('/');
      } else if (!user && pathname !== '/login') {
        // If user is not logged in and not on the login page, redirect to login.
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
  // We also ensure that if a redirect is happening, we show a loader.
  if (loading || (!loading && user && pathname === '/login') || (!loading && !user && pathname !== '/login')) {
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
