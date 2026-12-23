import { supabase } from './supabase';
import { serverApiUrl } from '../config/runtime';

export type StoreSlot = 'frame' | 'background' | 'accent' | 'animation' | 'title';
export interface StoreItem {
  id: string;
  name: string;
  description: string;
  slot: StoreSlot;
  rarity: 'common' | 'uncommon' | 'rare' | 'epic';
  price: number;
  preview: { color: string; secondaryColor: string; effect?: 'glow' | 'film' | 'sparkle' };
}
export interface TicketWallet {
  balance: number;
  owned_items: string[];
  equipped: Partial<Record<StoreSlot, string>>;
  history: Array<{ id: string; amount: number; source: string; created_at: string; item_id?: string }>;
  catalog: StoreItem[];
  ads: { enabled: boolean; reason?: string };
}

// Preview metadata is shared by profile surfaces so equipped cosmetics render consistently.
export const STORE_CATALOG: StoreItem[] = [
  { id: 'frame_filmstrip', name: 'Película Clássica', description: '', slot: 'frame', rarity: 'common', price: 50, preview: { color: '#e7b84b', secondaryColor: '#251c12', effect: 'film' } },
  { id: 'frame_neon', name: 'Letreiro Neon', description: '', slot: 'frame', rarity: 'rare', price: 180, preview: { color: '#ff4b8b', secondaryColor: '#421545', effect: 'glow' } },
  { id: 'frame_redcarpet', name: 'Tapete Vermelho', description: '', slot: 'frame', rarity: 'uncommon', price: 100, preview: { color: '#e50920', secondaryColor: '#421218' } },
  { id: 'background_theater', name: 'Sala de Cinema', description: '', slot: 'background', rarity: 'common', price: 60, preview: { color: '#43151c', secondaryColor: '#120d12' } },
  { id: 'background_stars', name: 'Noite Estrelada', description: '', slot: 'background', rarity: 'uncommon', price: 100, preview: { color: '#234c83', secondaryColor: '#11192f', effect: 'sparkle' } },
  { id: 'background_vhs', name: 'Locadora VHS', description: '', slot: 'background', rarity: 'rare', price: 180, preview: { color: '#38bb91', secondaryColor: '#172b2e', effect: 'film' } },
  { id: 'accent_gold', name: 'Dourado de Festival', description: '', slot: 'accent', rarity: 'uncommon', price: 90, preview: { color: '#f5cb5c', secondaryColor: '#342812' } },
  { id: 'accent_cyan', name: 'Neon Sci-fi', description: '', slot: 'accent', rarity: 'uncommon', price: 90, preview: { color: '#3ed9ed', secondaryColor: '#102d37' } },
  { id: 'animation_projector', name: 'Feixe de Projetor', description: '', slot: 'animation', rarity: 'rare', price: 200, preview: { color: '#f5d78e', secondaryColor: '#352718', effect: 'glow' } },
  { id: 'animation_popcorn', name: 'Estreia com Pipoca', description: '', slot: 'animation', rarity: 'epic', price: 320, preview: { color: '#ffb84d', secondaryColor: '#63300b', effect: 'sparkle' } },
  { id: 'title_classic', name: 'Colecionador de Clássicos', description: '', slot: 'title', rarity: 'common', price: 50, preview: { color: '#d8d0c2', secondaryColor: '#27231e' } },
  { id: 'title_marathon', name: 'Mestre da Maratona', description: '', slot: 'title', rarity: 'rare', price: 160, preview: { color: '#ffd166', secondaryColor: '#423010' } },
];

async function requestEconomy<T>(body?: Record<string, unknown>): Promise<T> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error('Sua sessão expirou. Entre novamente.');
  let response: Response;
  try {
    response = await fetch(serverApiUrl('/api/social?route=economy'), {
      method: body ? 'POST' : 'GET',
      headers: {
        Authorization: `Bearer ${session.access_token}`,
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Não foi possível alcançar a API da loja. Verifique o endereço VITE_API_URL e a disponibilidade do server.');
  }
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status >= 500) throw new Error('O server da loja está temporariamente indisponível. Tente novamente em instantes.');
    throw new Error(result.error || 'Não foi possível acessar a carteira.');
  }
  return result.data as T;
}

export const economyService = {
  getWallet: () => requestEconomy<TicketWallet>(),
  purchase: (itemId: string) => requestEconomy<TicketWallet>({ action: 'purchase', item_id: itemId, idempotency_key: crypto.randomUUID() }),
  equip: (itemId: string | null, slot: StoreSlot) => requestEconomy<TicketWallet>({ action: 'equip', item_id: itemId, slot }),
};
