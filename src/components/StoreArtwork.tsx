import type { StoreItem } from '../services/economy';

export function StoreArtwork({ item }: { item: StoreItem }) {
  const { color, secondaryColor } = item.preview;
  const common = { stroke: color, strokeWidth: 2.5, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <svg viewBox="0 0 180 120" role="img" aria-label={`Arte de ${item.name}`} className="store-artwork">
      <defs><linearGradient id={`art-${item.id}`} x1="0" x2="1" y1="0" y2="1"><stop stopColor={secondaryColor} /><stop offset="1" stopColor={color} stopOpacity=".38" /></linearGradient></defs>
      <rect width="180" height="120" rx="18" fill={`url(#art-${item.id})`} />
      {item.slot === 'frame' && <>
        <rect x="25" y="14" width="130" height="92" rx="14" {...common} />
        <rect x="34" y="23" width="112" height="74" rx="10" {...common} opacity=".5" />
        <circle cx="25" cy="28" r="5" fill={color} /><circle cx="155" cy="28" r="5" fill={color} /><circle cx="25" cy="92" r="5" fill={color} /><circle cx="155" cy="92" r="5" fill={color} />
      </>}
      {item.slot === 'background' && <>
        <path d="M0 88 Q35 55 70 88 T140 88 T210 88" {...common} opacity=".65" />
        <circle cx="42" cy="35" r="12" {...common} /><circle cx="42" cy="35" r="4" fill={color} />
        <path d="M115 20v32M99 36h32" {...common} /><path d="M132 77l5 10 10 5-10 5-5 10-5-10-10-5 10-5z" fill={color} opacity=".8" />
      </>}
      {item.slot === 'accent' && <>
        <path d="M24 88 C45 22 78 22 91 70 S132 112 156 34" {...common} />
        <circle cx="52" cy="50" r="7" fill={color} /><circle cx="118" cy="78" r="5" fill={color} /><path d="M24 96h132" {...common} opacity=".4" />
      </>}
      {item.slot === 'animation' && <>
        <path d="M28 92 Q90 16 152 92" {...common} /><path d="M50 78 Q90 36 130 78" {...common} opacity=".55" />
        <circle cx="90" cy="57" r="8" fill={color} /><path d="M90 18v20M59 25l14 14M121 25l-14 14" {...common} />
      </>}
      {item.slot === 'title' && <>
        <rect x="26" y="34" width="128" height="52" rx="12" fill={color} opacity=".18" stroke={color} strokeWidth="2" />
        <path d="M45 60h90" {...common} /><path d="M60 48h60" {...common} opacity=".6" /><circle cx="40" cy="60" r="4" fill={color} /><circle cx="140" cy="60" r="4" fill={color} />
      </>}
    </svg>
  );
}
