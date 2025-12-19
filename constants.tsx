
import { Card, Rarity } from './types';

export const PRICE_PER_PACK = 9.9; // 1 pack (5 cards) = 9.9 CNY

// Slot 3 Weights (LR / LR+ / LSR+ / MR)
export const WEIGHTS_SLOT_3 = {
  [Rarity.LR]: 50.00,
  [Rarity.LR_PLUS]: 31.25,
  [Rarity.LSR_PLUS]: 12.50,
  [Rarity.MR]: 6.25,
};

// Slot 4 & 5 Weights (SR / SR+ / SSR / SSR+ / LSR / VR / XR / CE / SE / SP)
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
 * 命名规则转换器:
 * 1. 全部小写
 * 2. '+' 替换为 '_plus'
 * 3. 空格替换为 '_'
 * 示例: "SSR+" -> "ssr_plus", "Memory Exchange" -> "memory_exchange"
 */
const normalizeRarityForFile = (rarity: string): string => {
  return rarity
    .toLowerCase()
    .replace(/\+/g, '_plus')
    .replace(/\s+/g, '_');
};

/**
 * 核心卡片生成逻辑
 * 如果您增加了图片数量，只需修改这里的 count 参数即可
 */
const createPool = (rarity: Rarity, count: number): Card[] => {
  const fileRarity = normalizeRarityForFile(rarity);
  
  return Array.from({ length: count }, (_, i) => {
    const paddedId = (i + 1).toString().padStart(3, '0');
    
    return {
      id: `${rarity}-${paddedId}`,
      name: `${rarity.replace('_PLUS', '+')} ${paddedId}`,
      rarity,
      // 预设路径：assets/cards/稀有度_序号.png
      imageUrl: `assets/cards/${fileRarity}_${paddedId}.png`,
      // 备用图片（当本地图片加载失败时显示）
      description: `https://picsum.photos/seed/shining_soul_${rarity}_${paddedId}/400/600`
    };
  });
};

/**
 * 卡池定义
 * 修改下方的数字（如 7, 14, 28）可以快速增减该稀有度的卡片总数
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
  [Rarity.SSR_PLUS]: createPool(Rarity.SSR_PLUS, 7),
  [Rarity.SSR]: createPool(Rarity.SSR, 7),
  [Rarity.SR_PLUS]: createPool(Rarity.SR_PLUS, 15),
  [Rarity.SR]: createPool(Rarity.SR, 15),
  
  [Rarity.R]: createPool(Rarity.R, 28),
  [Rarity.N]: createPool(Rarity.N, 28),
  
  [Rarity.MEMORY]: createPool(Rarity.MEMORY, 1),
  [Rarity.AVATAR]: createPool(Rarity.AVATAR, 1),
  [Rarity.AR_GUIDE]: createPool(Rarity.AR_GUIDE, 1),
};
