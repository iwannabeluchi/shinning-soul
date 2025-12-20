
import React, { useState, useRef, useEffect } from 'react';
import { Card, Rarity } from '../types.ts';
import CharacterCard from './CharacterCard.tsx';

interface SummonModalProps {
  packs: Card[][];
  onClose: () => void;
}

const SummonModal: React.FC<SummonModalProps> = ({ packs, onClose }) => {
  const [currentPackIdx, setCurrentPackIdx] = useState(0);
  const [revealedInPack, setRevealedInPack] = useState<number>(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isRevealAllMode, setIsRevealAllMode] = useState(false);
  
  const dragStartX = useRef<number | null>(null);
  const currentPack = packs[currentPackIdx];

  const handleNextCard = () => {
    if (isAnimating || revealedInPack >= 5) return;
    
    setIsAnimating(true);
    setRevealedInPack(prev => prev + 1);
    // Animation duration should feel weighty like paper
    setTimeout(() => setIsAnimating(false), 800);
  };

  const handleNextPack = () => {
    if (currentPackIdx < packs.length - 1) {
      setCurrentPackIdx(prev => prev + 1);
      setRevealedInPack(0);
      setIsRevealAllMode(false);
    } else {
      onClose();
    }
  };

  const handleRevealAll = () => {
    setIsRevealAllMode(true);
    setRevealedInPack(5);
  };

  // Swipe logic
  const onPointerDown = (e: React.PointerEvent) => {
    dragStartX.current = e.clientX;
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (dragStartX.current === null || isAnimating || isRevealAllMode) return;
  };

  const onPointerUp = (e: React.PointerEvent) => {
    if (dragStartX.current === null || isAnimating || isRevealAllMode) return;
    const deltaX = e.clientX - dragStartX.current;
    
    // Threshold for left swipe (flipping page left)
    if (deltaX < -40 && revealedInPack < 5) {
      handleNextCard();
    }
    dragStartX.current = null;
  };

  return (
    <div className="fixed inset-0 z-[300] bg-[#ebe4d5] paper-texture flex flex-col items-center p-4 md:p-6 overflow-hidden">
      {/* Header - Fixed */}
      <header className="shrink-0 pt-4 md:pt-6 pb-2 text-center animate-in fade-in slide-in-from-top duration-1000 z-20">
        <p className="text-[9px] md:text-[10px] uppercase tracking-[0.4em] font-black text-[#e88c5d] mb-1">Archive Entry</p>
        <h2 className="text-xl md:text-3xl font-black italic uppercase tracking-tighter text-[#3e3a36]">
          Set {currentPackIdx + 1} <span className="text-[#3e3a36]/10 font-normal">/</span> {packs.length}
        </h2>
      </header>

      {/* Main Display Area - Flex-1 and Overflow Hidden to allow internal scrolling */}
      <div 
        className="flex-1 w-full flex flex-col items-center justify-center perspective-2000 relative overflow-hidden my-2"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        style={{ touchAction: 'none' }}
      >
        {isRevealAllMode ? (
          <div className="w-full h-full overflow-y-auto px-4 py-6 flex flex-wrap justify-center items-center content-center gap-3 md:gap-6 animate-in fade-in zoom-in duration-700">
            {currentPack.map((card, idx) => (
              <div key={`${currentPackIdx}-${idx}`} className="w-[calc(33%-12px)] md:w-36 transform transition-all duration-500 hover:scale-105 z-10">
                <CharacterCard card={card} isRevealed={true} />
              </div>
            ))}
          </div>
        ) : (
          <div className="relative w-[min(55vw,200px)] md:w-[240px] aspect-[2/3] preserve-3d">
             {revealedInPack === 0 && (
               <div className="absolute -top-10 md:-top-14 left-0 right-0 text-center animate-bounce z-[100] pointer-events-none">
                 <p className="text-[7px] md:text-[9px] font-black uppercase text-white tracking-[0.2em] bg-[#3e3a36]/90 px-3 py-1 rounded-sm shadow-xl mx-auto w-fit">
                   Swipe Left ←
                 </p>
               </div>
             )}

             {currentPack.map((card, idx) => {
               const isFlippedAway = idx < revealedInPack;
               const isTopCard = idx === revealedInPack;
               const isBehind = idx > revealedInPack;
               const cardRevealed = isFlippedAway || isTopCard;
               
               return (
                 <div 
                  key={`${currentPackIdx}-${idx}`} 
                  className={`absolute inset-0 transition-all duration-1000 ease-in-out origin-left select-none`}
                  style={{ 
                    zIndex: isFlippedAway ? 10 : (100 - idx),
                    transform: isFlippedAway 
                      ? 'rotateY(-155deg) scale(0.8) translateX(-100px) translateZ(20px)' 
                      : isTopCard 
                        ? 'rotateY(0deg) translateZ(0) scale(1)' 
                        : `translateZ(-${(idx - revealedInPack) * 30}px) translateY(${(idx - revealedInPack) * 4}px) scale(${1 - (idx - revealedInPack) * 0.04})`,
                    opacity: isFlippedAway ? 0 : 1,
                    filter: isBehind ? `brightness(${1 - (idx - revealedInPack) * 0.15}) blur(1.5px)` : 'none',
                    cursor: isTopCard ? 'grab' : 'default'
                  }}
                 >
                   <CharacterCard 
                    card={card} 
                    isRevealed={cardRevealed} 
                    isLarge 
                   />
                 </div>
               );
             })}
          </div>
        )}
      </div>

      {/* Buttons Area - Fixed at Bottom */}
      <div className="shrink-0 flex flex-col items-center gap-4 md:gap-6 py-4 md:py-6 w-full max-w-xl z-20">
        <div className="flex gap-4 md:gap-6 w-full justify-center px-6">
          {(revealedInPack < 5 && !isRevealAllMode) ? (
            <div className="flex flex-col items-center gap-2 w-full">
              <button 
                onClick={handleRevealAll}
                className="w-full md:w-auto px-10 py-3 bg-transparent border-2 border-[#3e3a36]/10 text-[#3e3a36]/50 font-black cutout-border hover:bg-[#3e3a36] hover:text-white transition-all uppercase tracking-[0.2em] text-[10px]"
              >
                Reveal All
              </button>
              <div className="text-[8px] text-[#3e3a36]/30 font-bold uppercase tracking-[0.2em]">
                Swipe left to flip page
              </div>
            </div>
          ) : (
            <button 
              onClick={handleNextPack}
              className="px-10 py-4 md:px-16 md:py-5 bg-[#e88c5d] text-white font-black italic cutout-border hover:bg-[#d47b4a] hover:scale-105 active:scale-95 transition-all uppercase tracking-[0.2em] text-sm md:text-lg shadow-[0_10px_25px_rgba(232,140,93,0.3)] animate-in zoom-in duration-500"
            >
              {currentPackIdx < packs.length - 1 ? "Confirm & Next" : "Complete Review"}
            </button>
          )}
        </div>

        {!isRevealAllMode && (
          <div className="flex items-center gap-3 w-full px-12 opacity-30">
            <div className="flex-1 h-[2px] bg-[#3e3a36]/10 flex rounded-full overflow-hidden">
              {Array.from({ length: 5 }).map((_, i) => (
                <div 
                  key={i} 
                  className={`h-full flex-1 transition-all duration-1000 ease-out ${i < revealedInPack ? 'bg-[#e88c5d]' : 'bg-transparent'}`} 
                />
              ))}
            </div>
            <span className="text-[7px] font-black text-[#3e3a36] uppercase tracking-tighter w-8 text-right">
              {revealedInPack}/5
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default SummonModal;
