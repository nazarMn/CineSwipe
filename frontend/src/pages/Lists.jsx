import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuthStore } from '../store/useAuth';
import { Bookmark, Eye, Heart, XCircle, Star, StarHalf } from 'lucide-react';

export default function Lists() {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const token = useAuthStore(state => state.token);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await axios.get('/api/user/profile', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setProfile(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, [token]);

    if (loading) return <div className="h-screen flex items-center justify-center text-white">Loading...</div>;
    if (!profile) return <div className="h-screen flex items-center justify-center text-white">Failed to load profile.</div>;

    const MovieGrid = ({ title, icon: Icon, movies }) => (
        <div className="mb-8">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Icon className="text-primary" /> {title} ({movies.length})
            </h2>
            {movies.length === 0 ? (
                <p className="text-sm text-gray-400">No movies here yet.</p>
            ) : (
                <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {movies.map(m => (
                        <div key={m.id} className="relative group rounded-lg overflow-hidden border border-white/10">
                            <img 
                                src={`https://image.tmdb.org/t/p/w500${m.poster_path}`} 
                                alt={m.title} 
                                className="w-full h-auto aspect-[2/3] object-cover transition-transform group-hover:scale-105"
                                loading="lazy"
                            />
                            {m.userRating && (
                                <div className="absolute top-2 right-2 bg-black/80 backdrop-blur-md px-2 py-1 rounded border border-yellow-500/50 flex items-center gap-1 text-yellow-400 font-bold text-xs">
                                    {m.userRating} <Star fill="currentColor" size={10} />
                                </div>
                            )}
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <span className="text-white text-xs font-semibold px-2 text-center">{m.title}</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );

    return (
        <div className="h-full bg-background pt-8 pb-32 px-4 overflow-y-auto">
            <div className="max-w-4xl mx-auto">
                <div className="bg-surface p-6 rounded-2xl border border-white/5 shadow-2xl mb-8 flex flex-col md:flex-row justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-white mb-1">{profile.email}</h1>
                        <p className="text-gray-400 text-sm">CineSwipe Member</p>
                    </div>
                    <div className="flex gap-6 mt-4 md:mt-0 text-center">
                        <div>
                            <p className="text-2xl font-bold text-green-500 flex items-center justify-center gap-1"><Heart size={18}/> {profile.stats.likes}</p>
                            <p className="text-xs text-gray-400 uppercase tracking-wider">Swiped Right</p>
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-primary flex items-center justify-center gap-1"><XCircle size={18}/> {profile.stats.dislikes}</p>
                            <p className="text-xs text-gray-400 uppercase tracking-wider">Passed</p>
                        </div>
                    </div>
                </div>

                <MovieGrid title="Saved for Later" icon={Bookmark} movies={profile.savedMovies} />
                <MovieGrid title="Already Watched" icon={Eye} movies={profile.watchedMovies} />
            </div>
        </div>
    );
}
