import React from 'react';
import { motion } from 'motion/react';
import {
  Mic,
  MicOff,
  Power,
  Sliders,
  Sparkles,
  Hand,
  VolumeX,
} from 'lucide-react';
import { SessionState, VibeTheme } from '../types';
import { VIBE_THEMES } from '../utils/themeStyles';

interface ControlDockProps {
  sessionState: SessionState;
  vibe: VibeTheme;
  isMuted: boolean;
  onTogglePower: () => void;
  onToggleMute: () => void;
  onInterrupt: () => void;
  onOpenSettings: () => void;
}

export const ControlDock: React.FC<ControlDockProps> = ({
  sessionState,
  vibe,
  isMuted,
  onTogglePower,
  onToggleMute,
  onInterrupt,
  onOpenSettings,
}) => {
  const theme = VIBE_THEMES[vibe] || VIBE_THEMES.cyber_neon;
  const isConnected = sessionState !== 'idle' && sessionState !== 'error';

  return (
    <div className="w-full max-w-md mx-auto px-4 pb-6 pt-2 select-none z-20">
      <div className="glass-panel relative flex items-center justify-between gap-3 p-3 shadow-2xl">
        {/* Settings button */}
        <button
          id="btn-settings-toggle"
          onClick={onOpenSettings}
          title="Voice & Personality Settings"
          className="flex items-center justify-center w-12 h-12 rounded-2xl glass-panel glass-panel-hover active:scale-95 text-white/80 hover:text-white transition-all"
        >
          <Sliders className="w-5 h-5" />
        </button>

        {/* Mute / Unmute Mic */}
        <button
          id="btn-mute-toggle"
          disabled={!isConnected}
          onClick={onToggleMute}
          title={isMuted ? 'Unmute Microphone' : 'Mute Microphone'}
          className={`flex items-center justify-center w-12 h-12 rounded-2xl transition-all active:scale-95 ${
            !isConnected
              ? 'opacity-30 cursor-not-allowed glass-panel text-white/40'
              : isMuted
              ? 'bg-rose-500/20 border border-rose-500/50 text-rose-300 hover:bg-rose-500/30'
              : 'glass-panel glass-panel-hover text-white/80 hover:text-white'
          }`}
        >
          {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>

        {/* Primary Central Mic / Power Button */}
        <div className="relative flex items-center justify-center">
          <div
            className="absolute inset-0 rounded-full blur-2xl opacity-40 transition-colors duration-500"
            style={{ backgroundColor: theme.primary }}
          />
          {isConnected && (
            <motion.div
              animate={{
                scale: [1, 1.2, 1],
                opacity: [0.4, 0.8, 0.4],
              }}
              transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
              className="absolute -inset-2 rounded-full blur-xl"
              style={{ backgroundColor: theme.primaryGlow }}
            />
          )}
          <button
            id="btn-main-power"
            onClick={onTogglePower}
            title={isConnected ? 'Disconnect Voice Session' : 'Start Voice Session'}
            className="w-16 h-16 bg-white rounded-full flex items-center justify-center relative z-20 group shadow-2xl active:scale-95 transition-transform"
          >
            <div className="w-9 h-9 bg-[#050505] rounded-full flex items-center justify-center transition-transform group-hover:scale-95">
              {isConnected ? (
                <div className="w-3.5 h-3.5 bg-pink-500 rounded-sm rotate-45 transition-colors" />
              ) : (
                <Sparkles className="w-4 h-4 text-pink-500 animate-pulse" />
              )}
            </div>
          </button>
        </div>

        {/* Interrupt / Cut-in button (when AI is speaking) */}
        <button
          id="btn-interrupt"
          disabled={sessionState !== 'speaking'}
          onClick={onInterrupt}
          title="Interrupt Roxy"
          className={`flex items-center justify-center w-12 h-12 rounded-2xl transition-all active:scale-95 ${
            sessionState === 'speaking'
              ? 'bg-amber-500/20 border border-amber-500/60 text-amber-300 hover:bg-amber-500/30 animate-pulse'
              : 'opacity-30 cursor-not-allowed glass-panel text-white/40'
          }`}
        >
          <Hand className="w-5 h-5" />
        </button>

        {/* Mute Audio Output (Quick Silence) */}
        <button
          id="btn-quick-silence"
          disabled={!isConnected}
          onClick={onInterrupt}
          title="Stop Current Speech"
          className={`flex items-center justify-center w-12 h-12 rounded-2xl transition-all active:scale-95 ${
            sessionState === 'speaking'
              ? 'glass-panel bg-white/10 text-white hover:bg-white/20'
              : 'opacity-30 cursor-not-allowed glass-panel text-white/40'
          }`}
        >
          <VolumeX className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
