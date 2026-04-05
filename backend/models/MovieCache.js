import mongoose from 'mongoose';

const movieCacheSchema = new mongoose.Schema({
  tmdbId: { type: Number, required: true, unique: true },
  title: { type: String, required: true },
  genres: [{ type: Number }], // array of genre IDs
  runtime: { type: Number },
  poster_path: { type: String },
  backdrop_path: { type: String },
  overview: { type: String },
  vote_average: { type: Number },
  popularity: { type: Number },
  release_date: { type: String }
}, { timestamps: true });

export default mongoose.model('MovieCache', movieCacheSchema);
