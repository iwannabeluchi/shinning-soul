
import React, { useState, useEffect, useMemo } from 'react';
import { Card, Rarity } from '../types';

interface CharacterCardProps {
  card: Card;
  isRevealed: boolean;
  isLarge?: boolean;
  count?: number;
  isLocked?: boolean;
}

const CharacterCard: React.FC<CharacterCardProps> = ({ card, isRevealed, isLarge, count, isLocked }) => {
  // 这里的 imgSrc 初始化为 card.imageUrl (即 assets/cards/xxx.png)
  const [imgSrc, setImgSrc] = useState(card.imageUrl);

  // 当外部传入的 card 改变时，重置图片路径
  useEffect(() => {
    setImgSrc(card.imageUrl);
  }, [card.imageUrl]);

  const bloomColor = useMemo(() => {
    if (isLocked || !isRevealed) return 'transparent';
    
    switch (card.rarity) {
      case Rarity.SP: return 'rgba(255, 215, 0, 0.5)';
      case Rarity.SE: return 'rgba(239, 68, 68, 0.4)';
      case Rarity.CE:
      case Rarity.XR: return 'rgba(249, 115, 22, 0.35)';
      case Rarity.VR:
      case Rarity.MR: return 'rgba(245, 158, 11, 0.3)';
      case Rarity.SR:
      case Rarity.SR_PLUS:
      case Rarity.SSR:
      case Rarity.SSR_PLUS:
      case Rarity.LSR:
      case Rarity.LSR_PLUS:
      case Rarity.LR:
      case Rarity.LR_PLUS: return 'rgba(168, 85, 247, 0.3)';
      default: return 'rgba(74, 92, 82, 0.1)';
    }
  }, [card.rarity, isLocked, isRevealed]);

  /**
   * 图片加载失败时的处理逻辑
   * 如果本地 assets 中的图片不存在，会切换到 card.description 中预设的网络占位图
   */
  const handleImgError = () => {
    if (card.description && imgSrc !== card.description) {
      console.warn(`Local asset not found: ${imgSrc}. Falling back to placeholder.`);
      setImgSrc(card.description);
    }
  };

  const cardBaseClasses = `relative transition-all duration-700 group magazine-page-shape bg-white`;
  const sizeClasses = isLarge ? 'w-[min(60vw,240px)] aspect-[2/3]' : 'w-full aspect-[2/3]';
  const lockClasses = isLocked ? 'grayscale opacity-40' : '';

  if (!isRevealed) {
    return (
      <div className={`${cardBaseClasses} ${sizeClasses} bg-[#1a2533] flex items-center justify-center cursor-pointer shadow-xl hover:scale-105 transition-transform duration-500`}>
        <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-black/60"></div>
        <div className="absolute inset-4 border border-white/5 rounded-sm"></div>
        <span className="text-white/10 text-2xl md:text-4xl font-black italic select-none tracking-tighter transform -rotate-12">REVERSE</span>
        <div className="absolute bottom-6 text-[7px] md:text-[9px] text-white/5 uppercase tracking-[0.8em] font-bold">Confidential</div>
      </div>
    );
  }

  return (
    <div className="relative">
      <div 
        className={`atmosphere-glow ${card.rarity === Rarity.SP ? 'bloom-sp' : ''}`}
        style={{ backgroundColor: bloomColor }}
      ></div>

      <div className={`${cardBaseClasses} ${sizeClasses} ${lockClasses} animate-in fade-in zoom-in duration-1000 ease-out`}>
        <div className="absolute inset-0 opacity-20 pointer-events-none mix-blend-multiply bg-[url('https://www.transparenttextures.com/patterns/pinstriped-suit.png')] z-20"></div>
        
        <img 
          src={imgSrc} 
          alt={card.name} 
          onError={handleImgError}
          className={`w-full h-full object-cover transition-transform duration-[2000ms] ease-out ${!isLocked && 'group-hover:scale-110'}`} 
        />
        
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-90 pointer-events-none"></div>
        
        <div className="absolute bottom-0 left-0 right-0 p-3 md:p-5 text-white z-30">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-1.5 py-0.5 bg-black/40 backdrop-blur-md rounded-sm text-[7px] md:text-[8px] font-black uppercase tracking-tighter border border-white/10">
              {card.rarity.replace('_PLUS', '+')}
            </span>
            <div className="h-[1px] flex-1 bg-white/10"></div>
          </div>
          <h3 className="text-xs md:text-lg font-black tracking-tight leading-tight truncate uppercase italic drop-shadow-md">
            {card.name}
          </h3>
        </div>

        <div className="absolute inset-0 pointer-events-none border border-white/10 opacity-30 magazine-page-shape"></div>

        {(card.rarity === Rarity.SP || card.rarity === Rarity.SE) && !isLocked && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
            <div className="absolute bottom-[-20px] left-1/4 w-1.5 h-1.5 bg-white/30 rounded-full blur-[2px] animate-[floating-particles_5s_linear_infinite]"></div>
            <div className="absolute bottom-[-20px] left-2/3 w-2 h-2 bg-white/20 rounded-full blur-[3px] animate-[floating-particles_7s_linear_infinite_1s]"></div>
          </div>
        )}

        {count !== undefined && count > 0 && (
          <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-xl px-1.5 py-0.5 rounded-sm text-[8px] md:text-[10px] text-white font-black border border-white/10 z-30 flex items-center gap-1">
            <span className="opacity-40 text-[6px] md:text-[7px]">LOG</span>
            <span className="text-white/90">{count}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default CharacterCard;
