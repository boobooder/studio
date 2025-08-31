"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { signInWithPopup, GoogleAuthProvider, signInAnonymously } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Wallet, User, LoaderCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [loadingGoogle, setLoadingGoogle] = useState(false);
  const [loadingGuest, setLoadingGuest] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleGoogleSignIn = async () => {
    setLoadingGoogle(true);
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      router.push("/");
    } catch (error: any) {
      if (isMounted) {
          if (error.code === 'auth/popup-closed-by-user') {
              toast({
                title: "Login Canceled",
                description: "The sign-in window was closed before completing the process.",
                variant: "destructive",
              });
          } else {
            console.error("Error during Google sign-in:", error);
            toast({
              title: "Login Failed",
              description: "Something went wrong during Google sign-in. Please try again.",
              variant: "destructive",
            });
          }
      }
    } finally {
      if (isMounted) {
        setLoadingGoogle(false);
      }
    }
  };

  const handleGuestSignIn = async () => {
    setLoadingGuest(true);
    try {
      await signInAnonymously(auth);
      router.push("/");
    } catch (error) {
      console.error("Error during guest sign-in:", error);
       toast({
        title: "Login Failed",
        description: "Something went wrong during guest sign-in. Please try again.",
        variant: "destructive",
      });
    } finally {
      if (isMounted){
        setLoadingGuest(false);
      }
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
       <div className="absolute top-8 flex items-center gap-2 text-lg font-semibold text-primary">
            <Wallet className="h-6 w-6" />
            <span className="font-headline text-2xl">BudgetWise</span>
        </div>
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-2xl">Login</CardTitle>
          <CardDescription>Choose a login method to access your dashboard.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <Button onClick={handleGoogleSignIn} disabled={loadingGoogle || loadingGuest} className="w-full">
            {loadingGoogle ? <LoaderCircle className="animate-spin" /> : <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512"><path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 126 23.4 172.9 61.9l-76.2 64.5C308.6 106.5 280.2 96 248 96c-84.3 0-152.3 68.4-152.3 160s68 160 152.3 160c92.2 0 131.3-64.4 136.8-98.2H248v-85.3h236.1c2.3 12.7 3.9 26.9 3.9 41.2z"></path></svg>}
            Sign in with Google
          </Button>
          <Button onClick={handleGuestSignIn} variant="secondary" disabled={loadingGuest || loadingGoogle} className="w-full">
             {loadingGuest ? <LoaderCircle className="animate-spin" /> : <User />}
            Continue as Guest
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
