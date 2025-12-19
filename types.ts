
export enum Rarity {
  N = 'N',
  R = 'R',
  SR = 'SR',
  SR_PLUS = 'SR+',
  SSR = 'SSR',
  SSR_PLUS = 'SSR+',
  LR = 'LR',
  LR_PLUS = 'LR+',
  LSR = 'LSR',
  LSR_PLUS = 'LSR+',
  MR = 'MR',
  VR = 'VR',
  XR = 'XR',
  CE = 'CE',
  SE = 'SE',
  SP = 'SP',
  // Special Exchange Cards
  MEMORY = 'Memory Exchange',
  AVATAR = 'Avatar Exchange',
  AR_GUIDE = 'AR Guide'
}

export interface Card {
  id: string;
  name: string;
  rarity: Rarity;
  imageUrl: string;
  description?: string;
}

export interface PackResult {
  cards: Card[];
}

export interface UserState {
  totalSpent: number;
  inventory: Card[];
  pullHistory: PackResult[];
}
