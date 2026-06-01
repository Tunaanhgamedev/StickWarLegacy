import React, { useEffect, useRef } from 'react';
import { Game } from '../game/GameEngine';
import { GAME_CONFIG } from '../game/Config';

export default function Minimap() {
  const canvasRef = useRef(null);
  const requestRef = useRef(null);
  const isDragging = useRef(false);

  const minimapWidth = 320;
  const minimapHeight = 44;
  const scale = minimapWidth / GAME_CONFIG.MAP_WIDTH; // 320 / 3200 = 0.1

  const handleCameraScroll = (clientX) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const clickX = clientX - rect.left;
    const relativeX = Math.max(0, Math.min(minimapWidth, clickX));
    
    // Map to game coordinate
    const worldX = relativeX / scale;
    
    // Center the camera at worldX
    const viewWidth = Game.camera.width / Game.camera.zoom;
    let targetCamX = worldX - viewWidth / 2;
    
    // Clamp targets
    const maxCamX = GAME_CONFIG.MAP_WIDTH - viewWidth;
    targetCamX = Math.max(0, Math.min(maxCamX, targetCamX));
    
    Game.camera.targetX = targetCamX;
  };

  const onMouseDown = (e) => {
    isDragging.current = true;
    handleCameraScroll(e.clientX);
  };

  const onMouseMove = (e) => {
    if (!isDragging.current) return;
    handleCameraScroll(e.clientX);
  };

  useEffect(() => {
    const onMouseUp = () => {
      isDragging.current = false;
    };
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  useEffect(() => {
    const drawMinimap = () => {
      if (!canvasRef.current) return;
      const ctx = canvasRef.current.getContext('2d');
      
      // Clear
      ctx.fillStyle = 'rgba(10, 10, 15, 0.85)';
      ctx.fillRect(0, 0, minimapWidth, minimapHeight);

      // Draw Ground
      const groundY = minimapHeight - 8;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(minimapWidth, groundY);
      ctx.stroke();

      // Draw Mines
      ctx.fillStyle = '#ffd700';
      GAME_CONFIG.MINE_POSITIONS.forEach((pos, idx) => {
        const mx = pos * scale;
        ctx.beginPath();
        // center mine has cyan hue
        if (idx === 1) {
          ctx.fillStyle = '#00f0ff';
        } else {
          ctx.fillStyle = '#ffd700';
        }
        ctx.arc(mx, groundY - 1, 2.5, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw Statues
      // Player Statue
      const px = GAME_CONFIG.PLAYER_STATUE_X * scale;
      ctx.fillStyle = '#00f0ff';
      ctx.beginPath();
      ctx.moveTo(px, groundY);
      ctx.lineTo(px - 4, groundY - 14);
      ctx.lineTo(px + 4, groundY - 14);
      ctx.closePath();
      ctx.fill();

      // AI Statue
      const ax = GAME_CONFIG.AI_STATUE_X * scale;
      ctx.fillStyle = '#ff2a5f';
      ctx.beginPath();
      ctx.moveTo(ax, groundY);
      ctx.lineTo(ax - 4, groundY - 14);
      ctx.lineTo(ax + 4, groundY - 14);
      ctx.closePath();
      ctx.fill();

      // Draw Player Rally Flag
      if (Game.playerStance === 'defend') {
        const rx = Game.playerRallyX * scale;
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.4)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(rx, groundY);
        ctx.lineTo(rx, groundY - 8);
        ctx.stroke();
      }

      // Draw Units
      Game.units.forEach((u) => {
        if (u.ragdoll) return; // skip dead units
        
        const ux = u.x * scale;
        const color = u.team === 'player' ? '#00f0ff' : '#ff2a5f';
        const radius = u.type === 'giant' ? 3.0 : 1.8;
        const offset = u.type === 'giant' ? 5 : 2;

        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(ux, groundY - offset, radius, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw Camera Viewport Box
      const camX = Game.camera.x;
      const camW = Game.camera.width / Game.camera.zoom;
      
      const boxX = camX * scale;
      const boxW = camW * scale;

      ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.fillRect(boxX, 0, boxW, minimapHeight);
      
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(boxX, 0.75, boxW, minimapHeight - 1.5);

      requestRef.current = requestAnimationFrame(drawMinimap);
    };

    requestRef.current = requestAnimationFrame(drawMinimap);
    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [scale]);

  return (
    <div className="relative pointer-events-auto border border-white/5 shadow-inner rounded-xl overflow-hidden cursor-ew-resize">
      <canvas
        ref={canvasRef}
        width={minimapWidth}
        height={minimapHeight}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        className="block"
      />
    </div>
  );
}
