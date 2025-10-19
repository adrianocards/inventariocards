'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { getCard, deleteCard } from '@/lib/firebase/cards';
import { useToast } from '@/hooks/use-toast';
import type { Card } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Edit, Trash2, Calendar, Tag, Box, Star, DollarSign, BookOpen, Hash } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';
import { DeleteCardDialog } from '@/components/DeleteCardDialog';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function CardDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const cardId = params.id as string;

  const [card, setCard] = useState<Card | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  
  const [placeholderImage, setPlaceholderImage] = useState<string | undefined>();

  useEffect(() => {
    const cardPlaceholder = PlaceHolderImages.find(p => p.id === 'card-placeholder');
    if (cardPlaceholder) {
      setPlaceholderImage(cardPlaceholder.imageUrl);
    }
  }, []);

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
        .catch(() => setError('Falha ao carregar o card.'))
        .finally(() => setLoading(false));
    }
  }, [cardId]);

  const handleDelete = async () => {
    if (cardId) {
      try {
        await deleteCard(cardId);
        toast({
          title: 'Sucesso!',
          description: 'O card foi excluído do seu inventário.',
        });
        router.push('/');
      } catch (e) {
        toast({
          title: 'Erro',
          description: 'Não foi possível excluir o card. Tente novamente.',
          variant: 'destructive',
        });
      }
    }
  };

  const conditionVariant = (condition: string) => {
    switch (condition) {
      case 'bom':
        return 'default';
      case 'médio':
        return 'secondary';
      case 'ruim':
        return 'destructive';
      default:
        return 'outline';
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
              <Skeleton className="h-6 w-full" />
              <Skeleton className="h-6 w-1/2" />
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
          <AlertTitle>Erro</AlertTitle>
          <AlertDescription>{error || 'Não foi possível carregar as informações do card.'}</AlertDescription>
        </Alert>
        <Button variant="outline" className="mt-4" onClick={() => router.push('/')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar para o inventário
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="container mx-auto max-w-5xl px-4 py-8">
        <Button variant="ghost" className="mb-6" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar
        </Button>

        <div className="grid md:grid-cols-5 gap-8 lg:gap-12">
          <div className="md:col-span-2">
            <div className="aspect-[4/5.6] w-full relative overflow-hidden rounded-xl shadow-lg bg-muted">
              <Image
                src={card.imageUrl || placeholderImage || '/placeholder.svg'}
                alt={`Imagem do card ${card.name}`}
                fill
                sizes="(max-width: 768px) 100vw, 40vw"
                className="object-cover"
                data-ai-hint="card game"
              />
            </div>
          </div>

          <div className="md:col-span-3">
            <h1 className="font-headline text-4xl font-bold mb-2">{card.name}</h1>
            <p className="text-xl text-muted-foreground mb-6">{card.rarity}</p>

            <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                <div className="flex items-center gap-2"><Box className="h-4 w-4 text-primary" /><span className="font-semibold">Edição:</span> {card.edition}</div>
                <div className="flex items-center gap-2"><Hash className="h-4 w-4 text-primary" /><span className="font-semibold">Quantidade:</span> {card.quantity}</div>
                <div className="flex items-center gap-2"><Calendar className="h-4 w-4 text-primary" /><span className="font-semibold">Ano:</span> {card.year}</div>
                <div className="flex items-center gap-2"><DollarSign className="h-4 w-4 text-primary" /><span className="font-semibold">Valor:</span> R$ {card.marketValue.toFixed(2)}</div>
                <div className="flex items-center gap-2 col-span-2">
                    <Star className="h-4 w-4 text-primary" />
                    <span className="font-semibold">Condição:</span> 
                    <Badge variant={conditionVariant(card.condition)}>{card.condition}</Badge>
                </div>
            </div>

            {card.notes && (
              <div className="bg-muted/50 p-4 rounded-lg">
                <h3 className="font-semibold font-headline mb-2">Descrição Adicional</h3>
                <p className="text-muted-foreground whitespace-pre-wrap">{card.notes}</p>
              </div>
            )}
            
            <div className="mt-8 flex gap-4">
              <Link href={`/cards/${card.id}/edit`} passHref>
                <Button variant="outline" className="flex-1">
                  <Edit className="mr-2 h-4 w-4" />
                  Editar
                </Button>
              </Link>
              <Button variant="destructive" className="flex-1" onClick={() => setIsDeleteDialogOpen(true)}>
                <Trash2 className="mr-2 h-4 w-4" />
                Excluir
              </Button>
            </div>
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
