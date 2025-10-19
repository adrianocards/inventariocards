'use client';

import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage';
import { storage } from '@/lib/firebase';
import { getDb } from '@/lib/indexedDB';
import type { CardData, Card } from '@/lib/types';

const uploadImage = async (
  imageFile: File,
  cardName: string
): Promise<{ imageUrl: string; imagePath: string }> => {
  const timestamp = new Date().getTime();
  const sanitizedCardName = cardName.replace(/\s+/g, '_').toLowerCase();
  const imagePath = `cards/${sanitizedCardName}_${timestamp}_${imageFile.name}`;
  const storageRef = ref(storage, imagePath);
  await uploadBytes(storageRef, imageFile);
  const imageUrl = await getDownloadURL(storageRef);
  return { imageUrl, imagePath };
};

const deleteImage = async (imagePath: string): Promise<void> => {
  if (!imagePath) return;
  const storageRef = ref(storage, imagePath);
  try {
    await deleteObject(storageRef);
  } catch (error: any) {
    if (error.code === 'storage/object-not-found') {
      console.warn(`Image not found, skipping deletion: ${imagePath}`);
    } else {
      console.error(`Error deleting image: ${imagePath}`, error);
      throw error;
    }
  }
};

const notifyChanges = (cardId?: number) => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('cards-changed', { detail: { cardId } })
    );
  }
};

// --- CRUD Functions ---

export const addCard = async (
  cardData: CardData,
  imageFile: File | null
): Promise<number> => {
  const db = await getDb();
  const dataToSave: CardData = {
    ...cardData,
    imageUrl: cardData.imageUrl || undefined,
    imagePath: cardData.imagePath || undefined,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  if (imageFile) {
    const { imageUrl, imagePath } = await uploadImage(imageFile, cardData.name);
    dataToSave.imageUrl = imageUrl;
    dataToSave.imagePath = imagePath;
  }
  
  const id = await db.add('cards', dataToSave);
  notifyChanges();
  return id;
};

export const updateCard = async (
  cardId: number,
  cardData: CardData,
  newImageFile: File | null
): Promise<void> => {
  const db = await getDb();
  const existingCard = await db.get('cards', cardId);

  if (!existingCard) throw new Error('Card not found');

  const updateData: Card = {
    ...existingCard,
    ...cardData,
    id: cardId,
    updatedAt: Date.now(),
  };
  
  const isRemovingImage = !cardData.imageUrl && existingCard.imageUrl;

  // Case 1: New image is uploaded
  if (newImageFile) {
    // Delete old image if it exists
    if (existingCard.imagePath) {
      await deleteImage(existingCard.imagePath);
    }
    // Upload new image
    const { imageUrl, imagePath } = await uploadImage(
      newImageFile,
      cardData.name
    );
    updateData.imageUrl = imageUrl;
    updateData.imagePath = imagePath;
  }
  // Case 2: Image is removed
  else if (isRemovingImage) {
    await deleteImage(existingCard.imagePath as string);
    updateData.imageUrl = undefined;
    updateData.imagePath = undefined;
  }

  await db.put('cards', updateData);
  notifyChanges(cardId);
};

export const deleteCard = async (cardId: number): Promise<void> => {
  const db = await getDb();
  const cardData = await db.get('cards', cardId);

  if (!cardData) {
    throw new Error('Card not found');
  }

  if (cardData.imagePath) {
    await deleteImage(cardData.imagePath);
  }

  await db.delete('cards', cardId);
  notifyChanges();
};
