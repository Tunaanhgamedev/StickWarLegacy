import React from 'react';
import { Trophy, Skull, RotateCcw, Home, Clock, Coins, Sparkles, UserX } from 'lucide-react';

export default function GameOverScreen({ isOpen, gameStats, onRestart, onQuit }) {
  if (!isOpen || !gameStats) return null;

  const { won, time, gold, spawned, lost } = gameStats;

  // Format seconds to MM:SS
  const formatTime = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="absolute inset-0 bg-black/85 backdrop-blur-md z-40 flex items-center justify-center p-4">
      <div 
        className={`w-full max-w-md glass-panel p-8 rounded-2xl border shadow-2xl text-center flex flex-col gap-6 animate-in fade-in zoom-in-95 duration-300 ${
          won 
            ? 'border-emerald-500/30 shadow-emerald-500/10' 
            : 'border-rose-500/30 shadow-rose-500/10'
        }`}
      >
        {/* Banner */}
        <div className="flex flex-col items-center gap-2 mb-2">
          {won ? (
            <>
              <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.2)] animate-bounce duration-1000">
                <Trophy className="w-8 h-8 text-emerald-400" />
              </div>
              <h2 className="text-4xl font-black uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-green-500 drop-shadow-[0_0_15px_rgba(16,185,129,0.3)] mt-2">
                Chiến Thắng!
              </h2>
            </>
          ) : (
            <>
              <div className="w-16 h-16 rounded-full bg-rose-500/10 border border-rose-500/30 flex items-center justify-center shadow-[0_0_20px_rgba(239,68,68,0.2)]">
                <Skull className="w-8 h-8 text-rose-400 animate-pulse" />
              </div>
              <h2 className="text-4xl font-black uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-rose-500 via-pink-400 to-red-600 drop-shadow-[0_0_15px_rgba(239,68,68,0.3)] mt-2">
                Thất Bại
              </h2>
            </>
          )}
        </div>

        {/* Stats Table */}
        <div className="bg-black/30 border border-white/5 rounded-xl p-5 flex flex-col gap-3.5">
          <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2">
            <span className="text-gray-400 flex items-center gap-1.5"><Clock className="w-4 h-4 text-cyan-400" /> Thời gian trận đấu</span>
            <span className="text-white font-mono font-bold text-base">{formatTime(time)}</span>
          </div>

          <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2">
            <span className="text-gray-400 flex items-center gap-1.5"><Coins className="w-4 h-4 text-amber-400" /> Vàng đào được</span>
            <span className="text-amber-400 font-mono font-bold text-base">{gold}g</span>
          </div>

          <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2">
            <span className="text-gray-400 flex items-center gap-1.5"><Sparkles className="w-4 h-4 text-emerald-400" /> Triệu hồi binh lính</span>
            <span className="text-white font-mono font-bold text-base">{spawned}</span>
          </div>

          <div className="flex justify-between items-center text-sm pb-1">
            <span className="text-gray-400 flex items-center gap-1.5"><UserX className="w-4 h-4 text-rose-400" /> Binh lính tử trận</span>
            <span className="text-rose-400 font-mono font-bold text-base">{lost}</span>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex flex-col gap-3">
          <button
            onClick={onRestart}
            className={`w-full py-3.5 rounded-xl text-white font-extrabold uppercase tracking-wider text-sm transition-all duration-200 shadow-lg flex items-center justify-center gap-2 transform hover:-translate-y-0.5 active:translate-y-0 ${
              won
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-emerald-500/25 hover:shadow-emerald-500/35'
                : 'bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 shadow-rose-500/25 hover:shadow-rose-500/35'
            }`}
          >
            <RotateCcw className="w-4 h-4" /> Chơi Lại Trận Mới
          </button>

          <button
            onClick={onQuit}
            className="w-full py-3 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border border-white/10 font-bold uppercase tracking-wider text-sm transition-all duration-200 flex items-center justify-center gap-2"
          >
            <Home className="w-4 h-4 text-cyan-400" /> Trở Về Menu
          </button>
        </div>
      </div>
    </div>
  );
}
