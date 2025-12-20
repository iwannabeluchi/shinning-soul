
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
  const [usePlaceholder, setUsePlaceholder] = useState(false);

  useEffect(() => {
    setImgSrc(card.imageUrl);
    setUsePlaceholder(false);
  }, [card.id, card.imageUrl]);

  const bloomColor = useMemo(() => {
    if (isLocked || !isRevealed) return 'transparent';
    switch (card.rarity) {
      case Rarity.SP: return 'rgba(255, 215, 0, 0.5)';
      case Rarity.SE: return 'rgba(239, 68, 68, 0.4)';
      case Rarity.CE:
      case Rarity.XR: return 'rgba(249, 115, 22, 0.35)';
      case Rarity.VR:
      case Rarity.MR: return 'rgba(245, 158, 11, 0.3)';
      default: return 'rgba(168, 85, 247, 0.2)';
    }
  }, [card.rarity, isLocked, isRevealed]);

  const handleImgError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    if (usePlaceholder) return;
    
    // 获取当前尝试加载的完整绝对路径
    const fullPath = (e.target as HTMLImageElement).src;
    console.error(`[Gacha Debug] 无法找到图片。
    请求路径: ${card.imageUrl}
    绝对地址: ${fullPath}
    请检查 GitHub 仓库中是否存在该文件，并确认大小写一致。`);
    
    setImgSrc(card.description || '');
    setUsePlaceholder(true);
  };

  const cardBaseClasses = `relative transition-all duration-700 group magazine-page-shape bg-[#2a2723] overflow-hidden`;
  const sizeClasses = isLarge ? 'w-[min(60vw,240px)] aspect-[2/3]' : 'w-full aspect-[2/3]';
  const lockClasses = isLocked ? 'grayscale opacity-40' : '';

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

      <div className={`${cardBaseClasses} ${sizeClasses} ${lockClasses} animate-in fade-in zoom-in duration-700 shadow-2xl border border-white/10`}>
        <img 
          src={imgSrc} 
          alt={card.name} 
          onError={handleImgError}
          className={`w-full h-full object-cover transition-transform duration-[3000ms] ${!isLocked && 'group-hover:scale-110'}`} 
        />
        
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-80 pointer-events-none"></div>
        
        {usePlaceholder && !isLocked && (
          <div className="absolute top-2 left-2 px-1.5 py-0.5 bg-white/10 backdrop-blur-md rounded text-[6px] text-white/40 font-bold uppercase tracking-widest z-40">
            Simulated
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
      </div>
    </div>
  );
};

export default CharacterCard;
