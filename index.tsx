
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createRoot } from 'react-dom/client';

// --- 类型定义 (Types) ---
enum Rarity {
  N = 'N', R = 'R', SR = 'SR', SR_PLUS = 'SR+', SSR = 'SSR', SSR_PLUS = 'SSR+',
  LR = 'LR', LR_PLUS = 'LR+', LSR = 'LSR', LSR_PLUS = 'LSR+', MR = 'MR',
  VR = 'VR', XR = 'XR', CE = 'CE', SE = 'SE', SP = 'SP',
  MEMORY = 'Memory Exchange', AVATAR = 'Avatar Exchange', AR_GUIDE = 'AR Guide'
}

interface Card {
  id: string;
  name: string;
  rarity: Rarity;
  imageUrl: string;
  description?: string;
}

interface UserState {
  totalSpent: number;
  inventory: Card[];
}

// --- 常量与概率配置 (Constants) ---
const PRICE_PER_PACK = 9.9;
const WEIGHTS_SLOT_3 = { [Rarity.LR]: 50.00, [Rarity.LR_PLUS]: 31.25, [Rarity.LSR_PLUS]: 12.50, [Rarity.MR]: 6.25 };
const WEIGHTS_SLOT_4_5 = {
  [Rarity.SR]: 75.00, [Rarity.SR_PLUS]: 37.50, [Rarity.SSR]: 31.25, [Rarity.SSR_PLUS]: 18.75,
  [Rarity.LSR]: 25.00, [Rarity.VR]: 6.25, [Rarity.XR]: 3.13, [Rarity.CE]: 3.13, [Rarity.SE]: 0.78, [Rarity.SP]: 0.05,
};

const createPool = (rarity: Rarity, count: number): Card[] => {
  return Array.from({ length: count }, (_, i) => {
    const paddedId = (i + 1).toString().padStart(3, '0');
    const fileNameRarity = rarity.replace(/\s+/g, '_').trim();
    return {
      id: `${rarity}-${paddedId}`,
      name: `${rarity}-${paddedId}`,
      rarity,
      imageUrl: `assets/cards/${fileNameRarity}-${paddedId}.png`,
      description: `https://images.unsplash.com/photo-1614850523296-d8c1af93d400?auto=format&fit=crop&w=400&q=80&sig=${rarity}-${paddedId}`
    };
  });
};

const CARD_POOL: Record<string, Card[]> = {
  [Rarity.SP]: createPool(Rarity.SP, 1), [Rarity.SE]: createPool(Rarity.SE, 6), [Rarity.CE]: createPool(Rarity.CE, 6),
  [Rarity.XR]: createPool(Rarity.XR, 6), [Rarity.VR]: createPool(Rarity.VR, 6), [Rarity.MR]: createPool(Rarity.MR, 6),
  [Rarity.LSR_PLUS]: createPool(Rarity.LSR_PLUS, 10), [Rarity.LSR]: createPool(Rarity.LSR, 10),
  [Rarity.LR_PLUS]: createPool(Rarity.LR_PLUS, 14), [Rarity.LR]: createPool(Rarity.LR, 14),
  [Rarity.SSR_PLUS]: createPool(Rarity.SSR_PLUS, 12), [Rarity.SSR]: createPool(Rarity.SSR, 12),
  [Rarity.SR_PLUS]: createPool(Rarity.SR_PLUS, 15), [Rarity.SR]: createPool(Rarity.SR, 15),
  [Rarity.R]: createPool(Rarity.R, 20), [Rarity.N]: createPool(Rarity.N, 20),
  [Rarity.MEMORY]: createPool(Rarity.MEMORY, 1), [Rarity.AVATAR]: createPool(Rarity.AVATAR, 1), [Rarity.AR_GUIDE]: createPool(Rarity.AR_GUIDE, 1),
};

// --- 抽卡逻辑 ---
const rollRarity = (weights: Record<string, number>): Rarity => {
  const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0);
  let random = Math.random() * totalWeight;
  for (const [rarity, weight] of Object.entries(weights)) {
    if (random <= weight) return rarity as Rarity;
    random -= weight;
  }
  return Object.keys(weights)[0] as Rarity;
};

const getRandomFromPool = (rarity: Rarity): Card => {
  const pool = CARD_POOL[rarity];
  return pool[Math.floor(Math.random() * pool.length)];
};

