'use client';

import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { CardForm } from '@/components/CardForm';
import { addCard } from '@/lib/firebase/cards';
import type { CardData } from '@/lib/types';
import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';

export default function AddCardPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { t } = useLanguage();
  const { user } = useAuth();

  const handleSubmit = async (data: CardData, imageFile: File | null) => {
    if (!user) {
        toast({
            title: 'Authentication Error',
            description: 'You must be logged in to add a card.',
            variant: 'destructive',
        });
        return;
    }

    setIsSubmitting(true);
    
    const cardDataWithUser = { ...data, userId: user.uid };
    
    addCard(cardDataWithUser, imageFile).then((newCardId) => {
        // This block will only execute on success.
        // The error is handled by the global error emitter.
        if (newCardId) {
            toast({
                title: t('addSuccessToastTitle'),
                description: t('addSuccessToastDescription'),
            });
            router.push('/');
        } else {
            // In case of a permission error emitted by addCard, 
            // isSubmitting should be reset to allow the user to try again.
            setIsSubmitting(false);
        }
    });
  };

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold font-headline text-center">
        {t('addCardTitle')}
      </h1>
      <CardForm onSubmit={handleSubmit} isSubmitting={isSubmitting} />
    </div>
  );
}
