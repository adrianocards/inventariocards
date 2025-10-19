'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import type { Card, CardData } from '@/lib/types';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Camera, Loader2, Trash2 } from 'lucide-react';
import { Card as UICard, CardContent } from './ui/card';

const formSchema = z.object({
  name: z.string().min(2, {
    message: 'O nome deve ter pelo menos 2 caracteres.',
  }),
  rarity: z.string().min(2, {
    message: 'A raridade deve ter pelo menos 2 caracteres.',
  }),
  edition: z.string().min(1, { message: 'A edição é obrigatória.' }),
  quantity: z.coerce.number().int().min(0, { message: 'A quantidade não pode ser negativa.' }),
  condition: z.enum(['bom', 'médio', 'ruim'], {
    required_error: 'Selecione a condição do card.',
  }),
  year: z.coerce.number().int().min(1990, { message: 'O ano deve ser após 1990.' }).max(new Date().getFullYear() + 1, { message: 'O ano não pode ser no futuro.' }),
  marketValue: z.coerce.number().min(0, { message: 'O valor não pode ser negativo.' }),
  notes: z.string().max(500, { message: 'A descrição não pode ter mais de 500 caracteres.' }).optional(),
});

type CardFormProps = {
  initialData?: Card;
  onSubmit: (data: CardData, imageFile: File | null) => Promise<void>;
  isSubmitting: boolean;
};

export function CardForm({ initialData, onSubmit, isSubmitting }: CardFormProps) {
  const [imagePreview, setImagePreview] = useState<string | null>(initialData?.imageUrl || null);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: initialData?.name || '',
      rarity: initialData?.rarity || '',
      edition: initialData?.edition || '',
      quantity: initialData?.quantity || 1,
      condition: initialData?.condition || undefined,
      year: initialData?.year || new Date().getFullYear(),
      marketValue: initialData?.marketValue || 0,
      notes: initialData?.notes || '',
    },
  });

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  const onFormSubmit = (values: z.infer<typeof formSchema>) => {
    const cardData: CardData = {
        ...values,
        notes: values.notes || "",
    };
    if(initialData) {
        cardData.imageUrl = imagePreview || undefined;
        cardData.imagePath = initialData.imagePath;
    }
    onSubmit(cardData, imageFile);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onFormSubmit)} className="space-y-8">
        <UICard>
          <CardContent className="p-6">
            <div className="flex flex-col items-center gap-4">
              <div className="relative w-48 h-64 rounded-lg border-2 border-dashed border-muted-foreground flex items-center justify-center bg-muted/50 overflow-hidden">
                {imagePreview ? (
                  <Image src={imagePreview} alt="Pré-visualização do card" layout="fill" objectFit="cover" />
                ) : (
                  <div className="text-center text-muted-foreground p-4">
                    <Camera className="mx-auto h-10 w-10" />
                    <p className="mt-2 text-sm">Foto do card</p>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Button type="button" variant="outline" asChild>
                  <label htmlFor="imageUpload" className="cursor-pointer">
                    <Camera className="mr-2 h-4 w-4" />
                    {imagePreview ? "Trocar foto" : "Tirar foto"}
                  </label>
                </Button>
                <input id="imageUpload" type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                {imagePreview && (
                  <Button type="button" variant="destructive" size="icon" onClick={removeImage}>
                    <Trash2 className="h-4 w-4" />
                    <span className="sr-only">Remover foto</span>
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </UICard>

        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nome do Card</FormLabel>
              <FormControl>
                <Input placeholder="Ex: Dragão Branco de Olhos Azuis" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <FormField
            control={form.control}
            name="rarity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Raridade</FormLabel>
                <FormControl>
                  <Input placeholder="Ex: Rara, Super Rara" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="edition"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Edição</FormLabel>
                <FormControl>
                  <Input placeholder="Ex: 1ª Edição" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="quantity"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Quantidade</FormLabel>
              <FormControl>
                <Input type="number" placeholder="Ex: 1" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <h2 className="text-xl font-headline border-b pb-2">Detalhes do Card</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FormField
              control={form.control}
              name="condition"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Estado do Card</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione a condição" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="bom">Bom</SelectItem>
                      <SelectItem value="médio">Médio</SelectItem>
                      <SelectItem value="ruim">Ruim</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="year"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Ano de Criação</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="Ex: 1999" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="marketValue"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Valor Médio (R$)</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.01" placeholder="Ex: 50.00" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
        </div>
        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Descrição Adicional</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Detalhes sobre o card, histórico, etc."
                  className="resize-none"
                  {...field}
                />
              </FormControl>
              <FormDescription>
                Qualquer informação extra sobre o card.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Salvando...
            </>
          ) : (
            'Salvar Card'
          )}
        </Button>
      </form>
    </Form>
  );
}
