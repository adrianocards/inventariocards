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

  const optimizedImage = await optimizeImage(imageFile);
  const snapshot = await uploadBytes(storageRef, optimizedImage);
  const imageUrl = await getDownloadURL(snapshot.ref);

  return { imageUrl, imagePath };
};


const deleteImage = (imagePath: string): Promise<void> => {
    if (!imagePath) return Promise.resolve();
    const storageRef = ref(storage, imagePath);
    return deleteObject(storageRef).catch((error: any) => {
      if (error.code === 'storage/object-not-found') {
        // Warning is acceptable here as it's not a user-facing error
        console.warn(`Image not found, skipping deletion: ${imagePath}`);
      } else {
         errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: `Firebase Storage: ${imagePath}`,
            operation: 'delete',
            customMessage: 'Failed to delete image from Firebase Storage. Please check your storage security rules.'
         }));
      }
    });
};

// --- CRUD Functions ---

export const addCard = async (
  cardData: CardData,
  imageFile: File | null
): Promise<string | void> => {
  const dataToSave: Omit<Card, 'id'> & { imageUrl?: string; imagePath?: string } = {
    ...cardData,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  if (imageFile) {
    try {
      const uploadResult = await uploadImage(imageFile, cardData.name);
      dataToSave.imageUrl = uploadResult.imageUrl;
      dataToSave.imagePath = uploadResult.imagePath;
    } catch (e) {
       errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: `Firebase Storage`,
          operation: 'create',
          requestResourceData: { name: imageFile.name, type: imageFile.type, size: imageFile.size },
          customMessage: 'Failed to upload image to Firebase Storage. Please check your storage security rules.'
       }));
       return; // Stop execution if image upload fails
    }
  }

  return addDoc(collection(db, 'cards'), dataToSave)
    .then((docRef) => docRef.id)
    .catch(async (serverError) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: 'cards',
          operation: 'create',
          requestResourceData: dataToSave,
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
  
  const isRemovingImage = cardData.imageUrl === undefined && cardData.imagePath;

  // Handle image removal first
  if (isRemovingImage && cardData.imagePath) {
      await deleteImage(cardData.imagePath);
      updateData.imageUrl = undefined;
      updateData.imagePath = undefined;
  }

  // Handle new image upload
  if (newImageFile) {
    // Delete old image if it exists
    if (cardData.imagePath) {
      await deleteImage(cardData.imagePath);
    }
    
    try {
        const { imageUrl, imagePath } = await uploadImage(newImageFile, cardData.name);
        updateData.imageUrl = imageUrl;
        updateData.imagePath = imagePath;
    } catch(e) {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: `Firebase Storage`,
          operation: 'update',
          requestResourceData: { name: newImageFile.name, type: newImageFile.type, size: newImageFile.size },
          customMessage: 'Failed to upload new image to Firebase Storage. Please check your storage security rules.'
       }));
       return; // Stop execution if image upload fails
    }
  }

  // Update the document in Firestore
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
  // Delete the image first if it exists
  if (card.imagePath) {
    await deleteImage(card.imagePath);
  }
  
  // Then delete the document
  deleteDoc(doc(db, 'cards', card.id)).catch(async (serverError) => {
    errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: `cards/${card.id}`,
        operation: 'delete',
      })
    );
  });
};
