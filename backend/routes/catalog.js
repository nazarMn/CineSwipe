import express from 'express';
import axios from 'axios';
import auth from '../middleware/auth.js';

const router = express.Router();
const headers = { Authorization: `Bearer ${process.env.TMDB_READ_ACCESS_TOKEN}`, accept: 'application/json' };

router.get('/search', auth, async (req, res) => {
    try {
        const query = req.query.q;
        const page = req.query.page || 1;
        if (!query) return res.json([]);
        const response = await axios.get(`https://api.themoviedb.org/3/search/movie?query=${encodeURIComponent(query)}&language=en-US&page=${page}`, { headers });
        res.json(response.data.results);
    } catch (err) { res.status(500).send('Error in search'); }
});

router.get('/popular', auth, async (req, res) => {
    try {
        const page = req.query.page || 1;
        // vote_count.desc fetches iconic highly-rated mega-movies (perfect for Training SWIPER and catalog default)
        const response = await axios.get(`https://api.themoviedb.org/3/discover/movie?sort_by=vote_count.desc&language=en-US&page=${page}`, { headers });
        res.json(response.data.results);
    } catch (err) { res.status(500).send('Error fetching popular'); }
});

export default router;
