'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { onAuthStateChanged, signOut, User, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter, usePathname } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from './LanguageContext';
import { Skeleton } from '@/components/ui/skeleton';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  logout: (redirect?: boolean) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const publicPaths = ['/login', '/register', '/forgot-password', '/verify-email'];

function AuthLoader() {
  return (
    <div className="flex items-center justify-center min-h-screen w-full bg-background">
      <div className="w-full max-w-md mx-auto p-8 space-y-8">
        <div className='flex justify-center'>
            <Skeleton className="h-8 w-48" />
        </div>
        <div className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
        </div>
        <div className="space-y-4">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
        </div>
      </div>
    </div>
  );
}


export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();
  const { t } = useLanguage();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (loading) return;

    const isPublicPath = publicPaths.includes(pathname);

    if (user) {
      if (!user.emailVerified) {
        if (pathname !== '/verify-email') {
          router.push('/verify-email');
        }
      } else if (isPublicPath) {
        router.push('/');
      }
    } else if (!isPublicPath) {
      router.push('/login');
    }
  }, [user, loading, pathname, router]);

  const logout = async (redirect = true) => {
    try {
      await signOut(auth);
      if (redirect) {
        router.push('/login');
      }
    } catch (error) {
      console.error("Error signing out: ", error);
      toast({
        title: t('errorAlertTitle'),
        description: t('genericAuthError'),
        variant: 'destructive',
      });
    }
  };

  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      router.push('/');
    } catch (error: any) {
      console.error("Google sign in error", error);
      toast({
        title: t('errorAlertTitle'),
        description: t((error.code as keyof ReturnType<typeof useLanguage>['translations']) || 'genericAuthError'),
        variant: 'destructive',
      });
    }
  };

  const isPublicPath = publicPaths.includes(pathname);

  if (loading && !isPublicPath) {
    return <AuthLoader />;
  }

  return (
    <AuthContext.Provider value={{ user, loading, logout, loginWithGoogle }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
