
import { Card, Rarity } from './types';

export const PRICE_PER_PACK = 9.9;

// Slot 3 Weights: Determines the middle card rarity
export const WEIGHTS_SLOT_3 = {
  [Rarity.LR]: 50.00,
  [Rarity.LR_PLUS]: 31.25,
  [Rarity.LSR_PLUS]: 12.50,
  [Rarity.MR]: 6.25,
};

// Slot 4 & 5 Weights: Determines the last two cards rarity
export const WEIGHTS_SLOT_4_5 = {
  [Rarity.SR]: 75.00,
  [Rarity.SR_PLUS]: 37.50,
  [Rarity.SSR]: 31.25,
  [Rarity.SSR_PLUS]: 18.75,
  [Rarity.LSR]: 25.00,
  [Rarity.VR]: 6.25,
  [Rarity.XR]: 3.13,
  [Rarity.CE]: 3.13,
  [Rarity.SE]: 0.78,
  [Rarity.SP]: 0.05,
};

/**
 * Normalizes rarity for file paths to match uppercase filenames:
 * SP -> SP, SR_PLUS -> SR_PLUS, etc.
 */
const normalizeRarityForFile = (rarity: string): string => {
  return rarity.toUpperCase().replace(/\+/g, '_PLUS').replace(/\s+/g, '_');
};

/**
 * Generates a card pool for a specific rarity.
 * Uses generic naming format: {RARITY}-{ID} (e.g., SP-001)
 */
const createPool = (rarity: Rarity, count: number): Card[] => {
  const fileRarity = normalizeRarityForFile(rarity);
  
  return Array.from({ length: count }, (_, i) => {
    const paddedId = (i + 1).toString().padStart(3, '0');
    // Generates generic name like "SP-001" or "SR+-001"
    const displayRarity = rarity.replace('_PLUS', '+');
    const name = `${displayRarity}-${paddedId}`;
    
    return {
      id: `${rarity}-${paddedId}`,
      name: name,
      rarity,
      // Path adjusted to use uppercase rarity part as requested: assets/cards/RARITY_001.png
      imageUrl: `assets/cards/${fileRarity}_${paddedId}.png`,
      // Fallback placeholder image
      description: `https://picsum.photos/seed/shining_soul_${rarity}_${paddedId}/400/600`
    };
  });
};

/**
 * Full card pool definition with updated counts.
 * Counts are set to accommodate the scraped images (SP:1, SE:6, etc.)
 */
export const CARD_POOL: Record<Rarity, Card[]> = {
  [Rarity.SP]: createPool(Rarity.SP, 1),
  [Rarity.SE]: createPool(Rarity.SE, 6),
  [Rarity.CE]: createPool(Rarity.CE, 6),
  [Rarity.XR]: createPool(Rarity.XR, 6),
  [Rarity.VR]: createPool(Rarity.VR, 6),
  [Rarity.MR]: createPool(Rarity.MR, 6),
  
  [Rarity.LSR_PLUS]: createPool(Rarity.LSR_PLUS, 10),
  [Rarity.LSR]: createPool(Rarity.LSR, 10),
  [Rarity.LR_PLUS]: createPool(Rarity.LR_PLUS, 14),
  [Rarity.LR]: createPool(Rarity.LR, 14),
  [Rarity.SSR_PLUS]: createPool(Rarity.SSR_PLUS, 12),
  [Rarity.SSR]: createPool(Rarity.SSR, 12),
  [Rarity.SR_PLUS]: createPool(Rarity.SR_PLUS, 15),
  [Rarity.SR]: createPool(Rarity.SR, 15),
  
  [Rarity.R]: createPool(Rarity.R, 20),
  [Rarity.N]: createPool(Rarity.N, 20),
  
  [Rarity.MEMORY]: createPool(Rarity.MEMORY, 1),
  [Rarity.AVATAR]: createPool(Rarity.AVATAR, 1),
  [Rarity.AR_GUIDE]: createPool(Rarity.AR_GUIDE, 1),
};
