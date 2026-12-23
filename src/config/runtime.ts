const env = import.meta.env;

export const API_BASE_URL = (
  env.VITE_API_URL?.trim() ||
  env.EXPO_PUBLIC_API_URL?.trim() ||
  'https://cinefilo-server.vercel.app'
).replace(/\/+$/, '');

export const TMDB_API_KEY =
  env.VITE_TMDB_API_KEY?.trim() || env.EXPO_PUBLIC_TMDB_API_KEY?.trim() || '';

export const SUPABASE_URL =
  env.VITE_SUPABASE_URL?.trim() || env.EXPO_PUBLIC_SUPABASE_URL?.trim() || '';

export const SUPABASE_PUBLIC_KEY =
  env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ||
  env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
  '';

export function serverApiUrl(path: string): string {
  return `${API_BASE_URL}/${path.replace(/^\/+/, '')}`;
}
