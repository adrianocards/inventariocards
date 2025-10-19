'use client';

import { useState, useEffect, useCallback } from 'react';
import { getDb } from '@/lib/indexedDB';
import type { Card } from '@/lib/types';

export function useCards() {
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCards = useCallback(async () => {
    if (typeof window === 'undefined') return;
    try {
      setLoading(true);
      const db = await getDb();
      const allCards = await db.getAll('cards');
      const sortedCards = allCards.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      setCards(sortedCards);
    } catch (error) {
      console.error("Error fetching cards from IndexedDB: ", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCards();
    
    const handleCardsChanged = () => fetchCards();
    window.addEventListener('cards-changed', handleCardsChanged);

    return () => {
      window.removeEventListener('cards-changed', handleCardsChanged);
    };

  }, [fetchCards]);

  return { cards, loading };
}
