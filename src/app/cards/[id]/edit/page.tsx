'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { CardForm } from '@/components/CardForm';
import { getCard, updateCard } from '@/lib/firebase/cards';
import type { Card, CardData } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function EditCardPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const cardId = params.id as string;

  const [card, setCard] = useState<Card | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (cardId) {
      getCard(cardId)
        .then((cardData) => {
          if (cardData) {
            setCard(cardData);
          } else {
            setError('Card não encontrado.');
          }
        })
        .catch(() => setError('Falha ao carregar o card para edição.'))
        .finally(() => setLoading(false));
    }
  }, [cardId]);

  const handleSubmit = async (data: CardData, imageFile: File | null) => {
    if (!cardId) return;
    setIsSubmitting(true);
    try {
      await updateCard(cardId, data, imageFile);
      toast({
        title: 'Sucesso!',
        description: 'As informações do card foram atualizadas.',
      });
      router.push(`/cards/${cardId}`);
    } catch (error) {
      console.error(error);
      toast({
        title: 'Erro',
        description: 'Não foi possível atualizar o card. Tente novamente.',
        variant: 'destructive',
      });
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
        Cancelar
      </Button>
      <h1 className="mb-6 text-3xl font-bold font-headline text-center">
        Editar Card
      </h1>
      {loading && <PageLoader />}
      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Erro</AlertTitle>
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