const performPackPull = (): Card[] => {
  const s4R = rollRarity(WEIGHTS_SLOT_4_5);
  const s5R = rollRarity(WEIGHTS_SLOT_4_5);
  const s3R = rollRarity(WEIGHTS_SLOT_3);
  let s1R = Rarity.N;
  if ([s4R, s5R].some(r => r === Rarity.SE || r === Rarity.SP)) s1R = Rarity.AR_GUIDE;
  else if (s3R === Rarity.MR) s1R = Rarity.MEMORY;
  let s2R = Rarity.R;
  if ([s4R, s5R].some(r => r === Rarity.VR)) s2R = Rarity.AVATAR;
  return [getRandomFromPool(s1R), getRandomFromPool(s2R), getRandomFromPool(s3R), getRandomFromPool(s4R), getRandomFromPool(s5R)];
};

// --- 子组件 (Components) ---

const CharacterCard: React.FC<{ card: Card; isRevealed: boolean; isLarge?: boolean; count?: number; isLocked?: boolean }> = ({ card, isRevealed, isLarge, count, isLocked }) => {
  const [imgSrc, setImgSrc] = useState(card.imageUrl);
  const [hasError, setHasError] = useState(false);

  useEffect(() => { setImgSrc(card.imageUrl); setHasError(false); }, [card.id]);

  const bloomColor = useMemo(() => {
    if (isLocked || !isRevealed) return 'transparent';
    switch (card.rarity) {
      case Rarity.SP: return 'rgba(255, 235, 50, 0.9)';
      case Rarity.SE: case Rarity.CE: return 'rgba(255, 30, 30, 0.7)';
      case Rarity.XR: return 'rgba(255, 140, 0, 0.6)';
      case Rarity.VR: case Rarity.MR: return 'rgba(255, 200, 0, 0.6)';
      default: return 'rgba(255, 255, 255, 0.3)';
    }
  }, [card.rarity, isLocked, isRevealed]);

  const handleImgError = () => {
    if (!hasError) { setImgSrc('assets/cards/default.png'); setHasError(true); }
    else if (imgSrc !== card.description) { setImgSrc(card.description || ''); }
  };

  if (!isRevealed) {
    return (
      <div className={`${isLarge ? 'w-[200px]' : 'w-full'} aspect-[2/3] magazine-page-shape bg-[#2a2723] flex items-center justify-center border border-white/5 shadow-2xl overflow-hidden relative group`}>
        <div className="absolute inset-0 bg-gradient-to-br from-[#3e3a36] to-[#1a1816] opacity-100"></div>
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/leather.png')] opacity-30"></div>
        <div className="relative z-10 flex flex-col items-center">
            <span className="text-white/5 text-4xl font-black italic -rotate-12 select-none tracking-tighter">REVERSE</span>
            <div className="w-12 h-0.5 bg-white/10 mt-4"></div>
        </div>
        <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-black/40 shadow-[inset_-2px_0_5px_rgba(0,0,0,0.5)]"></div>
      </div>
    );
  }

  return (
    <div className="relative group transition-transform duration-500">
      <div className={`atmosphere-glow ${card.rarity === Rarity.SP ? 'bloom-sp' : ''}`} style={{ backgroundColor: bloomColor }}></div>
      <div className={`${isLarge ? 'w-[200px]' : 'w-full'} aspect-[2/3] magazine-page-shape bg-[#2a2723] overflow-hidden ${isLocked ? 'grayscale opacity-30 blur-[0.5px]' : 'shadow-2xl'} border border-white/10 relative`}>
        <img src={imgSrc} alt={card.name} onError={handleImgError} className="w-full h-full object-cover transition-transform duration-[4000ms] group-hover:scale-110" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/10 to-transparent"></div>
        <div className="absolute bottom-3 left-3 right-3 text-white pointer-events-none">
          <span className="px-1.5 py-0.5 bg-[#e88c5d] text-black text-[7px] font-black rounded-sm uppercase tracking-widest">{card.rarity}</span>
          <h3 className="text-[11px] font-bold truncate uppercase mt-1 italic leading-tight tracking-tight">{card.name}</h3>
        </div>
        {count && count > 1 && <div className="absolute top-2 right-2 bg-white text-black px-1.5 text-[9px] font-black shadow-lg">×{count}</div>}
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-black/20"></div>
      </div>
    </div>
  );
};

