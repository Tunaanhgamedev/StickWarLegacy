import React from 'react';
import { Shield, Target, Coins, Users, Zap, Pause } from 'lucide-react';
import { UNIT_STATS, GAME_CONFIG } from '../game/Config';
import Minimap from './Minimap';

export default function HUD({
  gold,
  pop,
  popCap,
  playerStatueHP,
  aiStatueHP,
  stance,
  gameTimer,
  onSpawnUnit,
  onToggleUpgrades,
  onPause
}) {
  const formatTime = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  // SVGs for unit cards
  const getUnitIconSvg = (type) => {
    switch (type) {
      case 'miner':
        return (
          <svg className="w-9 h-9 fill-white" viewBox="0 0 24 24">
            <path d="M14.85 2.15l8.83 8.83-2.12 2.12-2.12-2.12-5.66 5.66-2.12-2.12 5.66-5.66-2.12-2.12-2.12 2.12-2.12-2.12 5.65-5.65M5.66 11.34l3.53 3.54-5.65 5.65H2v-1.54l5.66-5.65M1 23l1.8-1.8m0 0L8 16.4"/>
          </svg>
        );
      case 'swordsman':
        return (
          <svg className="w-9 h-9 fill-white" viewBox="0 0 24 24">
            <path d="M21.92 2.08a1 1 0 00-1.42 0L12 10.58l-1.5-1.5-1.42 1.42 1.5 1.5-4.58 4.58a2 2 0 00-.59 1.42V20h2v-2c0-.27.1-.53.29-.71l4.58-4.58 1.5 1.5 1.42-1.42-1.5-1.5 8.5-8.5a1 1 0 000-1.42M5.66 18.34l-3.54 3.54 1.42 1.42 3.54-3.54-1.42-1.42z"/>
          </svg>
        );
      case 'spearman':
        return (
          <svg className="w-9 h-9 fill-white" viewBox="0 0 24 24">
            <path d="M2 22l15-15-1.5-1.5L19 2l3.5 3.5-3.5 3.5-1.5-1.5-15 15H2v-2.5zm19.8-17l-1.6-1.6 1.1-1.1 1.6 1.6-1.1 1.1z"/>
          </svg>
        );
      case 'archer':
        return (
          <svg className="w-9 h-9 fill-white" viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 14.5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5-.67 1.5-1.5 1.5-1.5-.67-1.5-1.5zm-5-3.5c0-.55.45-1 1-1h6c.55 0 1 .45 1 1s-.45 1-1 1H9c-.55 0-1-.45-1-1zm10-5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5-.67 1.5-1.5 1.5S18 9.33 18 8.5zM6.5 9c-.83 0-1.5-.67-1.5-1.5S5.67 6 6.5 6 8 6.67 8 7.5 7.33 9 6.5 9z"/>
          </svg>
        );
      case 'giant':
        return (
          <svg className="w-9 h-9 fill-white" viewBox="0 0 24 24">
            <path d="M12 2a4 4 0 00-4 4c0 .88.29 1.7.78 2.37l-4.5 4.5A2.99 2.99 0 003 15v4h2v-4c0-.55.45-1 1-1h1.59l4.41 4.41V22h4v-3.59l4.41-4.41H22v-2h-3.59l-4.5-4.5c.49-.67.78-1.49.78-2.37A4 4 0 0012 2zm0 2a2 2 0 110 4 2 2 0 010-4z"/>
          </svg>
        );
      default:
        return null;
    }
  };

  const getUnitVietName = (type) => {
    switch (type) {
      case 'miner': return 'Thợ Mỏ';
      case 'swordsman': return 'Kiếm Sĩ';
      case 'spearman': return 'Thương Thủ';
      case 'archer': return 'Cung Thủ';
      case 'giant': return 'Khổng Lồ';
      default: return type;
    }
  };

  return (
    <div className="absolute inset-0 z-20 pointer-events-none flex flex-col justify-between p-4 select-none">
      {/* TOP ROW: Statue HPs & Timer */}
      <div className="w-full flex justify-between items-center gap-6 pointer-events-auto">
        {/* Player Statue HP */}
        <div className="flex-1 bg-black/60 backdrop-blur border border-white/5 p-3 rounded-xl shadow-lg">
          <div className="flex justify-between items-center text-xs font-black text-cyan-400 uppercase tracking-widest mb-1.5">
            <span>Đế Chế Của Bạn</span>
            <span className="font-mono">{playerStatueHP} / {GAME_CONFIG.BASE_STATUE_HP}</span>
          </div>
          <div className="w-full h-2.5 bg-neutral-900 rounded-full overflow-hidden border border-white/5">
            <div
              className="h-full bg-gradient-to-r from-cyan-600 to-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.4)] transition-all duration-300"
              style={{ width: `${(playerStatueHP / GAME_CONFIG.BASE_STATUE_HP) * 100}%` }}
            />
          </div>
        </div>

        {/* Timer Card */}
        <div className="bg-black/85 backdrop-blur-md border border-white/10 px-6 py-2 rounded-xl text-center shadow-2xl flex flex-col justify-center min-w-[120px]">
          <span className="text-xl font-black font-mono text-white tracking-widest">{formatTime(gameTimer)}</span>
          <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider">Thời Gian</span>
        </div>

        {/* AI Statue HP */}
        <div className="flex-1 bg-black/60 backdrop-blur border border-white/5 p-3 rounded-xl shadow-lg">
          <div className="flex justify-between items-center text-xs font-black text-rose-500 uppercase tracking-widest mb-1.5">
            <span>Thế Lực Hắc Ám</span>
            <span className="font-mono">{aiStatueHP} / {GAME_CONFIG.BASE_STATUE_HP}</span>
          </div>
          <div className="w-full h-2.5 bg-neutral-900 rounded-full overflow-hidden border border-white/5">
            <div
              className="h-full bg-gradient-to-r from-rose-700 to-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.4)] transition-all duration-300"
              style={{ width: `${(aiStatueHP / GAME_CONFIG.BASE_STATUE_HP) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* CENTER ROW: Minimap */}
      <div className="w-full flex justify-center -mt-2.5 pointer-events-none">
        <Minimap />
      </div>

      {/* BOTTOM ROW: Resource Card, Stance, Spawns & Upgrades */}
      <div className="w-full flex justify-between items-end gap-6 pointer-events-auto">
        
        {/* Left: Stances & Resources */}
        <div className="flex flex-col gap-3">
          {/* Resource Card */}
          <div className="bg-black/75 backdrop-blur-md border border-white/5 rounded-xl px-5 py-3 shadow-2xl flex gap-6 items-center">
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 bg-gradient-to-br from-amber-400 to-yellow-500 rounded-full flex items-center justify-center shadow-[0_0_10px_rgba(245,158,11,0.4)]">
                <Coins className="w-3.5 h-3.5 text-black" />
              </div>
              <span className="text-lg font-black font-mono text-amber-400 tracking-wide">{gold}</span>
            </div>

            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-400" />
              <span className="text-lg font-black font-mono text-emerald-400 tracking-wide">
                {pop} <span className="text-gray-600 font-normal">/</span> {popCap}
              </span>
            </div>
          </div>

          {/* Stances Panel */}
          <div className="bg-black/75 backdrop-blur border border-white/5 p-2 rounded-xl flex gap-2 shadow-2xl">
            <button
              onClick={() => onSpawnUnit('stance-defend')} // custom trigger inside App
              className={`relative px-4 py-2.5 rounded-lg border text-xs font-black uppercase tracking-wider transition-all duration-200 flex flex-col items-center justify-center min-w-[90px] ${
                stance === 'defend'
                  ? 'border-cyan-500 bg-cyan-500/10 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.25)]'
                  : 'border-white/5 bg-neutral-900/60 text-gray-400 hover:border-white/10'
              }`}
            >
              <span className="absolute top-1 right-1.5 text-[8px] text-gray-500 font-extrabold">Q</span>
              <Shield className="w-4 h-4 mb-0.5" />
              Phòng Thủ
            </button>
            <button
              onClick={() => onSpawnUnit('stance-attack')} // custom trigger inside App
              className={`relative px-4 py-2.5 rounded-lg border text-xs font-black uppercase tracking-wider transition-all duration-200 flex flex-col items-center justify-center min-w-[90px] ${
                stance === 'attack'
                  ? 'border-rose-500 bg-rose-500/10 text-rose-400 shadow-[0_0_15px_rgba(244,63,94,0.25)]'
                  : 'border-white/5 bg-neutral-900/60 text-gray-400 hover:border-white/10'
              }`}
            >
              <span className="absolute top-1 right-1.5 text-[8px] text-gray-500 font-extrabold">E</span>
              <Target className="w-4 h-4 mb-0.5" />
              Tấn Công
            </button>
          </div>
        </div>

        {/* Center: Spawns Deck */}
        <div className="bg-black/75 backdrop-blur-md border border-white/5 p-2.5 rounded-2xl flex gap-2.5 shadow-2xl items-center">
          {Object.entries(UNIT_STATS).map(([type, stats], idx) => {
            const hasGold = gold >= stats.cost;
            const hasPopSpace = pop + stats.pop <= popCap;
            const canSpawn = hasGold && hasPopSpace;
            const hotkey = idx + 1;

            return (
              <div
                key={type}
                onClick={() => onSpawnUnit(type)}
                className={`group relative w-18 h-[96px] rounded-xl border flex flex-col justify-between items-center py-2 px-1 cursor-pointer transition-all duration-250 ${
                  canSpawn
                    ? 'border-white/5 bg-neutral-900/80 hover:border-cyan-500 hover:bg-cyan-500/5 hover:-translate-y-1 hover:shadow-[0_4px_15px_rgba(6,182,212,0.15)] active:translate-y-0'
                    : 'border-white/2 bg-neutral-950/40 opacity-40 cursor-not-allowed'
                }`}
              >
                {/* Hotkey tag */}
                <span className="absolute top-1 left-1.5 text-[7px] font-black text-gray-500 bg-black/60 px-1 py-0.5 rounded">
                  {hotkey}
                </span>

                {/* SVG Icon */}
                <div className="group-hover:scale-105 transition-transform duration-200 mt-2">
                  {getUnitIconSvg(type)}
                </div>

                {/* Label */}
                <span className="text-[9px] font-bold text-white uppercase tracking-wider mt-1">
                  {stats.name}
                </span>

                {/* Cost */}
                <span className="text-[10px] font-black text-amber-400 flex items-center gap-0.5">
                  <Coins className="w-2.5 h-2.5" />
                  {stats.cost}
                </span>

                {/* TOOLTIP */}
                <div className="absolute bottom-[110px] left-1/2 -translate-x-1/2 w-52 p-4 rounded-xl border border-cyan-500/30 bg-black/95 backdrop-blur shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 pointer-events-none flex flex-col gap-2 z-50 text-left">
                  <div className="text-xs font-black text-cyan-400 uppercase tracking-widest">
                    {getUnitVietName(type)} ({stats.name})
                  </div>
                  <div className="text-[10px] text-gray-400 font-medium leading-relaxed border-b border-white/10 pb-2">
                    {stats.desc}
                  </div>
                  <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[9px] font-bold uppercase tracking-wider text-gray-500">
                    <span className="flex justify-between">Máu: <span className="text-white font-mono">{stats.hp}</span></span>
                    <span className="flex justify-between">Vàng: <span className="text-amber-400 font-mono">{stats.cost}g</span></span>
                    <span className="flex justify-between">Dân: <span className="text-emerald-400 font-mono">+{stats.pop}</span></span>
                    <span className="flex justify-between">Atk: <span className="text-white font-mono">{stats.damage}</span></span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Actions Menu */}
        <div className="flex flex-col gap-2.5">
          <button
            onClick={onToggleUpgrades}
            className="w-12 h-12 rounded-full bg-black/75 hover:bg-black/90 border border-white/5 hover:border-cyan-500 flex items-center justify-center shadow-lg hover:shadow-cyan-500/10 transition-all duration-200 hover:scale-105 active:scale-95"
            title="Cửa Hàng Nâng Cấp"
          >
            <Zap className="w-5 h-5 text-cyan-400 fill-cyan-400/10" />
          </button>

          <button
            onClick={onPause}
            className="w-12 h-12 rounded-full bg-black/75 hover:bg-black/90 border border-white/5 hover:border-rose-500 flex items-center justify-center shadow-lg hover:shadow-rose-500/10 transition-all duration-200 hover:scale-105 active:scale-95"
            title="Tạm Dừng Game"
          >
            <Pause className="w-5 h-5 text-rose-500" />
          </button>
        </div>

      </div>
    </div>
  );
}
