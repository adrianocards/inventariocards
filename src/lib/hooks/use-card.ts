'use client';
import { useState, useEffect } from 'react';
import { getDb } from '@/lib/indexedDB';
import type { Card } from '@/lib/types';

export function useCard(cardId: string) {
    const [card, setCard] = useState<Card | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!cardId || typeof window === 'undefined') {
            setLoading(false);
            return;
        };

        const fetchCard = async () => {
            try {
                setLoading(true);
                const db = await getDb();
                const id = parseInt(cardId, 10);
                if (isNaN(id)) {
                    setError('ID do card inválido.');
                    setCard(null);
                    return;
                }
                const cardData = await db.get('cards', id);
                if (cardData) {
                    setCard(cardData);
                    setError(null);
                } else {
                    setError('Card não encontrado.');
                    setCard(null);
                }
            } catch (err) {
                 console.error("Error fetching card details from IndexedDB: ", err);
                 setError('Falha ao carregar o card.');
                 setCard(null);
            } finally {
                setLoading(false);
            }
        }

        fetchCard();

        const handleCardsChanged = (event: Event) => {
            const customEvent = event as CustomEvent;
            const detail = customEvent.detail;
            const changedCardId = detail && typeof detail === 'object' ? detail.cardId : undefined;
            
            // If a specific cardId is passed, only refetch if it matches.
            // If no cardId is passed (e.g. from add/delete), refetch to be safe.
            if (!changedCardId || changedCardId === parseInt(cardId, 10)) {
                fetchCard();
            }
        };
        window.addEventListener('cards-changed', handleCardsChanged);

        return () => {
            window.removeEventListener('cards-changed', handleCardsChanged);
        };

    }, [cardId]);

    return { card, loading, error };
}
