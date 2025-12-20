
import { Card, Rarity } from '../types.ts';
import { CARD_POOL, WEIGHTS_SLOT_3, WEIGHTS_SLOT_4_5 } from '../constants.tsx';

const getRandomFromPool = (rarity: Rarity): Card => {
  const pool = CARD_POOL[rarity];
  return pool[Math.floor(Math.random() * pool.length)];
};

const rollRarity = (weights: Record<string, number>): Rarity => {
  const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0);
  let random = Math.random() * totalWeight;
  for (const [rarity, weight] of Object.entries(weights)) {
    if (random <= weight) return rarity as Rarity;
    random -= weight;
  }
  return Object.keys(weights)[0] as Rarity;
};

export const performPackPull = (): Card[] => {
  // Slot 4 & 5: Roll first to check dependencies for Slot 1 & 2
  const s4Rarity = rollRarity(WEIGHTS_SLOT_4_5);
  const s5Rarity = rollRarity(WEIGHTS_SLOT_4_5);
  
  // Slot 3: Roll LR/LR+/LSR+/MR
  const s3Rarity = rollRarity(WEIGHTS_SLOT_3);

  // Slot 1 Logic: 1x (N / Single Memory / AR Guide)
  let s1Rarity = Rarity.N;
  if (s4Rarity === Rarity.SE || s4Rarity === Rarity.SP || s5Rarity === Rarity.SE || s5Rarity === Rarity.SP) {
    s1Rarity = Rarity.AR_GUIDE;
  } else if (s3Rarity === Rarity.MR) {
    s1Rarity = Rarity.MEMORY;
  }

  // Slot 2 Logic: 1x (R / Avatar Exchange)
  let s2Rarity = Rarity.R;
  if (s4Rarity === Rarity.VR || s5Rarity === Rarity.VR) {
    s2Rarity = Rarity.AVATAR;
  }

  return [
    getRandomFromPool(s1Rarity),
    getRandomFromPool(s2Rarity),
    getRandomFromPool(s3Rarity),
    getRandomFromPool(s4Rarity),
    getRandomFromPool(s5Rarity)
  ];
};

export const performMultiPackPull = (count: number): Card[][] => {
  return Array.from({ length: count }, () => performPackPull());
};
