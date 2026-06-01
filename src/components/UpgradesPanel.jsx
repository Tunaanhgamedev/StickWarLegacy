import React from 'react';
import { X, TrendingUp, Shield, Coins, Users, Zap, Swords } from 'lucide-react';
import { UPGRADE_CONFIGS } from '../game/Config';

export default function UpgradesPanel({ isOpen, onClose, upgrades, gold, onBuyUpgrade }) {
  // Mapping icons to keys
  const getIcon = (key) => {
    switch (key) {
      case 'fasterMining': return <Zap className="w-5 h-5 text-amber-400" />;
      case 'betterYield': return <Coins className="w-5 h-5 text-amber-500" />;
      case 'popCap': return <Users className="w-5 h-5 text-emerald-400" />;
      case 'armorTraining': return <Shield className="w-5 h-5 text-blue-400" />;
      case 'weaponTraining': return <Swords className="w-5 h-5 text-rose-400" />;
      case 'discipline': return <TrendingUp className="w-5 h-5 text-purple-400" />;
      default: return null;
    }
  };

  return (
    <div
      className={`absolute top-[80px] bottom-[120px] w-[340px] max-w-[90vw] glass-panel z-30 p-6 rounded-2xl border border-white/5 flex flex-col transition-all duration-300 ease-in-out ${
        isOpen ? 'right-5 opacity-100' : '-right-[400px] opacity-0 pointer-events-none'
      }`}
    >
      <div className="flex justify-between items-center border-b border-white/10 pb-3 mb-4">
        <h3 className="text-lg font-black text-cyan-400 uppercase tracking-widest flex items-center gap-2">
          Cửa Hàng Nâng Cấp
        </h3>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-white transition-colors duration-150"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 pr-1 scrollbar-thin">
        {Object.entries(UPGRADE_CONFIGS).map(([key, cfg]) => {
          const currentLvl = upgrades[key] || 0;
          const isMaxed = currentLvl >= 3;
          const cost = cfg.baseCost + currentLvl * cfg.costStep;
          const canAfford = gold >= cost && !isMaxed;

          return (
            <div
              key={key}
              className="bg-black/40 hover:bg-black/60 border border-white/5 hover:border-cyan-500/20 rounded-xl p-4 transition-all duration-200 flex flex-col gap-2"
            >
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-2">
                  {getIcon(key)}
                  <span className="font-bold text-sm text-white tracking-wide">{cfg.name}</span>
                </div>
                <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded ${
                  isMaxed ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                }`}>
                  Cấp {currentLvl}/3
                </span>
              </div>

              <p className="text-xs text-gray-400 leading-relaxed font-medium">
                {cfg.desc}
              </p>

              <div className="flex justify-between items-center mt-1 pt-2 border-t border-white/5">
                <div className="flex items-center gap-1 text-xs font-black text-amber-400">
                  <Coins className="w-4 h-4 text-amber-400" />
                  {isMaxed ? 'MAX' : `${cost}g`}
                </div>
                {isMaxed ? (
                  <span className="text-[10px] font-black uppercase text-emerald-400 px-3 py-1.5 rounded-lg border border-emerald-500/20 bg-emerald-500/5">
                    Đã Tối Đa
                  </span>
                ) : (
                  <button
                    disabled={!canAfford}
                    onClick={() => onBuyUpgrade(key)}
                    className={`text-[10px] font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-lg transition-all duration-150 ${
                      canAfford
                        ? 'bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white shadow shadow-indigo-500/10 hover:shadow-cyan-500/20 active:translate-y-0.5'
                        : 'bg-neutral-800 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    Nâng Cấp
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
