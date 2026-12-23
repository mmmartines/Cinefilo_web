import type { CSSProperties } from 'react';
import { Sparkles } from 'lucide-react';
import { UserAvatar } from './UserAvatar';
import { STORE_CATALOG, type StoreItem, type StoreSlot } from '../services/economy';

type ProfileAvatarProps = {
  sources: Array<string | null | undefined>;
  alt: string;
  size?: number;
  equipped?: Partial<Record<StoreSlot, string>>;
  catalog?: StoreItem[];
  className?: string;
};

export function ProfileAvatar({ sources, alt, size = 72, equipped = {}, catalog = [], className }: ProfileAvatarProps) {
  const item = (slot: StoreSlot) => [...catalog, ...STORE_CATALOG].find((entry: StoreItem) => entry.id === equipped[slot]);
  const frame = item('frame');
  const background = item('background');
  const accent = item('accent');
  const animation = item('animation');
  const outerStyle: CSSProperties = {
    width: size,
    height: size,
    position: 'relative',
    display: 'grid',
    placeItems: 'center',
    flexShrink: 0,
    overflow: 'hidden',
    borderRadius: Math.max(14, Math.round(size * 0.22)),
    background: background?.preview.secondaryColor || 'var(--color-bg-element)',
    border: `${Math.max(2, Math.round(size * 0.035))}px solid ${frame?.preview.color || accent?.preview.color || 'var(--color-border-strong)'}`,
    boxShadow: animation?.preview.effect === 'glow' ? `0 0 20px ${animation.preview.color}66` : '0 6px 16px rgba(0,0,0,.3)',
  };
  return (
    <span className={className} style={outerStyle} title={frame || background ? 'Personalização equipada' : undefined}>
      {background?.preview.effect === 'sparkle' && <Sparkles size={Math.max(14, Math.round(size * .22))} color={background.preview.color} style={{ position: 'absolute', top: 7, right: 7 }} aria-hidden="true" />}
      <UserAvatar sources={sources} alt={alt} size={Math.round(size * .68)} style={{ border: `2px solid ${frame?.preview.color || accent?.preview.color || 'rgba(255,255,255,.35)'}`, position: 'relative', zIndex: 1 }} />
    </span>
  );
}
