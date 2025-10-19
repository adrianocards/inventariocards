'use client';
import { useState, useEffect } from 'react';
import { dbPromise } from '@/lib/indexedDB';
import type { Card } from '@/lib/types';

export function useCard(cardId: string) {
    const [card, setCard] = useState<Card | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!cardId) {
            setLoading(false);
            return;
        };

        const fetchCard = async () => {
            try {
                setLoading(true);
                const db = await dbPromise;
                const id = parseInt(cardId, 10);
                if (isNaN(id)) {
                    setError('ID do card inválido.');
                    return;
                }
                const cardData = await db.get('cards', id);
                if (cardData) {
                    setCard(cardData);
                } else {
                    setError('Card não encontrado.');
                }
            } catch (err) {
                 console.error("Error fetching card details from IndexedDB: ", err);
                 setError('Falha ao carregar o card.');
            } finally {
                setLoading(false);
            }
        }

        fetchCard();

        const handleCardsChanged = (event: Event) => {
            const customEvent = event as CustomEvent;
            if (customEvent.detail === parseInt(cardId, 10)) {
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
