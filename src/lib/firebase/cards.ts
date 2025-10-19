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

// This function now starts the upload but doesn't wait for it.
// It takes a callback to update the DB once the upload is complete.
const startImageUpload = (
  imageFile: File,
  cardName: string,
  cardId: number
): void => {
  const timestamp = new Date().getTime();
  const sanitizedCardName = cardName.replace(/\s+/g, '_').toLowerCase();
  const imagePath = `cards/${sanitizedCardName}_${timestamp}_${imageFile.name}`;
  const storageRef = ref(storage, imagePath);

  // Perform the upload
  uploadBytes(storageRef, imageFile)
    .then(snapshot => getDownloadURL(snapshot.ref))
    .then(async imageUrl => {
      // Once uploaded, update the specific card in IndexedDB with the URL
      const db = await getDb();
      const cardToUpdate = await db.get('cards', cardId);
      if (cardToUpdate) {
        cardToUpdate.imageUrl = imageUrl;
        cardToUpdate.imagePath = imagePath;
        await db.put('cards', cardToUpdate);
        notifyChanges(cardId); // Notify UI to re-render with the new image
      }
    })
    .catch(error => {
      console.error('Error during image upload or DB update:', error);
      // Optional: Handle upload error, e.g., show a toast
    });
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
    // Use the provided preview URL immediately for instant UI feedback
    imageUrl: cardData.imageUrl || undefined,
    imagePath: cardData.imagePath || undefined,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  // Save text data and preview image to IndexedDB immediately
  const id = await db.add('cards', dataToSave);

  // If there's an image file, start the real upload in the background
  if (imageFile) {
    startImageUpload(imageFile, cardData.name, id);
  }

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

  const isRemovingImage = !cardData.imageUrl && existingCard.imagePath;

  // Case 1: New image is uploaded
  if (newImageFile) {
    // Delete old image if it exists
    if (existingCard.imagePath) {
      await deleteImage(existingCard.imagePath);
    }
    // Set preview image URL immediately for instant UI feedback
    updateData.imageUrl = cardData.imageUrl;
    updateData.imagePath = undefined;
    
    // Save text changes and preview image immediately
    await db.put('cards', updateData);
    
    // Start upload in background
    startImageUpload(newImageFile, cardData.name, cardId);

  }
  // Case 2: Image is removed (and no new one is added)
  else if (isRemovingImage) {
    await deleteImage(existingCard.imagePath as string);
    updateData.imageUrl = undefined;
    updateData.imagePath = undefined;
    await db.put('cards', updateData);
  } else {
    // Case 3: No image changes, just text data
    await db.put('cards', updateData);
  }
  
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
