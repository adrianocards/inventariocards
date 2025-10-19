'use client';
import { useState, useEffect } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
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

        const docRef = doc(db, 'cards', cardId);
        const unsubscribe = onSnapshot(docRef, (docSnap) => {
            if (docSnap.exists()) {
                setCard({ id: docSnap.id, ...docSnap.data() } as Card);
            } else {
                setError('Card não encontrado.');
            }
            setLoading(false);
        }, (err) => {
            console.error("Error fetching card details: ", err);
            setError('Falha ao carregar o card.');
            setLoading(false);
        });

        return () => unsubscribe();
    }, [cardId]);

    return { card, loading, error };
}
