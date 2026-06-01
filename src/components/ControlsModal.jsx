import React from 'react';
import { X, Keyboard, Shield, Target, Award, Play } from 'lucide-react';

export default function ControlsModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4 transition-all duration-300">
      <div className="relative w-full max-w-lg glass-panel p-8 rounded-2xl border border-white/10 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        <button 
          onClick={onClose} 
          className="absolute top-5 right-5 text-gray-400 hover:text-white transition-colors duration-200"
        >
          <X className="w-6 h-6" />
        </button>

        <h3 className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-400 mb-6 flex items-center gap-2 uppercase tracking-wide">
          <Keyboard className="w-6 h-6 text-cyan-400" /> Hướng Dẫn Điều Khiển
        </h3>

        <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-2 scrollbar-thin">
          <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2">
            <span className="text-gray-400">Di chuyển Camera</span>
            <div className="flex gap-1.5">
              <span className="px-2 py-1 bg-neutral-900 border border-white/10 rounded text-xs font-mono text-white shadow">A</span>
              <span className="px-2 py-1 bg-neutral-900 border border-white/10 rounded text-xs font-mono text-white shadow">D</span>
              <span className="text-gray-500">/</span>
              <span className="px-2 py-1 bg-neutral-900 border border-white/10 rounded text-xs font-mono text-white shadow">←</span>
              <span className="px-2 py-1 bg-neutral-900 border border-white/10 rounded text-xs font-mono text-white shadow">→</span>
            </div>
          </div>

          <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2">
            <span className="text-gray-400">Xem Căn Cứ Chính</span>
            <span className="px-3 py-1 bg-neutral-900 border border-white/10 rounded text-xs font-mono text-white shadow">Space</span>
          </div>

          <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2">
            <span className="text-gray-400">Đặt Cờ Tập Trận (Rally Point)</span>
            <span className="px-2.5 py-1 bg-neutral-900 border border-cyan-500/30 rounded text-xs font-semibold text-cyan-400 shadow">Left Click trên đất</span>
          </div>

          <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2">
            <span className="text-gray-400 flex items-center gap-1.5"><Shield className="w-4 h-4 text-cyan-400" /> Chế độ Phòng Thủ (Defend)</span>
            <span className="px-2.5 py-1 bg-neutral-900 border border-white/10 rounded text-xs font-mono text-white shadow">Q</span>
          </div>

          <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2">
            <span className="text-gray-400 flex items-center gap-1.5"><Target className="w-4 h-4 text-rose-500" /> Chế độ Tấn Công (Attack)</span>
            <span className="px-2.5 py-1 bg-neutral-900 border border-white/10 rounded text-xs font-mono text-white shadow">E</span>
          </div>

          <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2">
            <span className="text-gray-400">Tạm dừng game</span>
            <span className="px-2.5 py-1 bg-neutral-900 border border-white/10 rounded text-xs font-mono text-white shadow">P</span>
          </div>

          <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2">
            <span className="text-gray-400">Bật thông số Gỡ lỗi (Debug)</span>
            <span className="px-2.5 py-1 bg-neutral-900 border border-white/10 rounded text-xs font-mono text-white shadow">F1</span>
          </div>

          <div className="mt-6 pt-4 border-t border-white/10">
            <h4 className="text-sm font-bold text-cyan-400 mb-3 uppercase tracking-wider flex items-center gap-1.5">
              <Award className="w-4 h-4" /> Phím Spawn Binh Lính Nhanh:
            </h4>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="flex justify-between items-center bg-white/5 p-2 rounded-lg">
                <span className="text-gray-300">1. Thợ Mỏ (Miner)</span>
                <span className="px-2 py-0.5 bg-neutral-950 border border-white/10 rounded text-xs font-mono text-white">1</span>
              </div>
              <div className="flex justify-between items-center bg-white/5 p-2 rounded-lg">
                <span className="text-gray-300">2. Kiếm Sĩ (Sword)</span>
                <span className="px-2 py-0.5 bg-neutral-950 border border-white/10 rounded text-xs font-mono text-white">2</span>
              </div>
              <div className="flex justify-between items-center bg-white/5 p-2 rounded-lg">
                <span className="text-gray-300">3. Thương Thủ (Spear)</span>
                <span className="px-2 py-0.5 bg-neutral-950 border border-white/10 rounded text-xs font-mono text-white">3</span>
              </div>
              <div className="flex justify-between items-center bg-white/5 p-2 rounded-lg">
                <span className="text-gray-300">4. Cung Thủ (Archer)</span>
                <span className="px-2 py-0.5 bg-neutral-950 border border-white/10 rounded text-xs font-mono text-white">4</span>
              </div>
              <div className="flex justify-between items-center bg-white/5 p-2 rounded-lg col-span-2">
                <span className="text-gray-300">5. Người Khổng Lồ (Giant)</span>
                <span className="px-2 py-0.5 bg-neutral-950 border border-white/10 rounded text-xs font-mono text-white">5</span>
              </div>
            </div>
          </div>
        </div>

        <button 
          onClick={onClose} 
          className="mt-6 w-full py-2.5 rounded-lg bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-semibold uppercase tracking-wider text-sm transition-all duration-200 shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-1.5"
        >
          <Play className="w-4 h-4" /> Đã Hiểu
        </button>
      </div>
    </div>
  );
}
