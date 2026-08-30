import React, { useEffect, useRef } from 'react';
import { CelebrationData } from '../types';

interface CelebrationEffectsProps {
  celebration: CelebrationData | null;
  onComplete: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  alpha: number;
  rotation: number;
  vRot: number;
  type: string;
}

export const CelebrationEffects: React.FC<CelebrationEffectsProps> = ({
  celebration,
  onComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!celebration) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let particles: Particle[] = [];
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const effect = celebration.effect || 'confetti';
    const colors =
      effect === 'hearts'
        ? ['#ff2a85', '#ff70a6', '#ff9770', '#e11d48']
        : effect === 'matrix'
        ? ['#00ff66', '#00cc44', '#33ff88', '#aaffcc']
        : ['#ec4899', '#8b5cf6', '#06b6d4', '#f59e0b', '#10b981', '#ffffff'];

    const count = effect === 'fireworks' ? 120 : effect === 'matrix' ? 80 : 100;

    for (let i = 0; i < count; i++) {
      particles.push({
        x: effect === 'fireworks' ? width / 2 : Math.random() * width,
        y: effect === 'fireworks' ? height * 0.4 : effect === 'matrix' ? Math.random() * -height : -20,
        vx:
          effect === 'fireworks'
            ? (Math.random() - 0.5) * 12
            : (Math.random() - 0.5) * 4,
        vy:
          effect === 'fireworks'
            ? (Math.random() - 0.5) * 12
            : effect === 'matrix'
            ? Math.random() * 8 + 4
            : Math.random() * 4 + 2,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: effect === 'hearts' ? 14 : effect === 'matrix' ? 16 : Math.random() * 8 + 4,
        alpha: 1.0,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.1,
        type: effect,
      });
    }

    const startTime = Date.now();
    const duration = 4500; // 4.5 seconds

    const render = () => {
      const elapsed = Date.now() - startTime;
      if (elapsed > duration) {
        onComplete();
        return;
      }

      ctx.clearRect(0, 0, width, height);

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vRot;

        if (effect !== 'matrix') {
          p.vy += 0.08; // gravity
          p.alpha = Math.max(0, 1 - elapsed / duration);
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;

        if (effect === 'hearts') {
          // Draw heart
          ctx.font = `${p.size}px sans-serif`;
          ctx.fillText('💖', -p.size / 2, p.size / 2);
        } else if (effect === 'matrix') {
          ctx.font = '14px JetBrains Mono, monospace';
          ctx.fillStyle = p.color;
          const chars = '0123456789ABCDEFROXYLIVE';
          ctx.fillText(chars[Math.floor(Math.random() * chars.length)], 0, 0);
        } else if (effect === 'sparkles') {
          // 4-point star
          ctx.beginPath();
          for (let s = 0; s < 4; s++) {
            const rot = (s * Math.PI) / 2;
            ctx.lineTo(Math.cos(rot) * p.size, Math.sin(rot) * p.size);
            ctx.lineTo(Math.cos(rot + Math.PI / 4) * (p.size * 0.3), Math.sin(rot + Math.PI / 4) * (p.size * 0.3));
          }
          ctx.closePath();
          ctx.fill();
        } else {
          // Confetti rectangle
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        }

        ctx.restore();
      });

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [celebration, onComplete]);

  if (!celebration) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-50 pointer-events-none w-full h-full"
    />
  );
};
