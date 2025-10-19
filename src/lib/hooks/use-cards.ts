'use client';
import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Card } from '@/lib/types';

export function useCards() {
    const [cards, setCards] = useState<Card[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        try {
            const q = query(collection(db, 'cards'), orderBy('createdAt', 'desc'));
            const unsubscribe = onSnapshot(q, (querySnapshot) => {
                const cardsData: Card[] = [];
                querySnapshot.forEach((doc) => {
                    cardsData.push({ id: doc.id, ...doc.data() } as Card);
                });
                setCards(cardsData);
                setLoading(false);
            }, (error) => {
                console.error("Error fetching cards: ", error);
                setLoading(false);
            });

            return () => unsubscribe();
        } catch (error) {
            console.error("Could not connect to Firebase. Please check your configuration.", error);
            setLoading(false);
        }
    }, []);

    return { cards, loading };
}