const SummonModal: React.FC<{ packs: Card[][]; onClose: () => void }> = ({ packs, onClose }) => {
  const [currentPackIdx, setCurrentPackIdx] = useState(0);
  const [revealedInPack, setRevealedInPack] = useState(0);
  const [isRevealAll, setIsRevealAll] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const dragStartX = useRef<number | null>(null);

  const currentPack = packs[currentPackIdx];

  const handleNext = () => {
    if (isAnimating) return;
    if (!isRevealAll && revealedInPack < 5) {
      setIsAnimating(true);
      setRevealedInPack(prev => prev + 1);
      setTimeout(() => setIsAnimating(false), 900);
    } else if (currentPackIdx < packs.length - 1) { 
        setCurrentPackIdx(prev => prev + 1); 
        setRevealedInPack(0); 
        setIsRevealAll(false);
    } else {
        onClose();
    }
  };

  const handleRevealAll = () => {
    setIsRevealAll(true);
    setRevealedInPack(5);
  };

  const onPointerDown = (e: React.PointerEvent) => { dragStartX.current = e.clientX; };
  const onPointerUp = (e: React.PointerEvent) => {
    if (dragStartX.current === null || isRevealAll || isAnimating) return;
    if (e.clientX - dragStartX.current < -50) handleNext();
    dragStartX.current = null;
  };

  return (
    <div className="fixed inset-0 z-[300] bg-[#ebe4d5] paper-texture flex flex-col items-center p-6 select-none overflow-hidden" 
         onPointerDown={onPointerDown} onPointerUp={onPointerUp}>
      
      {/* 模拟书本中缝阴影 */}
      <div className="absolute left-1/2 top-0 bottom-0 w-32 -translate-x-1/2 bg-gradient-to-r from-transparent via-black/5 to-transparent pointer-events-none z-10"></div>

      <header className="pt-8 text-center animate-in fade-in slide-in-from-top duration-1000">
        <p className="text-[9px] tracking-[0.4em] font-black text-[#e88c5d] mb-1">Dossier Entry {currentPackIdx + 1} / {packs.length}</p>
        <h2 className="text-2xl font-black italic uppercase tracking-tighter text-[#3e3a36]">Archive Review</h2>
      </header>

      <div className="flex-1 w-full flex items-center justify-center perspective-2000 relative">
        {isRevealAll ? (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6 animate-in fade-in zoom-in duration-700 max-w-5xl px-4">
            {currentPack.map((card, i) => (
              <div key={i} className="w-32 md:w-44 transition-all duration-500 hover:scale-105">
                <CharacterCard card={card} isRevealed={true} />
              </div>
            ))}
          </div>
        ) : (
          <div className="relative w-[210px] aspect-[2/3] preserve-3d">
            {/* 翻页提示 */}
            {revealedInPack === 0 && (
                <div className="absolute -top-16 left-0 right-0 text-center animate-bounce z-[100] pointer-events-none">
                    <span className="bg-[#3e3a36] text-white text-[8px] px-3 py-1.5 rounded-sm font-black uppercase tracking-[0.2em] shadow-xl">Slide to flip page ←</span>
                </div>
            )}
            
            {currentPack.map((card, idx) => {
              const isFlipped = idx < revealedInPack;
              const isCurrent = idx === revealedInPack;
              const zIndex = isFlipped ? 10 : (100 - idx);
              
              // 书页翻转逻辑：以左侧边缘为轴旋转
              return (
                <div key={idx} className="absolute inset-0 transition-all duration-1000 ease-[cubic-bezier(0.645,0.045,0.355,1)] origin-left"
                  style={{
                    zIndex: zIndex,
                    transform: isFlipped 
                      ? 'rotateY(-140deg) skewY(10deg) scale(0.9) translateX(-40px) translateZ(100px)' 
                      : isCurrent ? 'rotateY(0deg) translateZ(0) scale(1)' 
                      : `translateZ(-${(idx - revealedInPack) * 35}px) translateY(${(idx - revealedInPack) * 5}px) scale(${1 - (idx - revealedInPack) * 0.06})`,
                    opacity: isFlipped ? 0 : 1,
                    filter: idx > revealedInPack ? `brightness(${1 - (idx - revealedInPack) * 0.25}) blur(${(idx - revealedInPack) * 1.5}px)` : 'none'
                  }}>
                  {/* 书页翻开时的背面阴影模拟 */}
                  {isFlipped && <div className="absolute inset-0 bg-black/20 z-20 rounded-lg"></div>}
                  <CharacterCard card={card} isRevealed={idx <= revealedInPack} isLarge />
                </div>
              );
            })}
          </div>
        )}
      </div>

      <footer className="pb-16 flex flex-col items-center gap-6 w-full max-w-md z-20">
        {!isRevealAll && revealedInPack < 5 && (
            <button onClick={handleRevealAll} className="text-[10px] font-black text-[#3e3a36]/30 uppercase tracking-[0.3em] hover:text-[#e88c5d] transition-colors border-b-2 border-transparent hover:border-[#e88c5d] pb-1">Reveal Dossier</button>
        )}
        <button onClick={handleNext} disabled={isAnimating} className="px-14 py-4 bg-[#e88c5d] text-white font-black italic cutout-border hover:scale-105 active:scale-95 transition-all shadow-2xl uppercase tracking-[0.2em] text-sm disabled:opacity-50">
            { (isRevealAll || revealedInPack >= 5) ? (currentPackIdx < packs.length - 1 ? "Next Chapter" : "Close Archive") : "Flip Page" }
        </button>
        
        {/* 进度条 */}
        <div className="w-full flex items-center gap-4 opacity-40">
            <div className="flex-1 h-[2px] bg-black/10 rounded-full overflow-hidden">
                <div className="h-full bg-[#3e3a36] transition-all duration-1000" style={{ width: `${(revealedInPack / 5) * 100}%` }}></div>
            </div>
            <span className="text-[9px] font-black italic">{revealedInPack}/5</span>
        </div>
      </footer>
    </div>
  );
};

