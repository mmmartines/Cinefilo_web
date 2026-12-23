import { useState } from 'react';
import { User } from 'lucide-react';
import type { CSSProperties } from 'react';

type UserAvatarProps = {
  sources: Array<string | null | undefined>;
  alt: string;
  size: number;
  style?: CSSProperties;
};

export function UserAvatar({ sources, alt, size, style }: UserAvatarProps) {
  const candidates = [...new Set(sources.filter((source): source is string => Boolean(source?.trim())))];
  const [sourceIndex, setSourceIndex] = useState(0);
  const source = candidates[sourceIndex];
  const baseStyle: CSSProperties = {
    width: size,
    height: size,
    flexShrink: 0,
    borderRadius: '50%',
    objectFit: 'cover',
    ...style,
  };

  if (source) {
    return <img src={source} alt={alt} referrerPolicy="no-referrer" style={baseStyle} onError={() => setSourceIndex((index) => index + 1)} />;
  }

  return (
    <span role="img" aria-label={alt} style={{ ...baseStyle, display: 'grid', placeItems: 'center', background: 'var(--color-bg-element)', color: 'var(--color-text-muted)' }}>
      <User size={Math.max(18, Math.round(size * 0.48))} aria-hidden="true" />
    </span>
  );
}
