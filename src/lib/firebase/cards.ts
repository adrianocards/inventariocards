'use client';

import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage';
import { db, storage } from '@/lib/firebase';
import type { CardData, Card } from '@/lib/types';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
} from 'firebase/firestore';
import { optimizeImage } from '@/lib/image-optimizer';

const startImageUpload = async (
  imageFile: File,
  cardName: string,
  cardId: string
): Promise<{ imageUrl: string; imagePath: string }> => {
  const timestamp = new Date().getTime();
  const sanitizedCardName = cardName.replace(/\s+/g, '_').toLowerCase();
  const imagePath = `cards/${sanitizedCardName}_${timestamp}_${imageFile.name}`;
  const storageRef = ref(storage, imagePath);

  const snapshot = await uploadBytes(storageRef, imageFile);
  const imageUrl = await getDownloadURL(snapshot.ref);

  const cardRef = doc(db, 'cards', cardId);
  await updateDoc(cardRef, { imageUrl, imagePath });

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

// --- CRUD Functions ---

export const addCard = async (
  cardData: CardData,
  imageFile: File | null
): Promise<string> => {
  const dataToSave: Omit<CardData, 'imageUrl' | 'imagePath'> = {
    ...cardData,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  const docRef = await addDoc(collection(db, 'cards'), dataToSave);

  if (imageFile) {
    const optimizedImage = await optimizeImage(imageFile);
    await startImageUpload(optimizedImage, cardData.name, docRef.id);
  }

  return docRef.id;
};

export const updateCard = async (
  cardId: string,
  cardData: CardData,
  newImageFile: File | null
): Promise<void> => {
  const cardRef = doc(db, 'cards', cardId);

  const updateData: Partial<Card> = {
    ...cardData,
    updatedAt: Date.now(),
  };

  const isRemovingImage = !cardData.imageUrl && cardData.imagePath;

  if (newImageFile) {
    if (cardData.imagePath) {
      await deleteImage(cardData.imagePath);
    }
    const optimizedImage = await optimizeImage(newImageFile);
    const { imageUrl, imagePath } = await startImageUpload(
      optimizedImage,
      cardData.name,
      cardId
    );
    updateData.imageUrl = imageUrl;
    updateData.imagePath = imagePath;
  } else if (isRemovingImage) {
    await deleteImage(cardData.imagePath as string);
    updateData.imageUrl = undefined;
    updateData.imagePath = undefined;
  }

  await updateDoc(cardRef, updateData);
};

export const deleteCard = async (card: Card): Promise<void> => {
  if (card.imagePath) {
    await deleteImage(card.imagePath);
  }
  await deleteDoc(doc(db, 'cards', card.id));
};
