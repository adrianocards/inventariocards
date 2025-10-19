import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where,
} from 'firebase/firestore';
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage';
import { db, storage } from '@/lib/firebase';
import type { CardData, Card } from '@/lib/types';

// --- Helper Functions ---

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


// --- CRUD Functions ---

export const addCard = async (
  cardData: CardData,
  imageFile: File | null
): Promise<string> => {
  let imageInfo: { imageUrl?: string; imagePath?: string } = {};

  if (imageFile) {
    const { imageUrl, imagePath } = await uploadImage(imageFile, cardData.name);
    imageInfo = { imageUrl, imagePath };
  }

  const docRef = await addDoc(collection(db, 'cards'), {
    ...cardData,
    ...imageInfo,
  });
  return docRef.id;
};

export const updateCard = async (
  cardId: string,
  cardData: CardData,
  newImageFile: File | null
): Promise<void> => {
  const cardRef = doc(db, 'cards', cardId);
  const updateData: Partial<CardData> = { ...cardData };

  // Case 1: New image is uploaded
  if (newImageFile) {
    // Delete the old image if it exists
    if (cardData.imagePath) {
      await deleteImage(cardData.imagePath);
    }
    // Upload the new image
    const { imageUrl, imagePath } = await uploadImage(newImageFile, cardData.name);
    updateData.imageUrl = imageUrl;
    updateData.imagePath = imagePath;
  }
  // Case 2: Image is removed (imagePreview is null/undefined but there was an imagePath)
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
  const cardSnap = await getDoc(cardRef);

  if (!cardSnap.exists()) {
    throw new Error('Card not found');
  }

  const card = cardSnap.data() as CardData;

  // Delete the associated image from storage if it exists
  if (card.imagePath) {
    await deleteImage(card.imagePath);
  }

  // Delete the document from Firestore
  await deleteDoc(cardRef);
};

export const getCard = async (cardId: string): Promise<Card | null> => {
  const docRef = doc(db, 'cards', cardId);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as Card;
  } else {
    return null;
  }
};
