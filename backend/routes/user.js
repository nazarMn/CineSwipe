import express from 'express';
import auth from '../middleware/auth.js';
import User from '../models/User.js';
import { fetchMovieDetails } from '../services/tmdb.js';
const router = express.Router();

// Swipe interaction (like/dislike)
router.post('/swipe', auth, async (req, res) => {
    try {
        const { movieId, action, genres } = req.body; // action: 'like' or 'dislike', genres: [id1, id2]
        const user = await User.findById(req.user.id);
        
        if (action === 'like') {
            if (!user.likedMovies.includes(movieId)) {
                user.likedMovies.push(movieId);
            }
            // Update preferences
            if (genres && genres.length > 0) {
                // Since Mongoose Map values requires explicitly getting/setting or we can just make it a JS object
                let prefs = user.preferences.genres || new Map();
                genres.forEach(gId => {
                    const strId = gId.toString();
                    let currentScore = prefs.get(strId) || 0;
                    prefs.set(strId, currentScore + 1);
                });
                user.preferences.genres = prefs;
            }
        } else if (action === 'dislike') {
            if (!user.dislikedMovies.includes(movieId)) {
                user.dislikedMovies.push(movieId);
            }
            // Slightly penalize genres
            if (genres && genres.length > 0) {
                let prefs = user.preferences.genres || new Map();
                genres.forEach(gId => {
                    const strId = gId.toString();
                    let currentScore = prefs.get(strId) || 0;
                    if(currentScore > 0) {
                       prefs.set(strId, currentScore - 0.5);
                    }
                });
                user.preferences.genres = prefs;
            }
        }

        await user.save();
        res.json({ success: true });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Mark watched or saved, with optional rating
router.post('/action', auth, async (req, res) => {
    try {
        const { movieId, type, rating, genres } = req.body; 
        const user = await User.findById(req.user.id);
        
        if (type === 'watched' && !user.watchedMovies.includes(movieId)) {
            user.watchedMovies.push(movieId);
        } else if (type === 'saved' && !user.savedMovies.includes(movieId)) {
            user.savedMovies.push(movieId);
        }

        // Apply rating if provided (e.g. 1 to 5)
        if (rating && type === 'watched') {
            const strId = movieId.toString();
            user.ratings.set(strId, rating);
            
            // Train algorithm more deeply on high ratings!
            if (rating >= 3 && genres && genres.length > 0) {
                let prefs = user.preferences.genres || new Map();
                const multiplier = rating >= 4 ? 2 : 1; // Double points for 4-5 stars
                genres.forEach(gId => {
                    const gStr = gId.toString();
                    let currentScore = prefs.get(gStr) || 0;
                    prefs.set(gStr, currentScore + multiplier);
                });
                user.preferences.genres = prefs;
            } else if (rating <= 2 && genres && genres.length > 0) {
                // Penalize if rated poorly
                let prefs = user.preferences.genres || new Map();
                genres.forEach(gId => {
                    const gStr = gId.toString();
                    let currentScore = prefs.get(gStr) || 0;
                    if(currentScore > 0) prefs.set(gStr, currentScore - 1);
                });
                user.preferences.genres = prefs;
            }
        }
        
        await user.save();
        res.json({ success: true });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Remove a movie from lists
router.delete('/action/:movieId/:type', auth, async (req, res) => {
    try {
        const { movieId, type } = req.params;
        const numId = parseInt(movieId);
        const user = await User.findById(req.user.id);
        
        if (type === 'saved') {
            user.savedMovies = user.savedMovies.filter(id => id !== numId);
        } else if (type === 'watched') {
            user.watchedMovies = user.watchedMovies.filter(id => id !== numId);
            user.ratings.delete(movieId);
        }
        await user.save();
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get profile and populated lists
router.get('/profile', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        
        const fetchDetails = async (idList) => {
           const promises = idList.slice(-20).map(id => fetchMovieDetails(id).catch(() => null)); // Limit to last 20 for performance
           const results = await Promise.all(promises);
           return results.filter(Boolean); 
        };

        const watchedDetails = await fetchDetails(user.watchedMovies);
        const savedDetails = await fetchDetails(user.savedMovies);
        
        // Attach user ratings to movies returned
        const mapRatings = (movieList) => movieList.map(m => ({ 
           ...m, 
           userRating: user.ratings.get(m.id.toString()) || null 
        }));

        res.json({
            email: user.email,
            watchedMovies: mapRatings(watchedDetails),
            savedMovies: mapRatings(savedDetails),
            ratingsMap: Object.fromEntries(user.ratings),
            stats: {
               likes: user.likedMovies.length,
               dislikes: user.dislikedMovies.length,
               rated: user.ratings.size
            }
        });
    } catch(err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

export default router;
