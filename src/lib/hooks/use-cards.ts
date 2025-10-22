'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, onSnapshot, where, orderBy } from 'firebase/firestore';
import type { Card } from '@/lib/types';
import { useAuth } from '@/contexts/AuthContext';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export function useCards() {
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      setCards([]);
      setLoading(false);
      return;
    };

    const q = query(
      collection(db, "cards"), 
      where("userId", "==", user.uid),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const cardsData: Card[] = [];
      querySnapshot.forEach((doc) => {
        cardsData.push({ id: doc.id, ...doc.data() } as Card);
      });
      setCards(cardsData);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching cards from Firestore: ", error);
      
      // Emit a detailed permission error for debugging
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: 'cards',
        operation: 'list'
      }));

      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  return { cards, loading };
}
