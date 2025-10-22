'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, onSnapshot, where } from 'firebase/firestore';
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

    // Removed orderBy to avoid needing a composite index. Sorting will be done client-side.
    const q = query(
      collection(db, "cards"), 
      where("userId", "==", user.uid)
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const cardsData: Card[] = [];
      querySnapshot.forEach((doc) => {
        cardsData.push({ id: doc.id, ...doc.data() } as Card);
      });
      
      // Sort the cards on the client-side
      cardsData.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

      setCards(cardsData);
      setLoading(false);
    }, (error) => {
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
