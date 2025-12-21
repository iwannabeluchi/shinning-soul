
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
 * 路径生成逻辑修复：
 * 1. 使用 "./" 强制浏览器相对于当前子目录寻找资源。
 * 2. 将 "+" 替换为 "_plus" 以避免 URL 编码问题，请确保你的文件名也同步修改。
 */
const createPool = (rarity: Rarity, count: number): Card[] => {
  return Array.from({ length: count }, (_, i) => {
    const paddedId = (i + 1).toString().padStart(3, '0');
    
    // 转换稀有度字符串为文件名：去掉空格，并将 + 替换为 _plus
    const fileNameRarity = rarity.replace('+', '_plus').replace(/\s+/g, '_').trim();
    
    // 生成路径：使用 ./assets 确保在 GitHub Pages 子目录下依然正确
    const relativePath = `./assets/cards/${fileNameRarity}-${paddedId}.png`;
    
    return {
      id: `${rarity}-${paddedId}`,
      name: `${rarity}-${paddedId}`,
      rarity,
      imageUrl: relativePath,
      description: `https://images.unsplash.com/photo-1614850523296-d8c1af93d400?auto=format&fit=crop&w=400&q=80&sig=${rarity}-${paddedId}`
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
