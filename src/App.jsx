import React, { useState, useEffect, useCallback } from 'react';
import MainMenu from './components/MainMenu';
import HUD from './components/HUD';
import UpgradesPanel from './components/UpgradesPanel';
import PauseScreen from './components/PauseScreen';
import GameOverScreen from './components/GameOverScreen';
import GameCanvas from './components/GameCanvas';
import { Game } from './game/GameEngine';
import { AudioSys } from './game/AudioSystem';

export default function App() {
  const [screen, setScreen] = useState('menu'); // 'menu' | 'game'
  const [isPaused, setIsPaused] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isUpgradesOpen, setIsUpgradesOpen] = useState(false);

  // HUD States
  const [hudState, setHudState] = useState({
    gold: 350,
    pop: 0,
    popCap: 20,
    playerStatueHP: 1000,
    aiStatueHP: 1000,
    stance: 'defend',
    upgrades: {},
    gameTimer: 0
  });

  // Game over stats
  const [gameOverStats, setGameOverStats] = useState(null);

  // Notifications state
  const [notifications, setNotifications] = useState([]);

  // Saved configs
  const [difficulty, setDifficulty] = useState('easy');
  const [volume, setVolume] = useState(80);

  // Load settings on mount
  useEffect(() => {
    const savedDiff = localStorage.getItem("stick_commander_difficulty") || 'easy';
    const savedVol = localStorage.getItem("stick_commander_volume");
    const volNum = savedVol ? Math.round(parseFloat(savedVol) * 100) : 80;
    
    setDifficulty(savedDiff);
    setVolume(volNum);
    
    AudioSys.setVolume(volNum / 100);

    // Global volume listener for settings panel
    const handleVolumeChanged = (e) => {
      setVolume(Math.round(e.detail * 100));
      AudioSys.setVolume(e.detail);
    };

    window.addEventListener('volume-changed', handleVolumeChanged);
    return () => {
      window.removeEventListener('volume-changed', handleVolumeChanged);
    };
  }, []);

  const triggerNotification = useCallback((text) => {
    const id = Math.random().toString(36).substring(2, 9);
    setNotifications((prev) => [...prev, { id, text }]);
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 2800);
  }, []);

  const handleStateChange = useCallback((gameState) => {
    setHudState({
      gold: gameState.gold,
      pop: gameState.pop,
      popCap: gameState.popCap,
      playerStatueHP: gameState.playerStatueHP,
      aiStatueHP: gameState.aiStatueHP,
      stance: gameState.stance,
      upgrades: gameState.upgrades,
      gameTimer: gameState.gameTimer
    });
    setIsPaused(gameState.isPaused);
    setIsGameOver(gameState.isGameOver);
  }, []);

  const handleGameOver = useCallback((stats) => {
    setGameOverStats(stats);
    setIsGameOver(true);
  }, []);

  const handlePlay = (selectedDiff, selectedVol) => {
    AudioSys.playClick();
    setDifficulty(selectedDiff);
    
    // Transition to game screen
    setScreen('game');
    setIsPaused(false);
    setIsGameOver(false);
    setIsUpgradesOpen(false);
    setGameOverStats(null);
    
    // Defer start slightly so canvas is mounted
    setTimeout(() => {
      Game.startGame(selectedDiff);
    }, 50);
  };

  const handleSpawnUnit = (type) => {
    if (type === 'stance-defend') {
      Game.setPlayerStance('defend');
      AudioSys.playClick();
    } else if (type === 'stance-attack') {
      Game.setPlayerStance('attack');
      AudioSys.playClick();
    } else {
      Game.spawnUnit(type, 'player');
    }
  };

  const handleBuyUpgrade = (key) => {
    Game.buyUpgrade(key);
  };

  const handlePauseToggle = () => {
    if (isPaused) {
      Game.resumeGame();
    } else {
      Game.pauseGame();
    }
    AudioSys.playClick();
  };

  const handleRestart = () => {
    AudioSys.playClick();
    setIsPaused(false);
    setIsGameOver(false);
    setIsUpgradesOpen(false);
    setGameOverStats(null);
    Game.startGame(difficulty);
  };

  const handleQuit = () => {
    AudioSys.playClick();
    setScreen('menu');
    setIsPaused(false);
    setIsGameOver(false);
    setGameOverStats(null);
  };

  const handleResetSettings = () => {
    setDifficulty('easy');
    setVolume(80);
    AudioSys.setVolume(0.8);
    triggerNotification("Đã Khôi Phục Cài Đặt Mặc Định!");
  };

  return (
    <div className="relative w-full h-full overflow-hidden select-none">
      {screen === 'menu' ? (
        <MainMenu
          onPlay={handlePlay}
          initialDifficulty={difficulty}
          initialVolume={volume}
          onResetSettings={handleResetSettings}
        />
      ) : (
        <>
          {/* Canvas Wrapper */}
          <GameCanvas
            onStateChange={handleStateChange}
            onGameOver={handleGameOver}
            onNotification={triggerNotification}
            difficulty={difficulty}
          />

          {/* In-Game HUD Panel */}
          <HUD
            gold={hudState.gold}
            pop={hudState.pop}
            popCap={hudState.popCap}
            playerStatueHP={hudState.playerStatueHP}
            aiStatueHP={hudState.aiStatueHP}
            stance={hudState.stance}
            gameTimer={hudState.gameTimer}
            onSpawnUnit={handleSpawnUnit}
            onToggleUpgrades={() => setIsUpgradesOpen(!isUpgradesOpen)}
            onPause={handlePauseToggle}
          />

          {/* Sidebar Upgrades panel */}
          <UpgradesPanel
            isOpen={isUpgradesOpen}
            onClose={() => setIsUpgradesOpen(false)}
            upgrades={hudState.upgrades}
            gold={hudState.gold}
            onBuyUpgrade={handleBuyUpgrade}
          />

          {/* Pause overlay */}
          <PauseScreen
            isOpen={isPaused && !isGameOver}
            onResume={handlePauseToggle}
            onRestart={handleRestart}
            onQuit={handleQuit}
          />

          {/* Game Over overlay */}
          <GameOverScreen
            isOpen={isGameOver}
            gameStats={gameOverStats}
            onRestart={handleRestart}
            onQuit={handleQuit}
          />

          {/* Floating Notice Boxes */}
          <div className="absolute top-[88px] left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 pointer-events-none">
            {notifications.map((n) => (
              <div
                key={n.id}
                className="bg-rose-500/25 border border-rose-500 text-white px-5 py-2.5 rounded-lg text-xs font-bold shadow-lg shadow-rose-950/15 backdrop-blur-md animate-bounce duration-500"
              >
                {n.text}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
