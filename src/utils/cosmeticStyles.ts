import type { CSSProperties } from 'react';
import { STORE_CATALOG, type StoreItem, type StoreSlot } from '../services/economy';

export function getCosmeticCardStyle(equipped: Partial<Record<StoreSlot, string>> = {}, catalog: StoreItem[] = []): CSSProperties {
  const items = [...catalog, ...STORE_CATALOG];
  const find = (slot: StoreSlot) => items.find((item) => item.id === equipped[slot]);
  const frame = find('frame');
  const background = find('background');
  const animation = find('animation');
  const style: CSSProperties = {};

  if (background) {
    const { color, secondaryColor } = background.preview;
    style.backgroundColor = secondaryColor;
    if (background.id === 'background_stars') {
      style.backgroundImage = `radial-gradient(ellipse at 78% 52%, ${color}b8 0 1%, transparent 12%), radial-gradient(ellipse at 74% 52%, #b68cff55 0 3%, transparent 22%), radial-gradient(circle at 18% 22%, ${color}cc 0 1px, transparent 2px), radial-gradient(circle at 42% 72%, #ffffffaa 0 1px, transparent 2px), radial-gradient(circle at 88% 26%, #ffffff99 0 1px, transparent 2px), linear-gradient(135deg, ${secondaryColor}, #080b18)`;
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
      style.backgroundImage = `${style.backgroundImage || 'linear-gradient(135deg, #18151a, #0b0b10)'}, repeating-linear-gradient(90deg, transparent 0 8px, ${color} 8px 15px, transparent 15px 23px), repeating-linear-gradient(90deg, transparent 0 8px, ${color} 8px 15px, transparent 15px 23px)`;
      style.backgroundSize = '100% 100%, 100% 9px, 100% 9px';
      style.backgroundPosition = 'center, top, bottom';
      style.backgroundRepeat = 'no-repeat';
    } else if (frame.id === 'frame_neon') {
      style.borderWidth = '2px';
      style.boxShadow = `0 0 8px ${color}cc, 0 0 24px ${color}66, inset 0 0 18px ${color}22`;
    } else {
      style.borderWidth = '2px';
      style.boxShadow = `inset 0 0 0 2px ${color}44, 0 5px 20px rgba(0,0,0,.28)`;
    }
  }
  if (animation) {
    const customStyle = style as CSSProperties & Record<string, string>;
    customStyle['--cosmetic-animation-color'] = animation.preview.color;
    customStyle['--cosmetic-animation-secondary'] = animation.preview.secondaryColor;
  }
  return style;
}

export function getEquippedCosmetic(equipped: Partial<Record<StoreSlot, string>> = {}, slot: StoreSlot, catalog: StoreItem[] = []): StoreItem | undefined {
  return [...catalog, ...STORE_CATALOG].find((item) => item.slot === slot && item.id === equipped[slot]);
}
