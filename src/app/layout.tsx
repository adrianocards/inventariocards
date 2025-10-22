'use client';

import { useEffect } from 'react';
import './globals.css';
import { cn } from '@/lib/utils';
import { Toaster } from '@/components/ui/toaster';
import { Header } from '@/components/Header';
import { LanguageProvider, useLanguage } from '@/contexts/LanguageContext';
import { AuthProvider } from '@/contexts/AuthContext';
import { usePathname } from 'next/navigation';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener';

const publicPaths = ['/login', '/register', '/forgot-password', '/verify-email'];

function AppWithProviders({ children }: { children: React.ReactNode }) {
  const { t, language } = useLanguage();
  const pathname = usePathname();

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = t('appName');
  }, [language, t]);
  
  if (publicPaths.includes(pathname)) {
    return <>{children}</>;
  }


  return (
    <>
      <div className="relative flex min-h-screen w-full flex-col">
        <Header />
        <main className="flex-1">{children}</main>
      </div>
      <Toaster />
    </>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="h-full dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=PT+Sans:wght@400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className={cn(
          'h-full font-body antialiased',
          'bg-background text-foreground'
        )}
      >
        <FirebaseErrorListener />
        <LanguageProvider>
          <AuthProvider>
            <AppWithProviders>{children}</AppWithProviders>
             <Toaster />
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
