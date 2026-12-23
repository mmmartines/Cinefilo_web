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
