'use client';
import { useState, useEffect } from 'react';
import { getDb } from '@/lib/indexedDB';
import type { Card } from '@/lib/types';
import { useLanguage } from '@/contexts/LanguageContext';

export function useCard(cardId: string) {
    const [card, setCard] = useState<Card | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { t } = useLanguage();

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
                    setError(t('invalidCardIdError'));
                    setCard(null);
                    return;
                }
                const cardData = await db.get('cards', id);
                if (cardData) {
                    setCard(cardData);
                    setError(null);
                } else {
                    setError(t('cardNotFoundError'));
                    setCard(null);
                }
            } catch (err) {
                 console.error("Error fetching card details from IndexedDB: ", err);
                 setError(t('failedToLoadCardError'));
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

    }, [cardId, t]);

    return { card, loading, error };
}
