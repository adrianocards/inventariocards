import Link from 'next/link';
import { LanguageSwitcher } from './LanguageSwitcher';
import { useLanguage } from '@/contexts/LanguageContext';

export function Header() {
  const { t } = useLanguage();
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background shadow-sm">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <h1 className="text-2xl font-bold font-headline text-primary">
            {t('appName')}
          </h1>
        </Link>
        <LanguageSwitcher />
      </div>
    </header>
  );
}
