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
import { Textarea } from '@/components/ui/textarea';
import type { Card, CardData } from '@/lib/types';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Camera, Loader2, Trash2 } from 'lucide-react';
import { Card as UICard, CardContent } from './ui/card';
import { useLanguage } from '@/contexts/LanguageContext';

const formSchema = z.object({
  name: z.string().min(2, {
    message: 'O nome deve ter pelo menos 2 caracteres.',
  }),
  rarity: z.string().min(2, {
    message: 'A raridade deve ter pelo menos 2 caracteres.',
  }),
  edition: z.string().min(1, { message: 'A edição é obrigatória.' }),
  quantity: z.coerce.number().int().min(0, { message: 'A quantidade não pode ser negativa.' }),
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
  const { t } = useLanguage();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: initialData?.name || '',
      rarity: initialData?.rarity || '',
      edition: initialData?.edition || '',
      quantity: initialData?.quantity || 1,
      notes: initialData?.notes || '',
    },
  });

  useEffect(() => {
    // If the submission fails, we don't want to lose the user's selected image
    if (initialData?.imageUrl) {
      setImagePreview(initialData.imageUrl);
    }
  }, [initialData]);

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
    
    // If the user removed the image, the preview will be null
    if (imagePreview === null) {
      cardData.imageUrl = undefined;
      cardData.imagePath = initialData?.imagePath; // Keep path to allow deletion in the backend
    } else {
      cardData.imageUrl = imagePreview; // Keep existing or new preview
      cardData.imagePath = initialData?.imagePath;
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
                    <p className="mt-2 text-sm">{t('cardPhoto')}</p>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Button type="button" variant="outline" asChild>
                  <label htmlFor="imageUpload" className="cursor-pointer">
                    <Camera className="mr-2 h-4 w-4" />
                    {imagePreview ? t('changePhotoButton') : t('takePhotoButton')}
                  </label>
                </Button>
                <input id="imageUpload" type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                {imagePreview && (
                  <Button type="button" variant="destructive" size="icon" onClick={removeImage}>
                    <Trash2 className="h-4 w-4" />
                    <span className="sr-only">{t('removePhotoButton')}</span>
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
              <FormLabel>{t('cardNameLabel')}</FormLabel>
              <FormControl>
                <Input placeholder={t('cardNamePlaceholder')} {...field} />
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
                <FormLabel>{t('rarityLabel')}</FormLabel>
                <FormControl>
                  <Input placeholder={t('rarityPlaceholder')} {...field} />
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
                <FormLabel>{t('editionLabel')}</FormLabel>
                <FormControl>
                  <Input placeholder={t('editionPlaceholder')} {...field} />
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
              <FormLabel>{t('quantityLabel')}</FormLabel>
              <FormControl>
                <Input type="number" placeholder={t('quantityPlaceholder')} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('additionalNotesLabel')}</FormLabel>
              <FormControl>
                <Textarea
                  placeholder={t('additionalNotesPlaceholder')}
                  className="resize-none"
                  {...field}
                />
              </FormControl>
              <FormDescription>
                {t('additionalNotesDescription')}
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {t('savingCardButton')}
            </>
          ) : (
            t('saveCardButton')
          )}
        </Button>
      </form>
    </Form>
  );
}
