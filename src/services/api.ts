import axios from 'axios';
import { TMDB_API_KEY } from '../config/runtime';

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

export const tmdbApi = axios.create({
  baseURL: TMDB_BASE_URL,
  params: {
    api_key: TMDB_API_KEY,
    language: 'pt-BR',
  }
});

tmdbApi.interceptors.request.use((config) => {
  if (!TMDB_API_KEY) {
    return Promise.reject(new Error('Configure VITE_TMDB_API_KEY no .env.local do Web.'));
  }
  return config;
});

// APIs para o Catálogo (Fase 1)
export const getTrendingMovies = async (page: number = 1, signal?: AbortSignal) => {
  const res = await tmdbApi.get('/trending/movie/week', { params: { page }, signal });
  return res.data.results;
};

export const getUpcomingMovies = async (page: number = 1, signal?: AbortSignal) => {
  const res = await tmdbApi.get('/movie/upcoming', {
    params: { region: 'BR', page },
    signal,
  });
  return res.data.results;
};

export const getNowPlayingMovies = async (page: number = 1, signal?: AbortSignal) => {
  const res = await tmdbApi.get('/movie/now_playing', {
    params: { region: 'BR', page },
    signal,
  });
  return res.data.results;
};

export const getMovieDetails = async (id: number | string, signal?: AbortSignal) => {
  const res = await tmdbApi.get(`/movie/${id}`, {
    params: { append_to_response: 'credits,videos,watch/providers' },
    signal,
  });
  return res.data;
};

export const getGenres = async (signal?: AbortSignal) => {
  const response = await tmdbApi.get('/genre/movie/list', {
    params: { language: 'pt-BR' },
    signal,
  });
  return response.data.genres;
};

export const getWatchProviders = async (signal?: AbortSignal) => {
  const response = await tmdbApi.get('/watch/providers/movie', {
    params: { language: 'pt-BR', watch_region: 'BR' },
    signal,
  });
  return response.data.results;
};

export const fetchFilteredMovies = async (
  page: number = 1,
  query: string = '',
  genreIds: number[] = [],
  year: string = '',
  watchProvidersIds: number[] = [],
  signal?: AbortSignal,
) => {
  let endpoint = '/movie/popular';
  let params: Record<string, string | number> = { language: 'pt-BR', page };

    if (query.trim() !== '') {
      endpoint = '/search/movie';
      params.query = query;
      if (year) params.primary_release_year = year;

      const response = await tmdbApi.get(endpoint, { params, signal });
      let results = response.data.results;

      if (genreIds.length > 0) {
        results = results.filter((movie: any) => movie.genre_ids && movie.genre_ids.some((id: number) => genreIds.includes(id)));
      }
      return results;

    } else if (genreIds.length > 0 || year || watchProvidersIds.length > 0) {
      endpoint = '/discover/movie';
      if (genreIds.length > 0) params.with_genres = genreIds.join('|');
      if (year) params.primary_release_year = year;
      if (watchProvidersIds.length > 0) {
        params.with_watch_providers = watchProvidersIds.join('|');
        params.watch_region = 'BR';
      }

      const response = await tmdbApi.get(endpoint, { params, signal });
      return response.data.results;
    } else {
      const response = await tmdbApi.get(endpoint, { params, signal });
      return response.data.results;
  }
};
