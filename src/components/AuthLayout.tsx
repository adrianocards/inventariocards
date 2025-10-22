'use client';

import { useLanguage } from "@/contexts/LanguageContext";
import { LanguageSwitcher } from "./LanguageSwitcher";

export function AuthLayout({ children }: { children: React.ReactNode }) {
  const { t } = useLanguage();
  return (
    <div id="auth-layout" className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-50 w-full">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <h1 className="text-2xl font-bold font-headline text-primary">
            {t('appName')}
          </h1>
          <LanguageSwitcher />
        </div>
      </header>
      <main className="flex-1 flex items-center justify-center p-4">
        {children}
      </main>
    </div>
  );
}
