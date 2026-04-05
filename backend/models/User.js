import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  likedMovies: [{ type: Number }], // TMDb IDs
  dislikedMovies: [{ type: Number }],
  watchedMovies: [{ type: Number }],
  savedMovies: [{ type: Number }],
  ratings: { type: Map, of: Number, default: {} },
  preferences: {
    genres: { type: Map, of: Number, default: {} }, // Maps genreId to a score
    avgDuration: { type: Number, default: 0 },
  }
}, { timestamps: true });

export default mongoose.model('User', userSchema);
