import express from 'express';
import auth from '../middleware/auth.js';
import { getRecommendationsForUser } from '../services/recommendation.js';

const router = express.Router();

// Get smart recommendation feed
router.get('/feed', auth, async (req, res) => {
    try {
        const userId = req.user.id;
        const page = parseInt(req.query.page) || 1;
        const mood = req.query.mood || null;
        const duration = req.query.duration ? parseInt(req.query.duration) : null;
        
        const recommendations = await getRecommendationsForUser(userId, mood, duration, page);
        
        res.json(recommendations);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

export default router;
