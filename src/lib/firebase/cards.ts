import {
  collection,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from 'firebase/firestore';
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage';
import { db, storage } from '@/lib/firebase';
import type { CardData } from '@/lib/types';

// --- Helper Functions ---

const startImageUpload = (
  imageFile: File,
  imagePath: string
): Promise<string> => {
  const storageRef = ref(storage, imagePath);
  return uploadBytes(storageRef, imageFile).then(() => getDownloadURL(storageRef));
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

const getImagePath = (cardName: string, imageFile: File) => {
    const timestamp = new Date().getTime();
    const sanitizedCardName = cardName.replace(/\s+/g, '_').toLowerCase();
    return `cards/${sanitizedCardName}_${timestamp}_${imageFile.name}`;
}

// --- CRUD Functions ---

export const addCard = async (
  cardData: CardData,
  imageFile: File | null
): Promise<string> => {
  const dataToSave: CardData & { createdAt: any } = {
    ...cardData,
    createdAt: serverTimestamp(),
  };

  if (imageFile) {
    const imagePath = getImagePath(cardData.name, imageFile);
    dataToSave.imagePath = imagePath;
    dataToSave.imageUrl = ''; // Placeholder, will be updated

    // Start upload in background
    startImageUpload(imageFile, imagePath).then(imageUrl => {
        const cardRef = doc(db, 'cards', docRef.id);
        updateDoc(cardRef, { imageUrl });
    });
  }

  const docRef = await addDoc(collection(db, 'cards'), dataToSave);
  return docRef.id;
};

export const updateCard = async (
  cardId: string,
  cardData: CardData,
  newImageFile: File | null
): Promise<void> => {
  const cardRef = doc(db, 'cards', cardId);
  const updateData: Partial<CardData & { updatedAt: any }> = { 
      ...cardData,
      updatedAt: serverTimestamp()
  };

  // Case 1: New image is uploaded
  if (newImageFile) {
    if (cardData.imagePath) {
      await deleteImage(cardData.imagePath);
    }
    const newImagePath = getImagePath(cardData.name, newImageFile);
    updateData.imagePath = newImagePath;
    updateData.imageUrl = ''; // Placeholder

    // Start upload in background and update doc later
    startImageUpload(newImageFile, newImagePath).then(imageUrl => {
        updateDoc(cardRef, { imageUrl });
    });
  }
  // Case 2: Image is removed
  else if (!cardData.imageUrl && cardData.imagePath) {
     await deleteImage(cardData.imagePath);
     updateData.imageUrl = undefined;
     updateData.imagePath = undefined;
  }
  // Case 3: Image remains unchanged, handled by spreading cardData

  await updateDoc(cardRef, updateData);
};


export const deleteCard = async (cardId: string): Promise<void> => {
  const cardRef = doc(db, 'cards', cardId);
  const cardData = (await doc(db, 'cards', cardId).get()).data() as CardData | undefined;

  if (!cardData) {
    throw new Error('Card not found');
  }
  
  if (cardData.imagePath) {
    await deleteImage(cardData.imagePath);
  }

  await deleteDoc(cardRef);
};
