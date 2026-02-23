import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useKilerContext } from '@/context/KilerContext';

export function useSupabaseRecipeLikes(recipeId: string) {
    const { user } = useKilerContext();
    const [likes, setLikes] = useState(0);
    const [isLiked, setIsLiked] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    const fetchLikes = useCallback(async () => {
        if (!recipeId) return;

        setIsLoading(true);
        try {
            // Fetch total count
            const { count, error: countError } = await supabase
                .from('recipe_likes')
                .select('*', { count: 'exact', head: true })
                .eq('recipe_id', recipeId);

            if (countError) throw countError;
            setLikes(count || 0);

            // Check if current user liked it
            if (user) {
                const { data, error: likeError } = await supabase
                    .from('recipe_likes')
                    .select('id')
                    .eq('recipe_id', recipeId)
                    .eq('user_id', user.id)
                    .maybeSingle();

                if (likeError) throw likeError;
                setIsLiked(!!data);
            } else {
                setIsLiked(false);
            }
        } catch (error) {
            console.error("Error fetching likes (Supabase):", error);
        } finally {
            setIsLoading(false);
        }
    }, [recipeId, user]);

    useEffect(() => {
        fetchLikes();
    }, [fetchLikes]);

    const toggleLike = async () => {
        if (!user) return; // Should potentially trigger login modal

        try {
            if (isLiked) {
                // Unlike
                const { error } = await supabase
                    .from('recipe_likes')
                    .delete()
                    .eq('recipe_id', recipeId)
                    .eq('user_id', user.id);

                if (error) throw error;
                setLikes(prev => Math.max(0, prev - 1));
                setIsLiked(false);
            } else {
                // Like
                const { error } = await supabase
                    .from('recipe_likes')
                    .insert({
                        recipe_id: recipeId,
                        user_id: user.id
                    });

                if (error) throw error;
                setLikes(prev => prev + 1);
                setIsLiked(true);
            }
        } catch (error) {
            console.error("Error toggling like (Supabase):", error);
        }
    };

    return { likes, isLiked, isLoading, toggleLike };
}
