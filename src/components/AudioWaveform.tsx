import React, { useEffect, useRef } from 'react';
import { SessionState, VibeTheme } from '../types';
import { VIBE_THEMES } from '../utils/themeStyles';

interface AudioWaveformProps {
  sessionState: SessionState;
  vibe: VibeTheme;
  inputVolume: number;
  outputVolume: number;
  isMuted: boolean;
}

export const AudioWaveform: React.FC<AudioWaveformProps> = ({
  sessionState,
  vibe,
  inputVolume,
  outputVolume,
  isMuted,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const theme = VIBE_THEMES[vibe] || VIBE_THEMES.cyber_neon;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let phase = 0;

    const render = () => {
      phase += 0.04;
      const width = canvas.width;
      const height = canvas.height;
      const centerY = height / 2;

      ctx.clearRect(0, 0, width, height);

      let activeVol = 0;
      if (sessionState === 'speaking') {
        activeVol = Math.min(1, outputVolume * 2.8);
      } else if (sessionState === 'listening' && !isMuted) {
        activeVol = Math.min(1, inputVolume * 3.5);
      }

      const barCount = 32;
      const barWidth = 3;
      const gap = (width - barCount * barWidth) / (barCount - 1);

      for (let i = 0; i < barCount; i++) {
        const x = i * (barWidth + gap);
        // Harmonic waveform modulation
        const distFromCenter = Math.abs(i - barCount / 2) / (barCount / 2);
        const centerWeight = Math.cos(distFromCenter * (Math.PI / 2));

        const baseHeight = 4;
        const wave =
          Math.sin(phase * 2 + i * 0.3) * 0.5 +
          Math.cos(phase * 1.5 - i * 0.2) * 0.5;
        const dynamicHeight =
          baseHeight +
          (sessionState === 'idle'
            ? Math.sin(phase + i * 0.2) * 3 + 3
            : (wave * 20 + activeVol * 50) * centerWeight);

        const clampedHeight = Math.max(3, Math.min(height - 4, dynamicHeight));
        const y = centerY - clampedHeight / 2;

        const grad = ctx.createLinearGradient(0, y + clampedHeight, 0, y);
        grad.addColorStop(0, theme.primary);
        grad.addColorStop(0.7, theme.secondary);
        grad.addColorStop(1, '#ffffff');

        ctx.fillStyle = grad;
        ctx.beginPath();
        // Rounded waveform bar
        ctx.roundRect(x, y, barWidth, clampedHeight, 2);
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [sessionState, vibe, inputVolume, outputVolume, isMuted, theme]);

  return (
    <div className="w-full max-w-xs h-12 flex items-center justify-center mx-auto opacity-95 transition-opacity duration-300">
      <canvas
        ref={canvasRef}
        width={300}
        height={48}
        className="w-full h-full"
      />
    </div>
  );
};
