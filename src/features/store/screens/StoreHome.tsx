import { useCallback, useEffect, useState, type CSSProperties } from 'react';
import { Check, Film, Loader2, RefreshCw, ShoppingBag, Sparkles, Ticket, WifiOff, X } from 'lucide-react';
import { PageHeader } from '../../../components/PageHeader';
import { economyService, type StoreItem, type StoreSlot, type TicketWallet } from '../../../services/economy';
import './StoreHome.css';
import { EmptyState } from '../../../components/EmptyState';

const SLOT_NAMES: Record<StoreSlot, string> = {
  frame: 'Molduras', background: 'Fundos', accent: 'Acentos', animation: 'Animações', title: 'Títulos',
};
const SLOT_FILTERS: Array<StoreSlot | 'all'> = ['all', 'frame', 'background', 'accent', 'animation', 'title'];
const RARITY_NAMES = { common: 'Comum', uncommon: 'Incomum', rare: 'Rara', epic: 'Épica' };

export function StoreHome() {
  const [wallet, setWallet] = useState<TicketWallet | null>(null);
  const [slot, setSlot] = useState<StoreSlot | 'all'>('all');
  const [loading, setLoading] = useState(true);
  const [busyItem, setBusyItem] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [pendingPurchase, setPendingPurchase] = useState<StoreItem | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setWallet(await economyService.getWallet());
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Não foi possível carregar a carteira.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const runItemAction = async (item: StoreItem, purchaseConfirmed = false) => {
    if (!wallet) return;
    const owned = wallet.owned_items.includes(item.id);
    const equipped = wallet.equipped[item.slot] === item.id;
    if (!owned && !purchaseConfirmed) {
      setPendingPurchase(item);
      return;
    }

    setBusyItem(item.id);
    setError('');
    setNotice('');
    setPendingPurchase(null);
    try {
      const nextWallet = owned
        ? await economyService.equip(equipped ? null : item.id, item.slot)
        : await economyService.purchase(item.id);
      setWallet({ ...wallet, ...nextWallet, catalog: wallet.catalog, history: wallet.history, ads: wallet.ads });
      setNotice(owned ? (equipped ? 'Item removido do perfil.' : 'Item equipado no perfil.') : 'Item comprado e adicionado à sua coleção.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'A operação não foi concluída.');
    } finally {
      setBusyItem('');
    }
  };

  const items = (wallet?.catalog || []).filter((item) => slot === 'all' || item.slot === slot);
  const pendingItemOwned = pendingPurchase && wallet?.owned_items.includes(pendingPurchase.id);

  return (
    <section className="store-page animate-fade-in">
      <PageHeader title="Loja Cinelândia" subtitle="Dê um toque de cinema ao seu perfil." />

      <div className="store-toolbar">
        <div className="store-balance" aria-live="polite">
          <span className="store-balance-icon"><Ticket size={21} aria-hidden="true" /></span>
          <span><small>Seu saldo</small><strong>{loading && !wallet ? '…' : wallet?.balance ?? '—'} <span>tickets</span></strong></span>
        </div>
        <button type="button" onClick={() => void load()} disabled={loading} className="store-refresh">
          {loading ? <Loader2 size={16} className="spin" /> : <RefreshCw size={16} />}
          Atualizar
        </button>
      </div>

      <section className="store-earn-panel" aria-label="Como ganhar tickets">
        <span className="store-earn-icon"><Sparkles size={21} aria-hidden="true" /></span>
        <div><h2>Ganhe tickets participando</h2><p>Avaliações, níveis e conquistas rendem tickets. Anúncios premiados serão liberados quando a integração estiver configurada.</p></div>
      </section>

      <div className="store-section-heading"><div><h2>Personalize seu perfil</h2><p>Escolha um item para ver o preço e adicionar à sua coleção.</p></div><span>{wallet ? `${wallet.catalog.length} itens` : 'Catálogo'}</span></div>

      <div className="store-filters" data-help-target="store-categories" role="group" aria-label="Filtrar itens da loja">
        {SLOT_FILTERS.map((value) => (
          <button key={value} type="button" aria-pressed={slot === value} onClick={() => setSlot(value)}>
            {value === 'all' ? 'Tudo' : SLOT_NAMES[value]}
          </button>
        ))}
      </div>

      {error && !wallet && !loading && (
        <section className="store-unavailable" role="alert">
          <span className="store-unavailable-icon"><WifiOff size={22} aria-hidden="true" /></span>
          <div><h2>A loja está temporariamente indisponível</h2><p>{error}</p><p className="store-help">Seu saldo e seus itens continuam protegidos. Tente novamente quando o server estiver acessível.</p></div>
          <button type="button" onClick={() => void load()} disabled={loading}><RefreshCw size={16} /> Tentar novamente</button>
        </section>
      )}
      {error && wallet && <p className="store-inline-error" role="alert">{error}</p>}
      {notice && <p className="store-notice" role="status"><Check size={16} />{notice}</p>}

      {loading && !wallet ? <div className="store-loading" role="status"><Loader2 size={22} className="spin" />Carregando catálogo…</div> : null}
      {wallet && items.length === 0 && <EmptyState compact title="Nenhum item nesta categoria" description="Novas personalizações aparecerão aqui quando estiverem disponíveis." icon={<ShoppingBag size={28} />} />}
      {wallet && items.length > 0 && (
        <div className="store-grid" data-help-target="store-items">
          {items.map((item) => {
            const owned = wallet.owned_items.includes(item.id);
            const equipped = wallet.equipped[item.slot] === item.id;
            const busy = busyItem === item.id;
            return (
              <article key={item.id} className="store-card">
                <div className={`store-preview store-preview-${item.slot}`} style={{ '--preview-main': item.preview.color, '--preview-secondary': item.preview.secondaryColor } as CSSProperties} aria-hidden="true">
                  <span className="store-preview-orbit" />
                  <span className="store-preview-icon">{item.slot === 'frame' ? <Film size={31} /> : <Sparkles size={27} />}</span>
                  {item.preview.effect === 'glow' && <span className="store-preview-glow" />}
                </div>
                <div className="store-card-content">
                  <div className="store-card-title"><h3>{item.name}</h3><span className={`store-rarity rarity-${item.rarity}`}>{RARITY_NAMES[item.rarity]}</span></div>
                  <p>{item.description}</p>
                  <div className="store-card-footer">
                    <strong className="store-price"><Ticket size={16} aria-hidden="true" />{item.price}</strong>
                    <button type="button" disabled={busy || (!owned && wallet.balance < item.price)} onClick={() => void runItemAction(item)} aria-label={busy ? 'Processando item' : owned ? (equipped ? `Remover ${item.name}` : `Equipar ${item.name}`) : `Comprar ${item.name} por ${item.price} tickets`} className={`store-item-action${equipped ? ' is-equipped' : ''}`}>
                      {busy ? <Loader2 size={16} className="spin" /> : equipped ? <><Check size={16} /> Equipado</> : owned ? 'Equipar' : <><ShoppingBag size={16} /> Comprar</>}
                    </button>
                  </div>
                  {!owned && wallet.balance < item.price && <small className="store-not-enough">Faltam {item.price - wallet.balance} tickets</small>}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {pendingPurchase && wallet && !pendingItemOwned && (
        <div className="store-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setPendingPurchase(null); }}>
          <section className="store-confirm-modal" role="dialog" aria-modal="true" aria-labelledby="store-confirm-title">
            <button type="button" className="store-modal-close" aria-label="Fechar confirmação" onClick={() => setPendingPurchase(null)}><X size={20} /></button>
            <span className="store-modal-ticket"><Ticket size={25} /></span>
            <p className="store-modal-eyebrow">CONFIRME SUA ESCOLHA</p>
            <h2 id="store-confirm-title">{pendingPurchase.name}</h2>
            <p>{pendingPurchase.description}</p>
            <div className="store-confirm-summary"><span>Preço <strong>{pendingPurchase.price} tickets</strong></span><span>Saldo depois <strong>{wallet.balance - pendingPurchase.price} tickets</strong></span></div>
            <div className="store-modal-actions"><button type="button" className="store-cancel" onClick={() => setPendingPurchase(null)}>Agora não</button><button type="button" className="store-confirm" disabled={wallet.balance < pendingPurchase.price || !!busyItem} onClick={() => void runItemAction(pendingPurchase, true)}><ShoppingBag size={16} /> Confirmar compra</button></div>
          </section>
        </div>
      )}
    </section>
  );
}
