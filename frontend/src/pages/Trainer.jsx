import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuthStore } from '../store/useAuth';
import SwipeCard from '../components/SwipeCard';
import { BrainCircuit, Star, StarHalf, Loader2, Play } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Trainer() {
    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [ratingTarget, setRatingTarget] = useState(null); // when user swipes right
    const [ratingValue, setRatingValue] = useState(3.5);
    const token = useAuthStore(state => state.token);

    useEffect(() => {
        fetchTrainerPool();
    }, []);

    const fetchTrainerPool = async () => {
        setLoading(true);
        try {
            // Fetch mega-popular classic movies to quickly gather baseline preferences
            const res = await axios.get(`/api/catalog/popular?page=${Math.floor(Math.random() * 5) + 1}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMovies(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSwipe = (movie, direction) => {
        setMovies(prev => prev.slice(1));
        if (movies.length < 3) fetchTrainerPool();

        if (direction === 'right') {
            // "I have seen this" -> Show rating overlay
            setRatingTarget(movie);
        } else {
            // "Haven't seen it / Skip" -> Just ignore (no API call needed to save time, or we could add to a 'skipped' array)
        }
    };

    const submitRating = async (rating) => {
        try {
            await axios.post('/api/user/action', {
                movieId: ratingTarget.id,
                type: 'watched',
                rating: rating,
                genres: ratingTarget.genre_ids
            }, { headers: { Authorization: `Bearer ${token}` } });
            
            setRatingTarget(null);
        } catch(err) { console.error(err); }
    };

    return (
        <div className="h-screen w-full flex flex-col items-center justify-center bg-background text-white relative py-10 px-4">
            <div className="absolute top-0 w-full p-4 flex flex-col items-center z-10 bg-background/90 backdrop-blur-md border-b border-white/5">
                <h1 className="text-xl font-bold bg-gradient-to-r from-secondary to-purple-500 bg-clip-text text-transparent flex items-center gap-2">
                    <BrainCircuit /> AI Trainer
                </h1>
                <p className="text-xs text-gray-400 mt-1">Swipe Right if you've seen it, Left to skip.</p>
            </div>

            <div className="relative w-full max-w-sm h-[65vh] my-auto flex items-center justify-center pt-16">
                {loading && movies.length === 0 ? (
                    <Loader2 className="animate-spin text-secondary w-10 h-10" />
                ) : movies.length > 0 ? (
                    [...movies].slice(0, 3).reverse().map((movie, index) => (
                        <SwipeCard 
                            key={`${movie.id}-${index}`} 
                            movie={movie} 
                            onSwipe={handleSwipe}
                            // No onAction here because we strictly use Swipes for training
                        />
                    ))
                ) : (
                    <div className="text-center text-gray-500">
                        <Play className="w-12 h-12 mx-auto mb-2 opacity-50" />
                        <p>Loading more classics...</p>
                    </div>
                )}
            </div>

            {/* Quick Rating Modal Overlap */}
            <AnimatePresence>
                {ratingTarget && (
                    <motion.div 
                        initial={{ opacity: 0, y: 50, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.9 }}
                        className="absolute bottom-24 w-[90%] max-w-sm bg-surface/95 backdrop-blur-xl border border-secondary/30 p-6 rounded-3xl shadow-[0_-10px_40px_rgba(59,130,246,0.3)] z-50 text-center"
                    >
                        <h3 className="font-bold text-lg text-white mb-1">Rate "{ratingTarget.title}"</h3>
                        <p className="text-xs text-gray-400 mb-4">You saw this! What did you think?</p>
                        
                        <div className="flex justify-center gap-1 mb-4 text-yellow-400">
                            {[1,2,3,4,5].map(star => {
                                if (ratingValue >= star) return <Star key={star} fill="currentColor" size={38} className="drop-shadow-lg" />;
                                if (ratingValue >= star - 0.5) return <StarHalf key={star} fill="currentColor" size={38} className="drop-shadow-lg" />;
                                return <Star key={star} size={38} className="text-gray-600" />;
                            })}
                        </div>

                        <input 
                            type="range" min="0.5" max="5" step="0.5" 
                            value={ratingValue} 
                            onChange={e => setRatingValue(parseFloat(e.target.value))} 
                            className="w-full accent-secondary h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer mb-6"
                        />

                        <button 
                            onClick={() => submitRating(ratingValue)}
                            className="w-full py-3 bg-gradient-to-r from-secondary to-purple-500 rounded-xl text-white font-bold shadow-lg shadow-purple-500/30"
                        >
                            Save Rating ({ratingValue})
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
