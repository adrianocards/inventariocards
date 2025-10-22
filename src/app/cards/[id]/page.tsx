'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { deleteCard } from '@/lib/firebase/cards';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Edit, Trash2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';
import { DeleteCardDialog } from '@/components/DeleteCardDialog';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useCard } from '@/lib/hooks/use-card';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';

export default function CardDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const cardId = params.id as string;
  const { t } = useLanguage();
  const { user } = useAuth();

  const { card, loading, error } = useCard(cardId);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  
  const [placeholderImage, setPlaceholderImage] = useState<string | undefined>();

  useEffect(() => {
    const cardPlaceholder = PlaceHolderImages.find(p => p.id === 'card-placeholder');
    if (cardPlaceholder) {
      setPlaceholderImage(cardPlaceholder.imageUrl);
    }
  }, []);

  const handleDelete = async () => {
    if (!card) return;

    if (!user || card.userId !== user.uid) {
        toast({
            title: 'Permission Denied',
            description: 'You do not have permission to delete this card.',
            variant: 'destructive',
        });
        return;
    }

    try {
      await deleteCard(card);
      toast({
        title: t('deleteSuccessToastTitle'),
        description: t('deleteSuccessToastDescription'),
      });
      router.push('/');
    } catch (e) {
      // This catch block is for unexpected errors, not permission errors.
      toast({
        title: t('deleteErrorToastTitle'),
        description: t('deleteErrorToastDescription'),
        variant: 'destructive',
      });
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <Skeleton className="h-8 w-32 mb-8" />
        <div className="grid md:grid-cols-2 gap-8">
          <Skeleton className="aspect-[4/5.6] w-full rounded-lg" />
          <div className="space-y-6">
            <Skeleton className="h-10 w-3/4" />
            <div className="space-y-3">
              <Skeleton className="h-6 w-full" />
              <Skeleton className="h-6 w-2/3" />
            </div>
            <Skeleton className="h-20 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !card) {
    return (
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>{t('errorAlertTitle')}</AlertTitle>
          <AlertDescription>{error || t('loadCardError')}</AlertDescription>
        </Alert>
        <Button variant="outline" className="mt-4" onClick={() => router.push('/')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t('backButton')}
        </Button>
      </div>
    );
  }

  const isOwner = user && card.userId === user.uid;

  return (
    <>
      <div className="container mx-auto max-w-5xl px-4 py-8">
        <Button variant="ghost" className="mb-6" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t('backButton')}
        </Button>

        <div className="grid md:grid-cols-5 gap-8 lg:gap-12">
          <div className="md:col-span-2">
            <div className="aspect-[4/5.6] w-full relative overflow-hidden rounded-xl shadow-lg bg-muted">
              <Image
                src={card.imageUrl || placeholderImage || '/placeholder.svg'}
                alt={t('cardImageAlt').replace('{cardName}', card.name)}
                fill
                sizes="(max-width: 768px) 100vw, 40vw"
                className="object-cover"
                data-ai-hint="card game"
              />
            </div>
          </div>

          <div className="md:col-span-3">
            <div className="space-y-4">
              <div>
                <h2 className="text-sm font-medium text-muted-foreground">{t('cardNameLabel')}</h2>
                <p className="font-headline text-4xl font-bold">{card.name}</p>
              </div>
               <div>
                <h2 className="text-sm font-medium text-muted-foreground">{t('rarityLabel')}</h2>
                <p className="text-xl text-foreground">{card.rarity}</p>
              </div>
              <div>
                <h2 className="text-sm font-medium text-muted-foreground">{t('editionLabel')}</h2>
                <p className="text-xl text-foreground">{card.edition}</p>
              </div>
              <div>
                <h2 className="text-sm font-medium text-muted-foreground">{t('quantityLabel')}</h2>
                <p className="text-xl font-bold text-foreground">x{card.quantity}</p>
              </div>
            </div>

            {card.notes && (
              <div className="bg-muted/50 p-4 rounded-lg mt-6">
                <h3 className="font-semibold font-headline mb-2">{t('additionalDescriptionLabel')}</h3>
                <p className="text-muted-foreground whitespace-pre-wrap">{card.notes}</p>
              </div>
            )}
            
            {isOwner && <div className="mt-8 flex gap-4">
              <Link href={`/cards/${card.id}/edit`} passHref>
                <Button variant="outline" className="flex-1">
                  <Edit className="mr-2 h-4 w-4" />
                  {t('editButton')}
                </Button>
              </Link>
              <Button variant="destructive" className="flex-1" onClick={() => setIsDeleteDialogOpen(true)}>
                <Trash2 className="mr-2 h-4 w-4" />
                {t('deleteButton')}
              </Button>
            </div>}
          </div>
        </div>
      </div>
      <DeleteCardDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDelete}
      />
    </>
  );
}
