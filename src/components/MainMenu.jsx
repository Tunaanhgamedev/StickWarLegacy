import React, { useState, useEffect } from 'react';
import { Play, Settings2, ShieldQuestion, RotateCcw, Volume2, ShieldAlert } from 'lucide-react';
import ControlsModal from './ControlsModal';

export default function MainMenu({ onPlay, initialDifficulty, initialVolume, onResetSettings }) {
  const [difficulty, setDifficulty] = useState(initialDifficulty || 'easy');
  const [volume, setVolume] = useState(initialVolume !== undefined ? initialVolume : 80);
  const [isControlsOpen, setIsControlsOpen] = useState(false);

  useEffect(() => {
    // Sync initial state if they change from parent
    if (initialDifficulty) setDifficulty(initialDifficulty);
    if (initialVolume !== undefined) setVolume(initialVolume);
  }, [initialDifficulty, initialVolume]);

  const handleDifficultyChange = (diff) => {
    setDifficulty(diff);
    localStorage.setItem("stick_commander_difficulty", diff);
  };

  const handleVolumeChange = (e) => {
    const val = parseInt(e.target.value);
    setVolume(val);
    localStorage.setItem("stick_commander_volume", (val / 100).toString());
    // Also dispatch event or update directly if needed
    const event = new CustomEvent('volume-changed', { detail: val / 100 });
    window.dispatchEvent(event);
  };

  const handleReset = () => {
    localStorage.removeItem("stick_commander_difficulty");
    localStorage.removeItem("stick_commander_volume");
    localStorage.removeItem("stick_commander_tutorial");
    setDifficulty('easy');
    setVolume(80);
    if (onResetSettings) onResetSettings();
  };

  return (
    <div className="absolute inset-0 z-10 flex flex-col justify-center items-center bg-gradient-to-br from-[#0a0815] via-[#05050a] to-[#12081e] select-none">
      {/* Title */}
      <h1 className="text-5xl md:text-7xl font-extrabold tracking-widest text-center uppercase mb-1 drop-shadow-[0_0_20px_rgba(0,240,255,0.3)] bg-gradient-to-r from-cyan-400 via-purple-500 to-rose-500 bg-clip-text text-transparent animate-title-glow">
        Stick Commander
      </h1>
      <p className="text-sm md:text-lg text-gray-500 font-semibold tracking-[0.4em] uppercase mb-12">
        Legions of Shadow
      </p>

      {/* Main card */}
      <div className="w-[90%] max-w-[480px] p-8 rounded-2xl glass-panel border border-white/5 shadow-2xl flex flex-col gap-6">
        <button
          onClick={() => onPlay(difficulty, volume / 100)}
          className="group w-full py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-extrabold uppercase tracking-widest text-lg transition-all duration-300 transform hover:-translate-y-0.5 hover:shadow-[0_0_25px_rgba(6,182,212,0.4)] active:translate-y-0 flex items-center justify-center gap-2"
        >
          <Play className="w-5 h-5 fill-white group-hover:scale-110 transition-transform duration-200" /> Bắt Đầu Chơi
        </button>

        <button
          onClick={() => setIsControlsOpen(true)}
          className="w-full py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white border border-white/10 font-bold uppercase tracking-wider text-sm transition-all duration-200 flex items-center justify-center gap-2"
        >
          <ShieldQuestion className="w-4 h-4 text-cyan-400" /> Hướng Dẫn Điều Khiển
        </button>

        {/* Difficulty */}
        <div className="flex flex-col gap-2 mt-2">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
            <Settings2 className="w-4 h-4 text-gray-400" /> Độ Khó Trận Đấu
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { key: 'easy', name: 'Dễ' },
              { key: 'normal', name: 'Thường' },
              { key: 'hard', name: 'Khó' }
            ].map(diff => (
              <button
                key={diff.key}
                onClick={() => handleDifficultyChange(diff.key)}
                className={`py-2 px-3 rounded-lg text-xs font-bold uppercase tracking-wider border transition-all duration-200 ${
                  difficulty === diff.key
                    ? 'border-cyan-500 bg-cyan-500/10 text-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.15)]'
                    : 'border-white/5 bg-neutral-900/50 text-gray-400 hover:border-white/10'
                }`}
              >
                {diff.name}
              </button>
            ))}
          </div>
        </div>

        {/* Volume */}
        <div className="flex flex-col gap-2">
          <div className="flex justify-between items-center text-xs font-bold text-gray-400 uppercase tracking-widest">
            <span className="flex items-center gap-1.5"><Volume2 className="w-4 h-4 text-gray-400" /> Âm Lượng SFX</span>
            <span className="text-cyan-400 font-mono">{volume}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={volume}
            onChange={handleVolumeChange}
            className="w-full h-1.5 bg-neutral-850 rounded-lg appearance-none cursor-pointer accent-cyan-400 focus:outline-none"
          />
        </div>

        <button
          onClick={handleReset}
          className="mt-4 text-[10px] py-1.5 px-3 self-center rounded bg-white/2 hover:bg-white/5 text-gray-500 hover:text-gray-400 font-semibold tracking-wider uppercase transition-colors duration-200 flex items-center gap-1 border border-white/5"
        >
          <RotateCcw className="w-3 h-3" /> Reset Cài Đặt
        </button>
      </div>

      <ControlsModal isOpen={isControlsOpen} onClose={() => setIsControlsOpen(false)} />
    </div>
  );
}
