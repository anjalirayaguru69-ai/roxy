import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { SessionState, VibeTheme } from '../types';
import { VIBE_THEMES } from '../utils/themeStyles';
import { Sparkles, Mic, MicOff, Volume2, AlertCircle, Radio } from 'lucide-react';

interface AIAvatarOrbProps {
  sessionState: SessionState;
  vibe: VibeTheme;
  inputVolume: number;
  outputVolume: number;
  isMuted: boolean;
  onOrbClick: () => void;
}

export const AIAvatarOrb: React.FC<AIAvatarOrbProps> = ({
  sessionState,
  vibe,
  inputVolume,
  outputVolume,
  isMuted,
  onOrbClick,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const theme = VIBE_THEMES[vibe] || VIBE_THEMES.cyber_neon;

  // Render fluid glowing plasma orb on Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let time = 0;

    // Set high DPI canvas resolution
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);
    };
    resize();
    window.addEventListener('resize', resize);

    const render = () => {
      time += 0.025;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const centerX = width / 2;
      const centerY = height / 2;

      ctx.clearRect(0, 0, width, height);

      // Determine reactive audio scale
      let activeVolume = 0;
      if (sessionState === 'speaking') {
        activeVolume = Math.min(1, outputVolume * 2.5);
      } else if (sessionState === 'listening' && !isMuted) {
        activeVolume = Math.min(1, inputVolume * 3.0);
      }

      const baseRadius = Math.min(width, height) * 0.28;
      const pulseRadius = baseRadius + activeVolume * 24 + Math.sin(time * 2) * 3;

      // Draw background ambient bloom
      const bloomGrad = ctx.createRadialGradient(
        centerX,
        centerY,
        baseRadius * 0.2,
        centerX,
        centerY,
        baseRadius * 2.2
      );
      bloomGrad.addColorStop(0, theme.primaryGlow);
      bloomGrad.addColorStop(0.6, theme.secondaryGlow);
      bloomGrad.addColorStop(1, 'rgba(0,0,0,0)');

      ctx.fillStyle = bloomGrad;
      ctx.beginPath();
      ctx.arc(centerX, centerY, baseRadius * 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Outer undulating organic fluid layers
      const layers = 3;
      for (let l = 0; l < layers; l++) {
        ctx.beginPath();
        const layerRadius = pulseRadius + l * 8;
        const points = 32;
        const speed = (l + 1) * 0.7;
        const amp = (sessionState === 'speaking' ? 14 : sessionState === 'listening' ? 8 : 4) + activeVolume * 18;

        for (let i = 0; i <= points; i++) {
          const angle = (i / points) * Math.PI * 2;
          const offset =
            Math.sin(angle * 3 + time * speed + l) * amp * 0.6 +
            Math.cos(angle * 5 - time * (speed * 0.8)) * amp * 0.4;
          const r = layerRadius + offset;
          const x = centerX + Math.cos(angle) * r;
          const y = centerY + Math.sin(angle) * r;

          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.closePath();

        const strokeAlpha = 0.2 + l * 0.2 + activeVolume * 0.4;
        ctx.strokeStyle = l === 0 ? theme.primary : l === 1 ? theme.secondary : theme.accent;
        ctx.globalAlpha = strokeAlpha;
        ctx.lineWidth = 1.5 + activeVolume * 2;
        ctx.stroke();
      }

      ctx.globalAlpha = 1.0;

      // Inner Core Gradient Orb
      const coreGrad = ctx.createRadialGradient(
        centerX - pulseRadius * 0.3,
        centerY - pulseRadius * 0.3,
        pulseRadius * 0.05,
        centerX,
        centerY,
        pulseRadius
      );
      coreGrad.addColorStop(0, '#ffffff');
      coreGrad.addColorStop(0.3, theme.orbGradient[0]);
      coreGrad.addColorStop(0.7, theme.orbGradient[1]);
      coreGrad.addColorStop(1, theme.orbGradient[2]);

      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(centerX, centerY, pulseRadius, 0, Math.PI * 2);
      ctx.fill();

      // Inner specular light sheen
      const sheenGrad = ctx.createRadialGradient(
        centerX - pulseRadius * 0.35,
        centerY - pulseRadius * 0.35,
        2,
        centerX - pulseRadius * 0.35,
        centerY - pulseRadius * 0.35,
        pulseRadius * 0.6
      );
      sheenGrad.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
      sheenGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.2)');
      sheenGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

      ctx.fillStyle = sheenGrad;
      ctx.beginPath();
      ctx.arc(
        centerX - pulseRadius * 0.35,
        centerY - pulseRadius * 0.35,
        pulseRadius * 0.6,
        0,
        Math.PI * 2
      );
      ctx.fill();

      // Orbiting stardust sparks
      const sparkCount = 6;
      for (let s = 0; s < sparkCount; s++) {
        const sparkAngle = time * (0.8 + s * 0.15) + (s * (Math.PI * 2)) / sparkCount;
        const sparkDist = pulseRadius * (1.25 + Math.sin(time + s) * 0.15);
        const sx = centerX + Math.cos(sparkAngle) * sparkDist;
        const sy = centerY + Math.sin(sparkAngle) * sparkDist;

        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = 0.5 + Math.sin(time * 3 + s) * 0.4;
        ctx.beginPath();
        ctx.arc(sx, sy, 2 + activeVolume * 1.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1.0;
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
    };
  }, [sessionState, vibe, inputVolume, outputVolume, isMuted, theme]);

  const getStateText = () => {
    switch (sessionState) {
      case 'idle':
        return 'Tap to Start Voice Chat';
      case 'connecting':
        return 'Connecting to Roxy...';
      case 'listening':
        return isMuted ? 'Microphone Muted' : 'Roxy is Listening...';
      case 'speaking':
        return 'Roxy is Speaking';
      case 'interrupted':
        return 'Listening...';
      case 'error':
        return 'Connection Glitch — Tap to Retry';
      default:
        return '';
    }
  };

  const getStateBadge = () => {
    switch (sessionState) {
      case 'idle':
        return {
          icon: <Radio className="w-3.5 h-3.5 text-slate-400" />,
          color: 'bg-slate-800/80 text-slate-300 border-slate-700/60',
        };
      case 'connecting':
        return {
          icon: <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-spin" />,
          color: 'bg-amber-950/60 text-amber-300 border-amber-500/40',
        };
      case 'listening':
        return {
          icon: isMuted ? (
            <MicOff className="w-3.5 h-3.5 text-rose-400" />
          ) : (
            <Mic className="w-3.5 h-3.5 text-emerald-300 animate-pulse" />
          ),
          color: isMuted
            ? 'bg-rose-950/60 text-rose-300 border-rose-500/40'
            : 'bg-emerald-950/60 text-emerald-300 border-emerald-500/40',
        };
      case 'speaking':
        return {
          icon: <Volume2 className="w-3.5 h-3.5 text-pink-300 animate-pulse" />,
          color: 'bg-pink-950/60 text-pink-300 border-pink-500/40 shadow-lg shadow-pink-500/20',
        };
      case 'error':
        return {
          icon: <AlertCircle className="w-3.5 h-3.5 text-red-400" />,
          color: 'bg-red-950/60 text-red-300 border-red-500/40',
        };
      default:
        return {
          icon: <Sparkles className="w-3.5 h-3.5 text-slate-400" />,
          color: 'bg-slate-800 text-slate-300 border-slate-700',
        };
    }
  };

  const badge = getStateBadge();

  return (
    <div className="relative flex flex-col items-center justify-center w-full max-w-md mx-auto my-auto select-none">
      {/* Dynamic Animated Glow Rings */}
      <div className="relative w-72 h-72 sm:w-84 sm:h-84 flex items-center justify-center cursor-pointer" onClick={onOrbClick}>
        {/* Pulsing Outer Rings */}
        <AnimatePresence>
          {sessionState !== 'idle' && (
            <>
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{
                  scale: [1, 1.15, 1],
                  opacity: [0.35, 0.65, 0.35],
                }}
                transition={{
                  repeat: Infinity,
                  duration: sessionState === 'speaking' ? 1.4 : 2.4,
                  ease: 'easeInOut',
                }}
                className="absolute inset-0 rounded-full blur-xl pointer-events-none"
                style={{ backgroundColor: theme.primaryGlow }}
              />
            </>
          )}
        </AnimatePresence>

        {/* Concentric Thin Frosted Glass Orbital Rings */}
        <div className="absolute inset-0 border-[0.5px] border-white/20 rounded-full scale-110 pointer-events-none transition-transform duration-500" />
        <div className="absolute inset-0 border-[0.5px] border-white/10 rounded-full scale-[1.25] pointer-events-none transition-transform duration-500" />
        <div className="absolute inset-0 border-[0.5px] border-white/5 rounded-full scale-[1.42] pointer-events-none" />

        {/* Core Interactive Canvas */}
        <canvas
          ref={canvasRef}
          className="w-full h-full rounded-full transition-transform active:scale-95 duration-200 z-10"
        />

        {/* Center Minimal Icon Hint on Idle */}
        {sessionState === 'idle' && (
          <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
            <motion.div
              initial={{ scale: 0.9, opacity: 0.8 }}
              animate={{ scale: [0.95, 1.05, 0.95], opacity: [0.7, 1, 0.7] }}
              transition={{ repeat: Infinity, duration: 2.2 }}
              className="p-4 rounded-full glass-panel border border-white/20 text-white shadow-2xl"
            >
              <Mic className="w-8 h-8 text-pink-400" />
            </motion.div>
          </div>
        )}
      </div>

      {/* State Text & Futuristic Frosted Glass Status Pill */}
      <motion.div
        layout
        className="mt-6 flex flex-col items-center gap-2 text-center z-10"
      >
        <div
          className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium glass-panel transition-all duration-300 shadow-xl ${badge.color}`}
        >
          {badge.icon}
          <span className="tracking-[0.15em] uppercase text-[10px] font-bold">{getStateText()}</span>
        </div>

        <p className="text-xs text-white/50 font-normal mt-1 max-w-xs tracking-tight">
          {sessionState === 'idle'
            ? 'Tap orb or power button to start live voice connection.'
            : sessionState === 'speaking'
            ? 'Speak anytime to interrupt Roxy naturally.'
            : sessionState === 'listening'
            ? 'Roxy is listening in ultra-low latency...'
            : 'Gemini 3.1 Flash Live Audio Session'}
        </p>
      </motion.div>
    </div>
  );
};
