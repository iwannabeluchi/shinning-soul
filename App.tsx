
import React, { useState, useEffect, useMemo } from 'react';
import { UserState, Card, Rarity } from './types.ts';
import { 
  PRICE_PER_PACK,
  CARD_POOL
} from './constants.tsx';
import { performPackPull, performMultiPackPull } from './services/gachaLogic.ts';
import SummonModal from './components/SummonModal.tsx';
import CharacterCard from './components/CharacterCard.tsx';

const STORAGE_KEY = 'shining_soul_v2_data';

const App: React.FC = () => {
  const [userState, setUserState] = useState<UserState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : {
        totalSpent: 0,
        inventory: [],
        pullHistory: []
      };
    } catch (e) {
      return { totalSpent: 0, inventory: [], pullHistory: [] };
    }
  });

  const [summonResults, setSummonResults] = useState<Card[][] | null>(null);
  const [activeTab, setActiveTab] = useState<'summon' | 'archive'>('summon');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userState));
  }, [userState]);

  const handleSummon = (packCount: number) => {
    const results = packCount === 1 ? [performPackPull()] : performMultiPackPull(packCount);
    const cost = packCount * PRICE_PER_PACK;
    
    setUserState(prev => {
      const newState = { ...prev };
      newState.totalSpent = Number((newState.totalSpent + cost).toFixed(2));
      
      const newInventory = [...newState.inventory];
      results.forEach(pack => {
        pack.forEach(card => {
          newInventory.push(card);
        });
      });
      newState.inventory = newInventory.slice(-10000); 
      return newState;
    });
    
    setSummonResults(results);
  };

  const handleResetData = () => {
    if (window.confirm("确定要清空所有抽卡记录和图鉴吗？此操作不可撤销。")) {
      const emptyState = { totalSpent: 0, inventory: [], pullHistory: [] };
      setUserState(emptyState);
      localStorage.removeItem(STORAGE_KEY);
      setActiveTab('summon');
    }
  };

  const inventoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    userState.inventory.forEach(card => {
      counts[card.id] = (counts[card.id] || 0) + 1;
    });
    return counts;
  }, [userState.inventory]);

  const allCards = useMemo(() => {
    const cards: Card[] = [];
    const rarityOrder = [
      Rarity.SP, Rarity.SE, Rarity.CE, Rarity.XR, Rarity.VR, Rarity.MR,
      Rarity.LSR_PLUS, Rarity.LSR, Rarity.LR_PLUS, Rarity.LR,
      Rarity.SSR_PLUS, Rarity.SSR, Rarity.SR_PLUS, Rarity.SR,
      Rarity.R, Rarity.N, Rarity.MEMORY, Rarity.AVATAR, Rarity.AR_GUIDE
    ];
    rarityOrder.forEach(rarity => {
      if (CARD_POOL[rarity]) cards.push(...CARD_POOL[rarity]);
    });
    return cards;
  }, []);

  const unlockedCount = Object.keys(inventoryCounts).length;
  const totalPossible = allCards.length;
  const syncRate = totalPossible > 0 ? ((unlockedCount / totalPossible) * 100).toFixed(1) : "0.0";

  return (
    <div className="relative min-h-screen lg:h-screen w-full flex flex-col select-none bg-[#ebe4d5] paper-texture overflow-hidden">
      <div className={`flex flex-col flex-1 transition-all duration-500 ${activeTab === 'archive' ? 'blur-xl scale-95 opacity-0 pointer-events-none' : 'opacity-100 scale-100'}`}>
        <header className="pt-8 md:pt-12 px-6 md:px-12 flex flex-col items-center z-10 shrink-0">
          <h1 className="text-2xl md:text-4xl font-black tracking-widest text-[#3e3a36] italic uppercase text-center">重返未来 | 闪魂</h1>
          <p className="text-[8px] md:text-[10px] tracking-[0.4em] md:tracking-[0.5em] opacity-40 uppercase mt-2">REVERSE: 1999 x SHINING SOUL</p>
          
          <div className="mt-6 md:mt-8 px-4 md:px-6 py-2 border-b-2 border-t-2 border-[#3e3a36]/10 flex flex-col items-center">
            <p className="text-[8px] md:text-[10px] uppercase opacity-40 font-black tracking-widest">累计消费 Cost</p>
            <p className="text-lg md:text-xl font-black italic text-[#3e3a36]">¥ {userState.totalSpent.toFixed(2)}</p>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-4 relative overflow-hidden">
          <div className="w-1 h-24 md:h-32 bg-[#3e3a36]/5 rounded-full animate-pulse"></div>
        </main>

        <footer className="h-40 md:h-64 flex flex-col items-center justify-center gap-4 md:gap-8 z-30 pb-6 md:pb-12 shrink-0">
          <div className="flex gap-4 md:gap-10">
            <button onClick={() => handleSummon(1)} className="group px-4 md:px-8 py-3 md:py-4 bg-transparent border-2 border-[#3e3a36] hover:bg-[#3e3a36] hover:text-white transition-all cutout-border flex flex-col items-center min-w-[110px] md:min-w-[140px]">
              <span className="font-black text-sm md:text-xl uppercase italic">订阅1本</span>
              <span className="text-[8px] md:text-[10px] font-bold opacity-60">9.9 CNY</span>
            </button>
            <button onClick={() => handleSummon(5)} className="group px-6 md:px-12 py-4 md:py-6 bg-[#3e3a36] text-white hover:bg-black transition-all cutout-border flex flex-col items-center min-w-[140px] md:min-w-[180px] scale-105 md:scale-110 shadow-xl md:shadow-2xl">
              <span className="font-black text-lg md:text-2xl uppercase italic">订阅5本</span>
              <span className="text-[8px] md:text-[10px] font-bold opacity-40 mt-1">49.5 CNY</span>
            </button>
          </div>
        </footer>
      </div>

      {activeTab === 'archive' && (
        <div className="fixed inset-0 z-[150] bg-[#ebe4d5] paper-texture flex flex-col animate-in slide-in-from-bottom duration-500 overflow-hidden">
          <header className="px-6 md:px-8 py-6 md:py-10 bg-[#ebe4d5]/90 backdrop-blur-lg border-b-4 border-[#3e3a36]/5 z-20 shrink-0 shadow-lg">
            <div className="max-w-7xl mx-auto flex flex-col lg:flex-row justify-between items-center gap-6 md:gap-8">
              <div className="text-center lg:text-left">
                <h2 className="text-2xl md:text-5xl font-black italic uppercase tracking-tighter text-[#3e3a36]">Illustrated Guide</h2>
                <div className="flex flex-wrap justify-center lg:justify-start gap-4 mt-2">
                   <p className="text-[10px] md:text-sm text-black/40 uppercase tracking-[0.2em] md:tracking-[0.4em] font-medium">
                    {unlockedCount} / {totalPossible} Synchronized
                  </p>
                  <button 
                    onClick={handleResetData}
                    className="text-[8px] font-black text-red-500/50 hover:text-red-600 transition-colors uppercase tracking-widest border border-red-500/20 px-2 py-0.5 rounded"
                  >
                    Reset
                  </button>
                </div>
              </div>
              
              <div className="flex flex-col items-center lg:items-end w-full lg:w-80">
                <div className="flex justify-between w-full mb-1">
                  <span className="text-[8px] md:text-[10px] font-black uppercase text-[#e88c5d]">Sync Status</span>
                  <span className="text-[8px] md:text-[10px] font-black uppercase text-[#e88c5d]">{syncRate}%</span>
                </div>
                <div className="w-full h-2 md:h-3 bg-black/5 rounded-full overflow-hidden shadow-inner p-[1px] md:p-[2px]">
                  <div className="h-full bg-[#e88c5d] transition-all duration-1000 ease-out shadow-[0_0_15px_rgba(232,140,93,0.5)] rounded-full" style={{ width: `${syncRate}%` }}></div>
                </div>
              </div>

              <button 
                onClick={() => setActiveTab('summon')}
                className="group px-6 py-3 md:px-8 md:py-4 bg-[#3e3a36] text-white font-black uppercase italic tracking-widest cutout-border hover:bg-black transition-all active:scale-95 flex items-center gap-2 md:gap-3 shadow-xl text-sm md:text-base"
              >
                <span className="group-hover:-translate-x-1 transition-transform">←</span>
                <span>BACK</span>
              </button>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto px-4 md:px-8 pb-32">
            <div className="max-w-7xl mx-auto py-8 md:py-12 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-x-4 md:gap-x-6 gap-y-8 md:gap-y-12">
              {allCards.map((card) => {
                const count = inventoryCounts[card.id] || 0;
                return (
                  <div key={card.id} className="relative group flex flex-col items-center">
                    <CharacterCard 
                      card={card}
                      isRevealed={true}
                      isLocked={count === 0}
                      count={count}
                    />
                    <div className="mt-3 text-center w-full">
                      <p className={`text-[8px] md:text-[10px] font-black uppercase tracking-wider transition-all truncate px-1 ${count > 0 ? 'text-[#3e3a36]' : 'text-black/30'}`}>
                        {card.name}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <button 
        onClick={() => setActiveTab(activeTab === 'summon' ? 'archive' : 'summon')}
        className={`fixed bottom-6 left-6 md:bottom-10 md:left-10 w-16 h-16 md:w-24 md:h-24 bg-white/70 backdrop-blur-xl rounded-full border-2 md:border-4 border-black/5 flex flex-col items-center justify-center hover:bg-[#e88c5d] hover:border-[#e88c5d] hover:scale-110 transition-all z-[200] shadow-2xl group active:scale-95 ${activeTab === 'archive' ? 'opacity-0 scale-50 pointer-events-none' : 'opacity-100 scale-100'}`}
      >
        <div className="w-5 h-5 md:w-8 md:h-8 mb-0.5 md:mb-1 flex items-center justify-center">
          <svg className="w-4 h-4 md:w-6 md:h-6 text-[#3e3a36] group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 6h16M4 12h16m-7 6h7" />
          </svg>
        </div>
        <span className="text-[10px] md:text-[12px] font-black uppercase tracking-widest text-[#3e3a36] group-hover:text-white transition-colors">图鉴</span>
      </button>

      {summonResults && (
        <SummonModal 
          packs={summonResults} 
          onClose={() => setSummonResults(null)} 
        />
      )}
    </div>
  );
};

export default App;
