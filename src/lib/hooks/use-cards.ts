'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, onSnapshot, where, orderBy } from 'firebase/firestore';
import type { Card } from '@/lib/types';
import { useAuth } from '@/contexts/AuthContext';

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
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  return { cards, loading };
}
