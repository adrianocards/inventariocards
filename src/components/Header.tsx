import Link from 'next/link';

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background shadow-sm">
      <div className="container mx-auto flex h-16 items-center px-4">
        <Link href="/" className="flex items-center gap-2">
          <h1 className="text-2xl font-bold font-headline text-primary">
            Inventário Cards
          </h1>
        </Link>
      </div>
    </header>
  );
}
