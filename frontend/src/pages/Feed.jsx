import { useEffect, useState } from 'react';
import { useMoviesStore } from '../store/useMovies';
import SwipeCard from '../components/SwipeCard';
import { Loader2, Settings2, Sparkles, Star, StarHalf } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Feed() {
    const { movies, loading, fetchMovies, swipeMovie, markMovie } = useMoviesStore();
    const [mood, setMood] = useState('');
    const [duration, setDuration] = useState('');
    const [ratingTarget, setRatingTarget] = useState(null);
    const [ratingValue, setRatingValue] = useState(3.5);

    useEffect(() => {
        if (movies.length === 0) {
            fetchMovies();
        }
    }, []);

    const handleFilterChange = (m, d) => {
        setMood(m);
        setDuration(d);
        useMoviesStore.setState({ movies: [], page: 1 });
        fetchMovies(m, d);
    };

    const handleSurprise = () => {
        setMood('');
        setDuration('');
        useMoviesStore.setState({ movies: [], page: 1 });
        fetchMovies(null, null, true);
    };

    return (
        <div className="h-screen w-full flex flex-col items-center justify-center bg-background text-white relative py-10 px-4">
            
            {/* Header & Filters */}
            <div className="absolute top-0 w-full p-4 flex flex-col sm:flex-row justify-between items-start z-10 bg-gradient-to-b from-background/90 to-background/0 backdrop-blur-sm">
                <div className="flex flex-col pb-2 w-full sm:w-auto">
                    <h1 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-primary to-orange-500 bg-clip-text text-transparent">CineSwipe</h1>
                    <button onClick={handleSurprise} className="flex items-center text-xs text-primary/80 hover:text-primary mt-1 font-medium transition-colors">
                        <Sparkles size={12} className="mr-1" /> Surprise Me
                    </button>
                </div>
                
                <div className="flex flex-col items-start sm:items-end gap-2 w-full sm:w-auto mt-2 sm:mt-0">
                    <div className="flex gap-1 overflow-x-auto w-full no-scrollbar pb-1">
                        {['Relax', 'Think', 'Emotional', 'Action'].map(m => (
                            <button 
                                key={m}
                                onClick={() => handleFilterChange(m === mood ? '' : m, duration)}
                                className={`px-2 md:px-3 py-1 text-[10px] md:text-xs rounded border transition-all whitespace-nowrap ${mood === m ? 'bg-primary border-primary text-white' : 'border-white/20 text-gray-300 hover:border-white/50'}`}
                            >
                                {m}
                            </button>
                        ))}
                    </div>
                    <div className="flex gap-1">
                        {[{label: 'Any Time', val: ''}, {label: '< 90m', val: '90'}, {label: '< 120m', val: '120'}].map(d => (
                            <button 
                                key={d.label}
                                onClick={() => handleFilterChange(mood, d.val)}
                                className={`px-2 py-1 text-[10px] rounded border transition-all ${duration === d.val ? 'bg-secondary border-secondary text-white' : 'border-white/20 text-gray-300 hover:border-white/50'}`}
                            >
                                {d.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="relative w-full max-w-[90vw] sm:max-w-sm h-[65vh] md:h-[70vh] my-auto flex items-center justify-center pt-28 sm:pt-24 pb-8">
                {loading && movies.length === 0 ? (
                    <div className="flex flex-col items-center text-primary">
                        <Loader2 className="w-10 h-10 animate-spin mb-4" />
                        <p>Finding perfect movies...</p>
                    </div>
                ) : movies.length > 0 ? (
                    // We render from bottom to top so the first movie is visually on top. Slicing limits DOM nodes to prevent lag.
                    [...movies].slice(0, 3).reverse().map((movie, index) => (
                        <SwipeCard 
                            key={`${movie.id}-${index}`} 
                            movie={movie} 
                            onSwipe={swipeMovie}
                            onAction={(m, type) => {
                                if (type === 'saved') markMovie(m, 'saved');
                                if (type === 'watched') setRatingTarget(m);
                            }}
                        />
                    ))
                ) : (
                    <div className="text-center text-gray-400">
                        <Settings2 className="w-16 h-16 mx-auto mb-4 opacity-50" />
                        <h3 className="text-lg font-medium text-white mb-2">You reached the end!</h3>
                        <p>We need to find more movies.<br/>Try changing your filters.</p>
                        <button onClick={() => fetchMovies(mood, duration)} className="mt-6 px-6 py-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors">
                            Load More
                        </button>
                    </div>
                )}
            </div>
            
            {/* Bottom Controls / Indicator for mobile */}
            <div className="absolute bottom-20 text-center w-full text-xs text-gray-500 z-10 pointer-events-none">
                Swipe left to Pass. Swipe right to Like.
            </div>

            {/* Quick Rating Modal Overlap */}
            <AnimatePresence>
                {ratingTarget && (
                    <motion.div 
                        initial={{ opacity: 0, y: 50, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.9 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
                        onClick={() => setRatingTarget(null)}
                    >
                        <div 
                            className="bg-surface/95 backdrop-blur-xl border border-primary/30 p-6 rounded-3xl shadow-[0_-10px_40px_rgba(255,165,0,0.3)] text-center max-w-sm w-full relative h-[450px]"
                            onClick={e => e.stopPropagation()}
                        >
                            <img src={`https://image.tmdb.org/t/p/w500${ratingTarget.poster_path}`} className="w-24 rounded-lg mx-auto mb-4 shadow-xl -mt-12" alt="poster" />
                            <h3 className="font-bold text-lg text-white mb-1">Rate "{ratingTarget.title}"</h3>
                            <p className="text-xs text-gray-400 mb-6">You saw this! Add your rating.</p>
                            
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
                                className="w-full accent-primary h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer mb-6"
                            />

                            <button 
                                onClick={() => { markMovie(ratingTarget, 'watched', ratingValue); setRatingTarget(null); }}
                                className="w-full py-3 bg-gradient-to-r from-primary to-orange-500 rounded-xl text-white font-bold shadow-lg"
                            >
                                Submit Rating ({ratingValue})
                            </button>
                            <button className="mt-4 text-gray-400 text-xs hover:text-white" onClick={() => setRatingTarget(null)}>Cancel</button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
