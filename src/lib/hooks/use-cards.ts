'use client';

import { useState, useEffect, useCallback } from 'react';
import { dbPromise } from '@/lib/indexedDB';
import type { Card } from '@/lib/types';

export function useCards() {
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCards = useCallback(async () => {
    try {
      setLoading(true);
      const db = await dbPromise;
      const allCards = await db.getAll('cards');
      // IndexedDB doesn't sort, so we sort here
      setCards(allCards.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
    } catch (error) {
      console.error("Error fetching cards from IndexedDB: ", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCards();
    
    // Listen for custom event to refetch cards when data changes
    const handleCardsChanged = () => fetchCards();
    window.addEventListener('cards-changed', handleCardsChanged);

    return () => {
      window.removeEventListener('cards-changed', handleCardsChanged);
    };

  }, [fetchCards]);

  return { cards, loading };
}
