
import React, { useState, useEffect, useMemo } from 'react';
import { Card, Rarity } from '../types.ts';

interface CharacterCardProps {
  card: Card;
  isRevealed: boolean;
  isLarge?: boolean;
  count?: number;
  isLocked?: boolean;
}

const CharacterCard: React.FC<CharacterCardProps> = ({ card, isRevealed, isLarge, count, isLocked }) => {
  const [imgSrc, setImgSrc] = useState(card.imageUrl);
  const [hasError, setHasError] = useState(false);

  // 当卡片变更时重置状态
  useEffect(() => {
    setImgSrc(card.imageUrl.trim());
    setHasError(false);
  }, [card.id, card.imageUrl]);

  const bloomColor = useMemo(() => {
    if (isLocked || !isRevealed) return 'transparent';
    switch (card.rarity) {
      case Rarity.SP: return 'rgba(255, 235, 50, 1)'; 
      case Rarity.SE: return 'rgba(255, 30, 30, 1)';  
      case Rarity.CE: return 'rgba(255, 30, 30, 1)';  
      case Rarity.XR: return 'rgba(255, 140, 0, 1)'; 
      case Rarity.VR: return 'rgba(255, 200, 0, 0.9)'; 
      case Rarity.MR: return 'rgba(255, 200, 0, 0.9)'; 
      case Rarity.LSR_PLUS: return 'rgba(200, 100, 255, 0.9)'; 
      case Rarity.LSR: return 'rgba(200, 100, 255, 0.9)'; 
      default: return 'rgba(255, 255, 255, 0.4)'; 
    }
  }, [card.rarity, isLocked, isRevealed]);

  const handleImgError = () => {
    if (!hasError) {
      console.warn(`[Gacha Warning] 图片加载失败。资源名: ${card.name}, 尝试路径: "${imgSrc}"`);
      
      // 这里的路径也要相对于 index.html，所以添加 ./
      setImgSrc('./assets/cards/default.png');
      setHasError(true);
    } else if (imgSrc !== card.description) {
      setImgSrc(card.description || 'https://via.placeholder.com/400x600?text=Asset+Missing');
    }
  };

  const cardBaseClasses = `relative transition-all duration-700 group magazine-page-shape bg-[#2a2723] overflow-hidden`;
  const sizeClasses = isLarge ? 'w-[min(60vw,240px)] aspect-[2/3]' : 'w-full aspect-[2/3]';
  const lockClasses = isLocked ? 'grayscale opacity-50 blur-[1px]' : 'shadow-2xl';

  if (!isRevealed) {
    return (
      <div className={`${cardBaseClasses} ${sizeClasses} flex items-center justify-center cursor-pointer shadow-xl border border-white/5`}>
        <div className="absolute inset-0 bg-gradient-to-br from-[#3e3a36] to-black"></div>
        <span className="text-white/5 text-2xl md:text-4xl font-black italic select-none -rotate-12 tracking-tighter">REVERSE</span>
      </div>
    );
  }

  return (
    <div className="relative">
      <div 
        className={`atmosphere-glow ${card.rarity === Rarity.SP ? 'bloom-sp' : ''}`}
        style={{ backgroundColor: bloomColor }}
      ></div>

      <div className={`${cardBaseClasses} ${sizeClasses} ${lockClasses} animate-in fade-in zoom-in duration-700 border border-white/10`}>
        <img 
          src={imgSrc} 
          alt={card.name} 
          onError={handleImgError}
          className={`w-full h-full object-cover transition-transform duration-[3000ms] ${!isLocked && 'group-hover:scale-110'}`} 
        />
        
        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent opacity-90 pointer-events-none"></div>
        
        {hasError && !isLocked && (
          <div className="absolute top-2 left-2 px-1.5 py-0.5 bg-black/40 backdrop-blur-md rounded text-[6px] text-white/60 font-black uppercase tracking-widest z-40">
            DEFAULT ASSET
          </div>
        )}

        <div className="absolute bottom-0 left-0 right-0 p-3 md:p-4 text-white z-30">
          <div className="flex items-center gap-2 mb-1">
            <span className="px-1.5 py-0.5 bg-[#e88c5d] text-black text-[7px] md:text-[8px] font-black uppercase rounded-sm">
              {card.rarity.replace('_PLUS', '+')}
            </span>
          </div>
          <h3 className="text-[10px] md:text-sm font-black truncate uppercase italic tracking-tight drop-shadow-md">
            {card.name}
          </h3>
        </div>

        {count !== undefined && count > 0 && (
          <div className="absolute top-2 right-2 bg-white text-black px-1.5 py-0.5 rounded-sm text-[9px] font-black shadow-lg z-30">
            ×{count}
          </div>
        )}

        {isLocked && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/20 z-10">
            <svg className="w-8 h-8 text-white/20" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
            </svg>
          </div>
        )}
      </div>
    </div>
  );
};

export default CharacterCard;
