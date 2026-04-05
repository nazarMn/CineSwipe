import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuthStore } from '../store/useAuth';
import { useMoviesStore } from '../store/useMovies';
import { Search, Popcorn, Star, StarHalf, Bookmark, Eye, X } from 'lucide-react';

export default function Catalog() {
    const [movies, setMovies] = useState([]);
    const [query, setQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [activeMovie, setActiveMovie] = useState(null); // for rating modal
    const [ratingValue, setRatingValue] = useState(3.5);
    const token = useAuthStore(state => state.token);
    const { markMovie } = useMoviesStore();

    useEffect(() => {
        fetchCatalog('');
    }, []);

    const fetchCatalog = async (searchQuery) => {
        setLoading(true);
        try {
            const endpoint = searchQuery ? `/api/catalog/search?q=${searchQuery}` : '/api/catalog/popular';
            const res = await axios.get(endpoint, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMovies(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        fetchCatalog(query);
    };

    const handleRate = async (rating) => {
        if (!activeMovie) return;
        // reuse markMovie but we need it to support rating. Wait, useMoviesStore markMovie was just updated in the backend, but we need to pass rating.
        // Let's just do a direct axios call here for simplicity since markMovie is heavily tied to the Feed swiper
        try {
            await axios.post('/api/user/action', {
                movieId: activeMovie.id,
                type: 'watched',
                rating: rating,
                genres: activeMovie.genre_ids
            }, { headers: { Authorization: `Bearer ${token}` } });
            
            setActiveMovie(null);
            // Show toast or something conceptually
        } catch(err) { console.error(err); }
    };

    return (
        <div className="h-full bg-background pt-8 pb-32 px-4 overflow-y-auto w-full">
            <div className="max-w-6xl mx-auto w-full flex flex-col items-center">
                
                <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-orange-500 bg-clip-text text-transparent mb-6 flex items-center gap-2">
                    <Popcorn /> Movie Catalog
                </h1>

                <form onSubmit={handleSearch} className="w-full max-w-md relative mb-8">
                    <input 
                        type="text" 
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search for movies..."
                        className="w-full bg-surface border border-white/10 rounded-full py-3 px-5 pl-12 text-white focus:outline-none focus:border-primary transition-all shadow-lg"
                    />
                    <Search className="absolute left-4 top-3.5 text-gray-400" size={20} />
                </form>

                {loading ? (
                    <div className="text-primary mt-10 animate-spin"><Popcorn size={40}/></div>
                ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4 w-full">
                        {movies.map(m => (
                            <div key={m.id} className="relative group rounded-xl overflow-hidden shadow-lg border border-white/5 cursor-pointer" onClick={() => setActiveMovie(m)}>
                                <img 
                                    src={`https://image.tmdb.org/t/p/w500${m.poster_path}`} 
                                    alt={m.title} 
                                    className="w-full h-full object-cover aspect-[2/3] transition-transform group-hover:scale-105"
                                    onError={(e) => e.target.src='https://via.placeholder.com/500x750?text=No+Poster'}
                                />
                                <div className="absolute inset-0 sm:bg-black/70 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-end sm:justify-center p-2 sm:p-4 text-center bg-gradient-to-t from-black/90 via-black/40 to-transparent sm:bg-none">
                                    <h3 className="text-white font-bold text-[10px] sm:text-sm mb-0 sm:mb-2 line-clamp-2">{m.title}</h3>
                                    <p className="text-[9px] sm:text-xs text-primary sm:mb-3 hidden sm:block">Click to Rate / Save</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Rating Modal */}
            {activeMovie && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto" onClick={() => setActiveMovie(null)}>
                    <div className="bg-surface border border-white/10 p-6 rounded-2xl max-w-sm w-full relative text-center my-auto shadow-2xl max-h-[90vh] overflow-y-auto hide-scrollbar" onClick={e => e.stopPropagation()}>
                        <button onClick={() => setActiveMovie(null)} className="absolute top-4 right-4 text-gray-400 hover:text-white bg-black/50 p-1 rounded-full backdrop-blur-md"><X size={20} /></button>
                        
                        <img src={`https://image.tmdb.org/t/p/w500${activeMovie.poster_path}`} className="w-24 md:w-32 rounded-lg mx-auto mb-4 shadow-xl -mt-10 md:-mt-16" alt="poster" />
                        
                        <h2 className="text-lg md:text-xl font-bold text-white mb-1 leading-tight">{activeMovie.title}</h2>
                        <p className="text-[11px] md:text-xs text-gray-400 mb-6 line-clamp-3">{activeMovie.overview}</p>
                        
                        <div className="mb-4">
                            <p className="text-sm font-medium text-gray-300 mb-2">Have you seen this?</p>
                            
                            <div className="flex justify-center gap-1 mb-3 text-yellow-400">
                                {[1,2,3,4,5].map(star => {
                                    if (ratingValue >= star) return <Star key={star} fill="currentColor" size={32} />;
                                    if (ratingValue >= star - 0.5) return <StarHalf key={star} fill="currentColor" size={32} />;
                                    return <Star key={star} size={32} className="text-gray-600" />;
                                })}
                            </div>
                            
                            <div className="px-4">
                                <input 
                                    type="range" min="0.5" max="5" step="0.5" 
                                    value={ratingValue} 
                                    onChange={e => setRatingValue(parseFloat(e.target.value))} 
                                    className="w-full accent-primary h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                                />
                            </div>

                            <button 
                                onClick={() => handleRate(ratingValue)}
                                className="w-full mt-4 py-2 bg-primary hover:bg-primary/80 rounded-xl text-white font-bold transition-colors"
                            >
                                Submit Rating ({ratingValue})
                            </button>
                            <p className="text-xs text-gray-400 mt-2">Adjust slider and submit</p>
                        </div>

                        <hr className="border-white/10 my-4" />
                        
                        <button 
                            onClick={async () => {
                                await markMovie(activeMovie, 'saved');
                                setActiveMovie(null);
                            }}
                            className="w-full py-3 bg-white/5 hover:bg-white/10 rounded-xl text-white font-medium flex justify-center items-center gap-2 transition-colors"
                        >
                            <Bookmark size={18} /> Save for Later
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
