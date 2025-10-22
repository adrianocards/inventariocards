'use client';

import { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { CardForm } from '@/components/CardForm';
import { updateCard } from '@/lib/firebase/cards';
import type { CardData } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCard } from '@/lib/hooks/use-card';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';

export default function EditCardPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const cardId = params.id as string;
  const { t } = useLanguage();
  const { user } = useAuth();

  const { card, loading, error } = useCard(cardId);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (data: CardData, imageFile: File | null) => {
    if (!user) {
        toast({
            title: 'Authentication Error',
            description: 'You must be logged in to edit a card.',
            variant: 'destructive',
        });
        return;
    }

    if (!card || card.userId !== user.uid) {
        toast({
            title: 'Permission Denied',
            description: 'You do not have permission to edit this card.',
            variant: 'destructive',
        });
        return;
    }


    setIsSubmitting(true);
    try {
      const cardDataWithUser = { ...data, userId: user.uid };
      await updateCard(cardId, cardDataWithUser, imageFile);
      toast({
        title: t('updateSuccessToastTitle'),
        description: t('updateSuccessToastDescription'),
      });
      router.push('/');
    } catch (error) {
      // This catch block is for unexpected errors, not permission errors.
      console.error(error);
      toast({
        title: t('updateErrorToastTitle'),
        description: t('updateErrorToastDescription'),
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const PageLoader = () => (
     <div className="space-y-8">
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-10 w-full" />
        <div className="grid grid-cols-2 gap-8">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
        </div>
        <Skeleton className="h-10 w-full" />
        <div className="grid grid-cols-3 gap-8">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
        </div>
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-12 w-full" />
     </div>
  );

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8">
      <Button variant="ghost" className="mb-4 -ml-4" onClick={() => router.back()}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        {t('cancelButton')}
      </Button>
      <h1 className="mb-6 text-3xl font-bold font-headline text-center">
        {t('editCardTitle')}
      </h1>
      {loading && <PageLoader />}
      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>{t('errorAlertTitle')}</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {!loading && !error && card && (
        <CardForm
          initialData={card}
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
        />
      )}
    </div>
  );
}
