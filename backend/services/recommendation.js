import User from '../models/User.js';
import { fetchPopularMovies, fetchMoviesByGenres, fetchSimilarMovies } from './tmdb.js';

// Recommendation Algorithm Engine
export const getRecommendationsForUser = async (userId, mood = null, maxDuration = null, page = 1) => {
    const user = await User.findById(userId);
    if (!user) throw new Error("User not found");

    let candidates = [];
    
    // 1. Hard Filters (Mood and Time)
    // Map mood to Genres (simple heuristic)
    const moodGenreMap = {
        'Relax': [35, 10751, 16], // Comedy, Family, Animation
        'Think': [99, 878, 9648], // Documentary, Sci-Fi, Mystery
        'Emotional': [18, 10749], // Drama, Romance
        'Action': [28, 12, 53] // Action, Adventure, Thriller
    };

    let requiredGenres = [];
    if (mood && moodGenreMap[mood]) {
        requiredGenres = moodGenreMap[mood];
        candidates = await fetchMoviesByGenres(requiredGenres, page, maxDuration);
    } else {
        // Find highest rated movies from User
        const topRatedIds = [];
        if (user.ratings && user.ratings.size > 0) {
            for (let [id, rating] of user.ratings.entries()) {
                if (rating >= 4) topRatedIds.push(parseInt(id));
            }
        }
        
        const candidateSourcePool = [...topRatedIds, ...user.likedMovies];

        if (candidateSourcePool.length > 0 && Math.random() > 0.3 && !maxDuration) {
             const randomSeedId = candidateSourcePool[Math.floor(Math.random() * candidateSourcePool.length)];
             // 50/50 split between algorithmic recommendations (crew/actors overlap) and similar (genre overlap)
             if (Math.random() > 0.5) {
                 candidates = await fetchMovieRecommendations(randomSeedId);
             } else {
                 candidates = await fetchSimilarMovies(randomSeedId);
             }
        } else {
            // pure popular discovery with runtime filter
            candidates = await fetchPopularMovies(page, maxDuration);
        }
    }

    // 2. Filter out already watched/swiped movies
    const seenSet = new Set([
        ...(user.likedMovies || []),
        ...(user.dislikedMovies || []),
        ...(user.watchedMovies || [])
    ]);

    candidates = candidates.filter(m => !seenSet.has(m.id));

    // Time filter (needs movie details to know exact runtime, but we can do a lazy filter if cached, 
    // or skip exact runtime filter until detail fetch. For now, rely on standard list or mock time filter)
    // Note: /discover/movie supports with_runtime.lte which we could add in tmdb.js

    // 3. Scoring System
    const userGenres = user.preferences?.genres || new Map();
    
    candidates = candidates.map(movie => {
        let score = movie.popularity || 0; // Base score
        let explanation = "Popular right now";

        // Preference Score
        let genreMatchScore = 0;
        movie.genre_ids.forEach(gId => {
            if (userGenres.has(gId.toString())) {
                genreMatchScore += userGenres.get(gId.toString()) * 10; 
            }
        });

        if (genreMatchScore > 0) {
            score += genreMatchScore;
            explanation = "Because you like these genres";
        }
        
        // Similar to likes (implied by the fetch source, could boost extra here)
        
        return { ...movie, recommendationScore: score, explanation };
    });

    // 4. Sort by score descending
    candidates.sort((a, b) => b.recommendationScore - a.recommendationScore);

    return candidates.slice(0, 20); // return top 20
}
