import React from 'react';
import { Play, RotateCcw, Home } from 'lucide-react';

export default function PauseScreen({ isOpen, onResume, onRestart, onQuit }) {
  if (!isOpen) return null;

  return (
    <div className="absolute inset-0 bg-black/75 backdrop-blur-md z-40 flex items-center justify-center p-4">
      <div className="w-full max-w-sm glass-panel p-8 rounded-2xl border border-cyan-500/20 shadow-2xl text-center flex flex-col gap-5 animate-in fade-in zoom-in-95 duration-200">
        <h2 className="text-3xl font-black text-cyan-400 tracking-wider uppercase mb-2">
          Đã Tạm Dừng
        </h2>

        <button
          onClick={onResume}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-extrabold uppercase tracking-wider text-sm transition-all duration-200 shadow-lg shadow-indigo-500/20 hover:shadow-cyan-500/30 flex items-center justify-center gap-2"
        >
          <Play className="w-4 h-4 fill-white" /> Tiếp Tục Chơi
        </button>

        <button
          onClick={onRestart}
          className="w-full py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white border border-white/10 font-bold uppercase tracking-wider text-sm transition-all duration-200 flex items-center justify-center gap-2"
        >
          <RotateCcw className="w-4 h-4 text-cyan-400" /> Chơi Lại Từ Đầu
        </button>

        <button
          onClick={onQuit}
          className="w-full py-3 rounded-xl bg-white/5 hover:bg-rose-950/20 text-rose-300 hover:text-rose-200 border border-white/5 hover:border-rose-500/20 font-bold uppercase tracking-wider text-sm transition-all duration-200 flex items-center justify-center gap-2"
        >
          <Home className="w-4 h-4 text-rose-400" /> Thoát Ra Menu
        </button>
      </div>
    </div>
  );
}
