import type { CSSProperties } from 'react';
import { STORE_CATALOG, type StoreItem, type StoreSlot } from '../services/economy';

export function getCosmeticCardStyle(equipped: Partial<Record<StoreSlot, string>> = {}, catalog: StoreItem[] = []): CSSProperties {
  const items = [...catalog, ...STORE_CATALOG];
  const find = (slot: StoreSlot) => items.find((item) => item.id === equipped[slot]);
  const frame = find('frame');
  const background = find('background');
  const style: CSSProperties = {};

  if (background) {
    const { color, secondaryColor } = background.preview;
    style.backgroundColor = secondaryColor;
    if (background.id === 'background_stars') {
      style.backgroundImage = `radial-gradient(circle at 18% 22%, ${color}aa 0 2px, transparent 3px), radial-gradient(circle at 78% 35%, ${color}88 0 1px, transparent 2px), linear-gradient(135deg, ${secondaryColor}, #080b18)`;
    } else if (background.id === 'background_vhs') {
      style.backgroundImage = `repeating-linear-gradient(0deg, transparent 0 8px, ${color}22 9px 10px), linear-gradient(135deg, ${secondaryColor}, #10151a)`;
    } else {
      style.backgroundImage = `linear-gradient(135deg, ${color}22, transparent 55%), linear-gradient(180deg, ${secondaryColor}, #111114)`;
    }
  }

  if (frame) {
    const { color } = frame.preview;
    style.borderColor = color;
    if (frame.id === 'frame_filmstrip') {
      style.borderWidth = '3px';
      style.borderStyle = 'double';
      style.boxShadow = `inset 0 0 0 3px ${color}55, 0 0 0 1px ${color}44`;
    } else if (frame.id === 'frame_neon') {
      style.borderWidth = '2px';
      style.boxShadow = `0 0 8px ${color}cc, 0 0 24px ${color}66, inset 0 0 18px ${color}22`;
    } else {
      style.borderWidth = '2px';
      style.boxShadow = `inset 0 0 0 2px ${color}44, 0 5px 20px rgba(0,0,0,.28)`;
    }
  }
  return style;
}
