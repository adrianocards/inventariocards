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
      const db = await getDb();
      const allCards = await db.getAll('cards');
      const sortedCards = allCards.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      setCards(sortedCards);
    } catch (error) {
      console.error("Error fetching cards from IndexedDB: ", error);
    } finally {
      // Only set loading to false on the initial fetch.
      // Subsequent fetches will update the data in the background.
      if (loading) {
        setLoading(false);
      }
    }
  }, [loading]); // Add loading as a dependency to control the finally block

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
