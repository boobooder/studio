"use client";

import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { onAuthStateChanged, signOut as firebaseSignOut, setPersistence, browserSessionPersistence, User, getRedirectResult } from 'firebase/auth';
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

// Set persistence outside of the component render cycle
setPersistence(auth, browserSessionPersistence);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();

  useEffect(() => {
    // This handles the result from a redirect sign-in
    getRedirectResult(auth)
      .then((result) => {
        if (result && result.user) {
          // User signed in.
          router.push('/');
        }
      })
      .catch((error) => {
        // Handle Errors here.
        console.error("Error getting redirect result:", error);
        toast({
          title: "Login Failed",
          description: "Something went wrong during sign-in. Please try again.",
          variant: "destructive",
        });
      })
      .finally(() => {
         // The onAuthStateChanged will handle setting the user and loading state
      });
      
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [router, toast]);

  useEffect(() => {
    // This effect handles redirection for protected routes
    if (!loading && !user && pathname !== '/login') {
      router.push('/login');
    }
  }, [user, loading, pathname, router]);


  const signOut = async () => {
    await firebaseSignOut(auth);
    router.push('/login');
  };
  
  const value = { user, loading, signOut };

  // Show a loader while authentication status is being determined,
  // or while redirecting.
  if (loading) {
      return (
          <div className="flex min-h-screen w-full flex-col items-center justify-center">
              <LoaderCircle className="h-12 w-12 animate-spin text-primary" />
          </div>
      );
  }

  // Prevent login page from flashing if user is already logged in
  if (user && pathname === '/login') {
    // Redirect immediately if the user is logged in and on the login page
    router.push('/');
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
