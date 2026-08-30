import React, { useEffect, useRef } from 'react';
import { VibeTheme } from '../types';
import { VIBE_THEMES } from '../utils/themeStyles';

interface VibeAtmosphereProps {
  vibe: VibeTheme;
}

export const VibeAtmosphere: React.FC<VibeAtmosphereProps> = ({ vibe }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const theme = VIBE_THEMES[vibe] || VIBE_THEMES.cyber_neon;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const starCount = 45;
    const stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 1.8 + 0.5,
      alpha: Math.random() * 0.6 + 0.2,
      speed: Math.random() * 0.25 + 0.05,
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Subtle cyber grid lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.015)';
      ctx.lineWidth = 1;
      const gridSize = 60;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Floating dust particles
      stars.forEach((star) => {
        star.y -= star.speed;
        if (star.y < 0) {
          star.y = height;
          star.x = Math.random() * width;
        }

        ctx.fillStyle = theme.primary;
        ctx.globalAlpha = star.alpha;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.globalAlpha = 1.0;
      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [vibe, theme]);

  return (
    <div
      className="fixed inset-0 pointer-events-none transition-all duration-700 -z-10 overflow-hidden bg-[#050505]"
    >
      <canvas ref={canvasRef} className="w-full h-full" />
      {/* Top Left Ambient Blur Glow */}
      <div
        className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full blur-[140px] opacity-25 transition-all duration-700"
        style={{ backgroundColor: theme.primary }}
      />
      {/* Bottom Right Ambient Blur Glow */}
      <div
        className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full blur-[140px] opacity-20 transition-all duration-700"
        style={{ backgroundColor: theme.secondary }}
      />
    </div>
  );
};
