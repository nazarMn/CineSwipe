import { useEffect, useState } from 'react';
import { useMoviesStore } from '../store/useMovies';
import SwipeCard from '../components/SwipeCard';
import { Loader2, Settings2, Sparkles } from 'lucide-react';

export default function Feed() {
    const { movies, loading, fetchMovies, swipeMovie, markMovie } = useMoviesStore();
    const [mood, setMood] = useState('');
    const [duration, setDuration] = useState('');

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
                    // We render from bottom to top so the first movie is visually on top
                    [...movies].reverse().map((movie, index) => (
                        <SwipeCard 
                            key={`${movie.id}-${index}`} 
                            movie={movie} 
                            onSwipe={(m, dir) => dir === 'right' ? markMovie(m, 'saved') : swipeMovie(m, 'left')}
                            onAction={markMovie}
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
        </div>
    );
}
