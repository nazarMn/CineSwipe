import axios from 'axios';
import dotenv from 'dotenv';
dotenv.config();

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const headers = {
  Authorization: `Bearer ${process.env.TMDB_READ_ACCESS_TOKEN}`,
  accept: 'application/json'
};

export const fetchPopularMovies = async (page = 1, maxDuration = null) => {
  let url = `${TMDB_BASE_URL}/discover/movie?language=en-US&page=${page}&sort_by=popularity.desc`;
  if (maxDuration) url += `&with_runtime.lte=${maxDuration}`;
  const response = await axios.get(url, { headers });
  return response.data.results;
};

export const fetchMovieDetails = async (movieId) => {
  const response = await axios.get(`${TMDB_BASE_URL}/movie/${movieId}?language=en-US`, { headers });
  return response.data;
};

export const fetchSimilarMovies = async (movieId) => {
  const response = await axios.get(`${TMDB_BASE_URL}/movie/${movieId}/similar?language=en-US&page=1`, { headers });
  return response.data.results;
};

export const fetchMovieRecommendations = async (movieId) => {
  const response = await axios.get(`${TMDB_BASE_URL}/movie/${movieId}/recommendations?language=en-US&page=1`, { headers });
  return response.data.results;
};

export const fetchMoviesByGenres = async (genreIds, page = 1, maxDuration = null) => {
  const genresParams = genreIds.join(',');
  let url = `${TMDB_BASE_URL}/discover/movie?include_adult=false&include_video=false&language=en-US&page=${page}&sort_by=popularity.desc&with_genres=${genresParams}`;
  if (maxDuration) url += `&with_runtime.lte=${maxDuration}`;
  const response = await axios.get(url, { headers });
  return response.data.results;
};

export const fetchGenres = async () => {
    const response = await axios.get(`${TMDB_BASE_URL}/genre/movie/list?language=en-US`, { headers });
    return response.data.genres;
}