// --- 主程序 (App) ---
const App = () => {
  const [userState, setUserState] = useState<UserState>(() => {
    const saved = localStorage.getItem('shining_soul_v3');
    return saved ? JSON.parse(saved) : { totalSpent: 0, inventory: [] };
  });
  const [summonResults, setSummonResults] = useState<Card[][] | null>(null);
  const [activeTab, setActiveTab] = useState<'summon' | 'archive'>('summon');

  useEffect(() => { localStorage.setItem('shining_soul_v3', JSON.stringify(userState)); }, [userState]);

  const handleSummon = (count: number) => {
    const results = Array.from({ length: count }, () => performPackPull());
    setUserState(prev => ({
      totalSpent: Number((prev.totalSpent + (count * PRICE_PER_PACK)).toFixed(2)),
      inventory: [...prev.inventory, ...results.flat()]
    }));
    setSummonResults(results);
  };

  const handleReset = () => {
    if (confirm("Reset the archive? All collected data will be lost. (重置图鉴吗？)")) {
      setUserState({ totalSpent: 0, inventory: [] });
      localStorage.removeItem('shining_soul_v3');
    }
  };

  const inventoryMap = useMemo(() => {
    const counts: Record<string, number> = {};
    userState.inventory.forEach(c => counts[c.id] = (counts[c.id] || 0) + 1);
    return counts;
  }, [userState.inventory]);

  const allCards = useMemo(() => {
    const order = [Rarity.SP, Rarity.SE, Rarity.CE, Rarity.XR, Rarity.VR, Rarity.MR, Rarity.LSR_PLUS, Rarity.LSR, Rarity.LR_PLUS, Rarity.LR, Rarity.SSR_PLUS, Rarity.SSR, Rarity.SR_PLUS, Rarity.SR, Rarity.R, Rarity.N, Rarity.MEMORY, Rarity.AVATAR, Rarity.AR_GUIDE];
    return order.flatMap(r => CARD_POOL[r] || []);
  }, []);

  const progress = useMemo(() => {
    const unlocked = Object.keys(inventoryMap).length;
    return { count: unlocked, total: allCards.length, rate: ((unlocked / allCards.length) * 100).toFixed(1) };
  }, [inventoryMap, allCards]);

  return (
    <div className="h-screen flex flex-col bg-[#ebe4d5] paper-texture overflow-hidden">
      {/* 召唤界面 */}
      <div className={`flex flex-col flex-1 transition-all duration-700 ${activeTab === 'archive' ? 'blur-3xl scale-90 opacity-0 pointer-events-none' : ''}`}>
        <header className="pt-20 text-center z-10">
          <h1 className="text-5xl font-black tracking-widest italic uppercase text-[#3e3a36] drop-shadow-sm">重返未来 | 闪魂</h1>
          <p className="text-[10px] tracking-[0.6em] opacity-30 uppercase mt-3 font-bold">1999 • Shining Soul Simulator</p>
          <div className="mt-10 inline-block px-12 py-3 border-y-2 border-black/5">
             <p className="text-[10px] font-black uppercase opacity-20 tracking-widest mb-1">Exchange Funds</p>
             <p className="text-2xl font-black italic text-[#3e3a36]">¥ {userState.totalSpent.toFixed(2)}</p>
          </div>
        </header>
        
        <main className="flex-1 flex flex-col items-center justify-center">
            <div className="w-1 h-40 bg-gradient-to-b from-transparent via-black/10 to-transparent animate-pulse"></div>
        </main>

        <footer className="pb-24 flex justify-center gap-10 z-20">
          <button onClick={() => handleSummon(1)} className="px-12 py-4 border-2 border-[#3e3a36] font-black cutout-border hover:bg-[#3e3a36] hover:text-white transition-all uppercase italic tracking-widest">1卷订阅</button>
          <button onClick={() => handleSummon(5)} className="px-14 py-5 bg-[#3e3a36] text-white font-black italic cutout-border hover:bg-black transition-all shadow-[0_15px_40px_rgba(0,0,0,0.2)] scale-110 uppercase tracking-widest">5卷订阅</button>
        </footer>
      </div>

      {/* 图鉴界面 */}
      {activeTab === 'archive' && (
        <div className="fixed inset-0 z-[150] bg-[#ebe4d5] paper-texture flex flex-col animate-in slide-in-from-bottom duration-700">
          <header className="px-10 py-12 border-b border-black/5 flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex flex-col items-center md:items-start">
              <h2 className="text-5xl font-black italic uppercase text-[#3e3a36] tracking-tighter">Illustrated Guide</h2>
              <div className="flex gap-6 mt-3">
                <p className="text-[11px] font-bold opacity-30 uppercase tracking-[0.3em]">{progress.count} / {progress.total} Synchronized</p>
                <button onClick={handleReset} className="text-[10px] font-black text-red-800/40 uppercase tracking-widest hover:text-red-600 transition-colors">Clear Records</button>
              </div>
            </div>
            <div className="w-full md:w-80">
              <div className="flex justify-between text-[10px] font-black uppercase mb-2 tracking-widest opacity-60">
                <span>Sync Rate</span><span>{progress.rate}%</span>
              </div>
              <div className="w-full h-2.5 bg-black/5 rounded-full overflow-hidden shadow-inner p-[1px]">
                <div className="h-full bg-[#e88c5d] transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(232,140,93,0.5)] rounded-full" style={{ width: `${progress.rate}%` }}></div>
              </div>
            </div>
            <button onClick={() => setActiveTab('summon')} className="px-10 py-4 bg-[#3e3a36] text-white font-black italic cutout-border hover:bg-black transition-all uppercase tracking-widest">Back</button>
          </header>
          
          <div className="flex-1 overflow-y-auto p-10 grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-8">
            {allCards.map((card, i) => (
              <div key={card.id} className="flex flex-col items-center animate-in fade-in slide-in-from-bottom duration-500" style={{ animationDelay: `${i * 20}ms` }}>
                <CharacterCard card={card} isRevealed={true} isLocked={!inventoryMap[card.id]} count={inventoryMap[card.id]} />
                <p className={`mt-3 text-[9px] font-black uppercase tracking-tight truncate w-full text-center transition-opacity duration-500 ${inventoryMap[card.id] ? 'opacity-100' : 'opacity-20'}`}>{card.name}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 底部导航 */}
      <button onClick={() => setActiveTab('archive')} className={`fixed bottom-10 left-10 w-20 h-20 bg-white/60 backdrop-blur-2xl rounded-full border border-black/5 flex flex-col items-center justify-center shadow-2xl hover:scale-110 transition-all z-[200] group ${activeTab === 'archive' ? 'hidden' : ''}`}>
        <span className="text-[11px] font-black uppercase text-[#3e3a36] tracking-widest">Archive</span>
        <div className="w-5 h-1 bg-[#e88c5d] mt-1.5 group-hover:w-10 transition-all"></div>
      </button>

      {/* 召唤模态框 */}
      {summonResults && <SummonModal packs={summonResults} onClose={() => setSummonResults(null)} />}
    </div>
  );
};

const root = createRoot(document.getElementById('root'));
root.render(<App />);
