'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import type { Card } from '@/lib/types';
import { useLanguage } from '@/contexts/LanguageContext';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export function useCard(cardId: string) {
    const [card, setCard] = useState<Card | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { t } = useLanguage();

    useEffect(() => {
        if (!cardId) {
            setLoading(false);
            setError(t('invalidCardIdError'));
            return;
        };

        const docRef = doc(db, 'cards', cardId);

        const unsubscribe = onSnapshot(docRef, (docSnap) => {
            if (docSnap.exists()) {
                setCard({ id: docSnap.id, ...docSnap.data() } as Card);
                setError(null);
            } else {
                setError(t('cardNotFoundError'));
                setCard(null);
            }
            setLoading(false);
        }, (err) => {
            console.error("Error subscribing to card snapshot: ", err);
            
            // Emit a detailed permission error for debugging
            errorEmitter.emit('permission-error', new FirestorePermissionError({
              path: `cards/${cardId}`,
              operation: 'get'
            }));

            // Set a user-friendly error message
            setError(t('failedToLoadCardError'));
            setCard(null);
            setLoading(false);
        });

        return () => unsubscribe();

    }, [cardId, t]);

    return { card, loading, error };
}
