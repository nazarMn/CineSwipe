import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import movieRoutes from './routes/movies.js';
import userRoutes from './routes/user.js';
import catalogRoutes from './routes/catalog.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/movies', movieRoutes);
app.use('/api/user', userRoutes);
app.use('/api/catalog', catalogRoutes);

app.get('/api', (req, res) => {
    res.send('API is running...');
});

// Serve frontend in Production (Render deployment)
app.use(express.static(path.join(__dirname, '../frontend/dist')));

// Catch-all to serve React app
app.use((req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
});

// Server Start
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    
    // Database connection
    if (!process.env.MONGO_URI) {
        console.error('FATAL: MONGO_URI is not defined in environment variables! Please add it in the Render Dashboard.');
    } else {
        mongoose.connect(process.env.MONGO_URI)
            .then(() => console.log('Connected to MongoDB'))
            .catch((error) => console.error('MongoDB connection error:', error));
    }
});
