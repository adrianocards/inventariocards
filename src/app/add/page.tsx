'use client';

import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { CardForm } from '@/components/CardForm';
import { addCard } from '@/lib/firebase/cards';
import type { CardData } from '@/lib/types';
import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

export default function AddCardPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { t } = useLanguage();

  const handleSubmit = async (data: CardData, imageFile: File | null) => {
    setIsSubmitting(true);
    try {
      await addCard(data, imageFile);
      toast({
        title: t('addSuccessToastTitle'),
        description: t('addSuccessToastDescription'),
      });
      router.push('/');
    } catch (error) {
      console.error(error);
      toast({
        title: t('addErrorToastTitle'),
        description: t('addErrorToastDescription'),
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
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
