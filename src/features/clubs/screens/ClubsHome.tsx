import { useCallback, useEffect, useState } from 'react';
import { Loader2, Plus, Users } from 'lucide-react';
import { supabase } from '../../../services/supabase';
import { serverApiUrl } from '../../../config/runtime';
import { PageHeader } from '../../../components/PageHeader';
import { EmptyState } from '../../../components/EmptyState';

interface Club {
  _id: string;
  name: string;
  description?: string;
  joinCode: string;
  members?: string[];
}

export function ClubsHome({ embedded = false }: { embedded?: boolean }) {
  const [clubs, setClubs] = useState<Club[]>([]);
  const [clubName, setClubName] = useState('');
  const [description, setDescription] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [mode, setMode] = useState<'join' | 'create'>('join');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadClubs = useCallback(async (signal?: AbortSignal) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error('Sua sessão expirou. Entre novamente.');

    const response = await fetch(serverApiUrl('/api/social?route=clubs'), {
      headers: { Authorization: `Bearer ${session.access_token}` },
      signal,
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Não foi possível carregar os clubes.');
    setClubs(result.data || []);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadClubs(controller.signal)
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : 'Erro ao carregar clubes.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [loadClubs]);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setSubmitting(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Sua sessão expirou. Entre novamente.');

      const joining = mode === 'join';
      const response = await fetch(serverApiUrl(`/api/social?route=clubs${joining ? '&action=join' : ''}`), {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(joining
          ? { joinCode: joinCode.trim().toUpperCase() }
          : { name: clubName.trim(), description: description.trim() }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.error || 'A operação não foi concluída.');

      setMessage(joining ? 'Você entrou no clube.' : 'Clube criado. Compartilhe o código de convite com seus amigos.');
      setJoinCode('');
      setClubName('');
      setDescription('');
      await loadClubs();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Erro de conexão com o servidor.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="animate-fade-in" data-help-target="clubs" style={{ width: '100%', padding: embedded ? 0 : '0 16px' }}>
      {!embedded && <PageHeader title="Clubes de cinema" subtitle="Crie um grupo ou entre usando um código de convite." />}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: '24px', alignItems: 'start' }}>
        <section className="glass-panel" aria-labelledby="club-action-title" style={{ padding: '20px', borderRadius: '16px' }}>
          <h2 id="club-action-title" style={{ marginTop: 0 }}>Clubes</h2>
          <div role="group" aria-label="Ação de clube" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '20px' }}>
            <button type="button" aria-pressed={mode === 'join'} onClick={() => setMode('join')} style={{ minHeight: '44px', padding: '8px 10px', borderRadius: '10px', border: `1px solid ${mode === 'join' ? 'var(--color-primary)' : 'var(--color-border)'}`, background: mode === 'join' ? 'rgba(229,9,20,.12)' : 'var(--color-bg-element)', color: mode === 'join' ? 'var(--color-primary)' : 'var(--color-text-main)', fontWeight: 700, cursor: 'pointer' }}>Entrar com código</button>
            <button type="button" aria-pressed={mode === 'create'} onClick={() => setMode('create')} style={{ minHeight: '44px', padding: '8px 10px', borderRadius: '10px', border: `1px solid ${mode === 'create' ? 'var(--color-primary)' : 'var(--color-border)'}`, background: mode === 'create' ? 'var(--color-primary)' : 'var(--color-bg-element)', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Criar clube</button>
          </div>
          <form onSubmit={submit} style={{ display: 'grid', gap: '14px' }}>
            {mode === 'join' ? (
              <label style={{ display: 'grid', gap: '8px', color: 'var(--color-text-muted)' }}>
                Código de convite
                <input aria-label="Código de convite" autoCapitalize="characters" maxLength={6} minLength={6} pattern="[A-Za-z0-9]{6}" required value={joinCode} onChange={(event) => setJoinCode(event.target.value.toUpperCase())} placeholder="Ex.: AB12CD" />
              </label>
            ) : (
              <>
                <label style={{ display: 'grid', gap: '8px', color: 'var(--color-text-muted)' }}>
                  Nome do clube
                  <input required minLength={3} maxLength={50} value={clubName} onChange={(event) => setClubName(event.target.value)} />
                </label>
                <label style={{ display: 'grid', gap: '8px', color: 'var(--color-text-muted)' }}>
                  Descrição (opcional)
                  <textarea maxLength={300} rows={3} value={description} onChange={(event) => setDescription(event.target.value)} />
                </label>
              </>
            )}
            {error && <p role="alert" style={{ color: 'var(--color-primary)', margin: 0 }}>{error}</p>}
            {message && <p role="status" style={{ color: 'var(--color-text-main)', margin: 0 }}>{message}</p>}
            <button type="submit" disabled={submitting} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '12px 16px', border: 0, borderRadius: '10px', background: 'var(--color-primary)', color: '#fff', fontWeight: 700, cursor: submitting ? 'wait' : 'pointer' }}>
              {submitting ? <Loader2 size={18} aria-hidden="true" className="spin" /> : mode === 'join' ? <Users size={18} aria-hidden="true" /> : <Plus size={18} aria-hidden="true" />}
              {submitting ? 'Aguarde…' : mode === 'join' ? 'Entrar no clube' : 'Criar clube'}
            </button>
          </form>
        </section>
        <section aria-labelledby="my-clubs-title">
          <h2 id="my-clubs-title">Meus clubes</h2>
          {loading ? <p role="status">Carregando clubes…</p> : error && clubs.length === 0 ? null : clubs.length === 0 ? (
            <EmptyState compact title="Você ainda não participa de nenhum clube" description="Crie um clube ou entre usando um código de convite." icon={<Users size={28} />} />
          ) : (
            <ul style={{ display: 'grid', gap: '12px', padding: 0, listStyle: 'none' }}>
              {clubs.map((club) => (
                <li key={club._id} className="glass-panel" style={{ padding: '18px', borderRadius: '14px' }}>
                  <h3 style={{ margin: '0 0 6px' }}>{club.name}</h3>
                  {club.description && <p style={{ color: 'var(--color-text-muted)', margin: '0 0 12px' }}>{club.description}</p>}
                  <p style={{ margin: 0, color: 'var(--color-text-muted)' }}>{club.members?.length ?? 1} membros</p>
                  <p style={{ margin: '12px 0 0', fontWeight: 700 }}>Convite: <code>{club.joinCode}</code></p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </section>
  );
}
