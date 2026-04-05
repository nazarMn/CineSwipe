import { create } from 'zustand';
import axios from 'axios';
import { useAuthStore } from './useAuth';

const API_URL = '/api';

export const useMoviesStore = create((set, get) => ({
    movies: [],
    loading: false,
    page: 1,

    fetchMovies: async (mood = null, maxDuration = null, surprise = false) => {
        set({ loading: true });
        try {
            const token = useAuthStore.getState().token;
            const params = new URLSearchParams({ page: get().page });
            if (mood) params.append('mood', mood);
            if (maxDuration) params.append('duration', maxDuration);
            // If surprise feature, skip user prefs by passing random high page or ignoring
            if (surprise) params.append('page', Math.floor(Math.random() * 100) + 1);

            const res = await axios.get(`${API_URL}/movies/feed?${params.toString()}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            set((state) => ({ 
                movies: [...state.movies, ...res.data],
                page: state.page + 1,
                loading: false 
            }));
        } catch (error) {
            console.error("Failed to fetch movies", error);
            set({ loading: false });
        }
    },

    swipeMovie: async (movie, direction) => {
        // Optimistic UI update
        const currentMovies = get().movies;
        set({ movies: currentMovies.slice(1) }); // remove top movie
        
        // Fetch more if running low
        if (get().movies.length < 5) {
            get().fetchMovies();
        }

        try {
            const token = useAuthStore.getState().token;
            const action = direction === 'right' ? 'like' : 'dislike';
            
            await axios.post(`${API_URL}/user/swipe`, {
                movieId: movie.id,
                action: action,
                genres: movie.genre_ids
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
        } catch (error) {
            console.error("Swipe sync failed", error);
        }
    },

    markMovie: async (movie, type, rating = null) => {
        const currentMovies = get().movies;
        set({ movies: currentMovies.slice(1) }); // optimistically remove it
        
        if (get().movies.length < 5) get().fetchMovies();

        try {
            const token = useAuthStore.getState().token;
            await axios.post(`${API_URL}/user/action`, {
                movieId: movie.id,
                type: type,
                rating: rating,
                genres: movie.genre_ids
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
        } catch (error) {
            console.error("Action sync failed", error);
        }
    }
}));
