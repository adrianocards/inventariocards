'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCards } from '@/lib/hooks/use-cards';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, Search, Frown } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import type { Card as CardType } from '@/lib/types';
import { useLanguage } from '@/contexts/LanguageContext';

export default function Home() {
  const { cards, loading } = useCards();
  const [searchTerm, setSearchTerm] = useState('');
  const [placeholderImage, setPlaceholderImage] = useState<string | undefined>();
  const { t } = useLanguage();

  useEffect(() => {
    const cardPlaceholder = PlaceHolderImages.find(p => p.id === 'card-placeholder');
    if (cardPlaceholder) {
      setPlaceholderImage(cardPlaceholder.imageUrl);
    }
  }, []);

  const filteredCards = useMemo(() => {
    if (!searchTerm) {
      return cards;
    }
    return cards.filter(
      (card) =>
        card.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        card.rarity.toLowerCase().includes(searchTerm.toLowerCase()) ||
        card.edition.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [cards, searchTerm]);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8 flex flex-col items-center justify-between gap-4 md:flex-row">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            type="text"
            placeholder={t('searchPlaceholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
            aria-label={t('searchLabel')}
          />
        </div>
        <Link href="/add" passHref>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            {t('addCardButton')}
          </Button>
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
          {Array.from({ length: 8 }).map((_, index) => (
            <Card key={index}>
              <CardHeader>
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="aspect-[4/5.6] w-full" />
              </CardContent>
              <CardFooter>
                 <Skeleton className="h-4 w-1/4" />
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : filteredCards.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
          {filteredCards.map((card: CardType) => (
            <Link key={card.id} href={`/cards/${card.id}`} passHref>
              <Card className="flex flex-col h-full overflow-hidden transition-all duration-300 hover:shadow-lg hover:scale-105">
                <CardHeader className="p-3">
                  <CardTitle className="font-headline truncate text-base">{card.name}</CardTitle>
                </CardHeader>
                <CardContent className="flex-grow flex flex-col justify-center p-3 pt-0">
                  <div className="aspect-[4/5.6] w-full relative overflow-hidden rounded-md bg-muted">
                    <Image
                      src={card.imageUrl || placeholderImage || '/placeholder.svg'}
                      alt={t('cardImageAlt').replace('{cardName}', card.name)}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, (max-width: 1280px) 16vw, 12.5vw"
                      className="object-cover"
                      data-ai-hint="card game"
                    />
                  </div>
                </CardContent>
                <CardFooter className="flex-col items-start text-xs text-muted-foreground p-3 pt-0">
                  <div className="flex justify-between w-full">
                    <span>{card.rarity}</span>
                    <span className="font-bold">x{card.quantity}</span>
                  </div>
                  <p className="text-xs">{card.edition}</p>
                </CardFooter>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <div className="mt-16 flex flex-col items-center justify-center text-center">
          <Frown className="h-16 w-16 text-muted-foreground" />
          <h2 className="mt-4 text-2xl font-headline font-semibold">{t('noCardsFoundTitle')}</h2>
          <p className="mt-2 text-muted-foreground">
            {searchTerm 
              ? t('noSearchResultsDescription').replace('{searchTerm}', searchTerm)
              : t('noCardsFoundDescription')
            }
          </p>
          {!searchTerm && (
             <Link href="/add" passHref>
                <Button className="mt-6">
                  <Plus className="mr-2 h-4 w-4" />
                  {t('addFirstCardButton')}
                </Button>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
