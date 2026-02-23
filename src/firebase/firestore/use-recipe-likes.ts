'use client';

import { useState, useEffect } from 'react';
import {
    getFirestore,
    doc,
    setDoc,
    deleteDoc,
    onSnapshot,
    collection
} from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

/**
 * Tarif beğenilerini yöneten hook.
 */
export function useRecipeLikes(recipeId: string) {
    const [likes, setLikes] = useState<number>(0);
    const [isLiked, setIsLiked] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(true);

    const auth = getAuth();
    const db = getFirestore();
    const user = auth.currentUser;

    useEffect(() => {
        if (!recipeId) return;

        // Toplam like sayısını dinle
        const likesRef = collection(db, 'recipeLikes', recipeId, 'likedBy');
        const unsubscribeCount = onSnapshot(likesRef, (snapshot) => {
            setLikes(snapshot.size);
        });

        // Kullanıcının kendi like durumunu dinle
        let unsubscribeUserLike = () => { };
        if (user) {
            const userLikeRef = doc(db, 'recipeLikes', recipeId, 'likedBy', user.uid);
            unsubscribeUserLike = onSnapshot(userLikeRef, (docSnap) => {
                setIsLiked(docSnap.exists());
                setIsLoading(false);
            });
        } else {
            setIsLiked(false);
            setIsLoading(false);
        }

        return () => {
            unsubscribeCount();
            unsubscribeUserLike();
        };
    }, [recipeId, user, db]);

    const toggleLike = async () => {
        if (!user) {
            alert('Tarifleri beğenmek için giriş yapmalısınız.');
            return;
        }

        const userLikeRef = doc(db, 'recipeLikes', recipeId, 'likedBy', user.uid);

        try {
            if (isLiked) {
                await deleteDoc(userLikeRef);
            } else {
                await setDoc(userLikeRef, {
                    likedAt: new Date().toISOString(),
                    userId: user.uid
                });
            }
        } catch (error) {
            console.error('Like toggle error:', error);
        }
    };

    return { likes, isLiked, isLoading, toggleLike };
}
