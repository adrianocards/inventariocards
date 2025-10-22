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
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const uploadImage = async (
  imageFile: File,
  cardName: string
): Promise<{ imageUrl: string; imagePath: string }> => {
  const timestamp = new Date().getTime();
  const sanitizedCardName = cardName.replace(/\s+/g, '_').toLowerCase();
  const imagePath = `cards/${sanitizedCardName}_${timestamp}_${imageFile.name}`;
  const storageRef = ref(storage, imagePath);

  const snapshot = await uploadBytes(storageRef, imageFile);
  const imageUrl = await getDownloadURL(snapshot.ref);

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
      // We don't re-throw here as it might prevent Firestore document deletion
    }
  }
};

// --- CRUD Functions ---

export const addCard = async (
  cardData: CardData,
  imageFile: File | null
): Promise<string | void> => {
  const dataToSave: Omit<Card, 'id' | 'imageUrl' | 'imagePath'> = {
    ...cardData,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  let imageUrl: string | undefined;
  let imagePath: string | undefined;

  if (imageFile) {
    try {
      const optimizedImage = await optimizeImage(imageFile);
      const uploadResult = await uploadImage(optimizedImage, cardData.name);
      imageUrl = uploadResult.imageUrl;
      imagePath = uploadResult.imagePath;
    } catch (e) {
       console.error("Image upload failed, card will not be created.", e);
       errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: `Firebase Storage`,
          operation: 'create',
          requestResourceData: { name: imageFile.name, type: imageFile.type, size: imageFile.size },
          customMessage: 'Failed to upload image to Firebase Storage. Please check your storage security rules.'
       }));
       return;
    }
  }

  const finalCardData = {
    ...dataToSave,
    imageUrl,
    imagePath,
  };

  return addDoc(collection(db, 'cards'), finalCardData)
    .then((docRef) => docRef.id)
    .catch(async (serverError) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: 'cards',
          operation: 'create',
          requestResourceData: finalCardData,
        })
      );
    });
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
  
  if (isRemovingImage && cardData.imagePath) {
      await deleteImage(cardData.imagePath);
      updateData.imageUrl = undefined;
      updateData.imagePath = undefined;
  }

  if (newImageFile) {
    if (cardData.imagePath) {
      await deleteImage(cardData.imagePath);
    }
    
    try {
        const optimizedImage = await optimizeImage(newImageFile);
        const { imageUrl, imagePath } = await uploadImage(optimizedImage, cardData.name);
        updateData.imageUrl = imageUrl;
        updateData.imagePath = imagePath;
    } catch(e) {
        console.error("Image upload failed, card will not be updated.", e);
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: `Firebase Storage`,
          operation: 'create', // or 'update'
          requestResourceData: { name: newImageFile.name, type: newImageFile.type, size: newImageFile.size },
          customMessage: 'Failed to upload new image to Firebase Storage. Please check your storage security rules.'
       }));
       return;
    }
  }
  
  // imageUrl might have been removed, so delete it from updateData
  if (isRemovingImage) {
    delete updateData.imageUrl;
  }


  updateDoc(cardRef, updateData).catch(async (serverError) => {
     errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: `cards/${cardId}`,
        operation: 'update',
        requestResourceData: updateData,
      })
    );
  });
};

export const deleteCard = async (card: Card): Promise<void> => {
  if (card.imagePath) {
    await deleteImage(card.imagePath);
  }
  deleteDoc(doc(db, 'cards', card.id)).catch(async (serverError) => {
    errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: `cards/${card.id}`,
        operation: 'delete',
      })
    );
  });
};
