
import { Card, Rarity } from './types.ts';

export const PRICE_PER_PACK = 9.9;

export const WEIGHTS_SLOT_3 = {
  [Rarity.LR]: 50.00,
  [Rarity.LR_PLUS]: 31.25,
  [Rarity.LSR_PLUS]: 12.50,
  [Rarity.MR]: 6.25,
};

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
 * 核心逻辑：将稀有度枚举转换为文件名的一部分。
 * 默认逻辑：SR+ -> SR_PLUS
 * 提示：如果你的文件名就是 "SR+-001.png"，请删除 .replace(/\+/g, '_PLUS')
 */
const normalizeRarityForFile = (rarity: string): string => {
  return rarity.toUpperCase()
    .replace(/\+/g, '_PLUS') // 将 + 转换为 _PLUS
    .replace(/\s+/g, '_');    // 将空格转换为下划线
};

const createPool = (rarity: Rarity, count: number): Card[] => {
  const fileRarity = normalizeRarityForFile(rarity);
  
  return Array.from({ length: count }, (_, i) => {
    const paddedId = (i + 1).toString().padStart(3, '0');
    const displayRarity = rarity.replace('_PLUS', '+');
    const name = `${displayRarity}-${paddedId}`;
    
    return {
      id: `${rarity}-${paddedId}`,
      name: name,
      rarity,
      // 直接使用 assets/ 开头，不带 ./ 
      // 浏览器会自动相对于 index.html 所在的目录寻找
      imageUrl: `assets/cards/${fileRarity}-${paddedId}.png`,
      description: `https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=400&q=80&sig=${fileRarity}-${paddedId}`
    };
  });
};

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
