import React, { useEffect, useRef } from 'react';
import { Game } from '../game/GameEngine';

export default function GameCanvas({ onStateChange, onGameOver, onNotification, difficulty }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (canvasRef.current) {
      Game.initEngine(canvasRef.current, {
        onStateChange,
        onGameOver,
        onNotification,
        difficulty
      });
    }

    return () => {
      Game.cleanup();
    };
  }, [onStateChange, onGameOver, onNotification, difficulty]);

  return (
    <canvas
      ref={canvasRef}
      id="game-canvas"
      className="absolute top-0 left-0 w-full h-full block z-1"
    />
  );
}
