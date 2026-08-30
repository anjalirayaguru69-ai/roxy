import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ToolCallItem } from '../types';
import {
  ExternalLink,
  Sparkles,
  Palette,
  Dice5,
  Coins,
  CheckCircle2,
  AlertCircle,
  X,
  PhoneCall,
  MessageSquare,
  Smartphone,
  Flashlight,
  Activity,
  BatteryMedium,
} from 'lucide-react';

interface ToolExecutionHUDProps {
  toolCalls: ToolCallItem[];
  onDismiss: (id: string) => void;
}

export const ToolExecutionHUD: React.FC<ToolExecutionHUDProps> = ({
  toolCalls,
  onDismiss,
}) => {
  // Show at most 2 most recent active tool executions
  const recentCalls = toolCalls.slice(0, 2);

  if (recentCalls.length === 0) return null;

  return (
    <div className="fixed top-20 inset-x-0 z-40 flex flex-col items-center pointer-events-none px-4 gap-2">
      <AnimatePresence>
        {recentCalls.map((tc) => {
          let icon = <Sparkles className="w-4 h-4 text-cyan-400" />;
          let title = 'Action Triggered';
          let detail = JSON.stringify(tc.args);
          let actionBtn = null;

          if (tc.name === 'makePhoneCall') {
            icon = <PhoneCall className="w-4 h-4 text-emerald-400 animate-bounce" />;
            title = 'Phone Calling';
            detail = `Calling ${tc.args?.contactOrNumber || 'contact'}...`;
            if (tc.args?.contactOrNumber) {
              actionBtn = (
                <a
                  href={`tel:${tc.result?.phone || tc.args.contactOrNumber}`}
                  className="pointer-events-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-xs font-medium transition-all"
                >
                  <span>Dial</span>
                  <PhoneCall className="w-3 h-3" />
                </a>
              );
            }
          } else if (tc.name === 'sendWhatsAppMessage') {
            icon = <MessageSquare className="w-4 h-4 text-green-400" />;
            title = 'WhatsApp Message';
            detail = `To ${tc.args?.recipient}: "${tc.args?.message}"`;
            if (tc.result?.phone) {
              const url = `https://wa.me/${tc.result.phone.replace(/[^\d]/g, '')}?text=${encodeURIComponent(tc.args.message || '')}`;
              actionBtn = (
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pointer-events-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-green-500/20 hover:bg-green-500/30 text-green-300 text-xs font-medium transition-all"
                >
                  <span>Chat</span>
                  <MessageSquare className="w-3 h-3" />
                </a>
              );
            }
          } else if (tc.name === 'makeWhatsAppCall') {
            icon = <PhoneCall className="w-4 h-4 text-green-400" />;
            title = 'WhatsApp Call';
            detail = `Calling ${tc.args?.recipient} via WhatsApp`;
          } else if (tc.name === 'openAndroidApp') {
            icon = <Smartphone className="w-4 h-4 text-pink-400" />;
            title = 'Launching App';
            detail = `Opening ${tc.args?.appName || 'App'}`;
          } else if (tc.name === 'controlFlashlight') {
            icon = <Flashlight className="w-4 h-4 text-amber-300" />;
            title = 'Torch Control';
            detail = `Flashlight ${tc.args?.action?.toUpperCase()}`;
          } else if (tc.name === 'vibrateDevice') {
            icon = <Activity className="w-4 h-4 text-purple-400" />;
            title = 'Haptic Vibration';
            detail = `${tc.args?.durationMs || 200}ms tactile buzz`;
          } else if (tc.name === 'getDeviceStatus') {
            icon = <BatteryMedium className="w-4 h-4 text-cyan-400" />;
            title = 'Device Battery';
            detail = `Battery: ${tc.result?.level || '100'}% • Time: ${tc.result?.time || ''}`;
          } else if (tc.name === 'openWebsite') {
            icon = <ExternalLink className="w-4 h-4 text-cyan-400" />;
            title = 'Opening Web Link';
            detail = tc.args?.label || tc.args?.url || 'Navigating...';
            if (tc.args?.url) {
              actionBtn = (
                <a
                  href={tc.args.url.startsWith('http') ? tc.args.url : `https://${tc.args.url}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pointer-events-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 text-xs font-medium transition-all"
                >
                  <span>Open</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              );
            }
          } else if (tc.name === 'changeVibeTheme') {
            icon = <Palette className="w-4 h-4 text-pink-400" />;
            title = 'Atmosphere Shift';
            detail = `Switched theme to ${tc.args?.theme?.replace('_', ' ')}`;
          } else if (tc.name === 'triggerCelebration') {
            icon = <Sparkles className="w-4 h-4 text-amber-400" />;
            title = 'Vibe Explosion';
            detail = tc.args?.message || `Fired ${tc.args?.effect}`;
          } else if (tc.name === 'flipCoinOrDice') {
            icon = tc.args?.action === 'coin' ? (
              <Coins className="w-4 h-4 text-yellow-400" />
            ) : (
              <Dice5 className="w-4 h-4 text-emerald-400" />
            );
            title = tc.args?.action === 'coin' ? 'Coin Flipped' : 'Dice Rolled';
            detail = tc.result?.result
              ? `Result: ${tc.result.result}`
              : `Rolling ${tc.args?.sides || 6}-sided die`;
          }

          return (
            <motion.div
              key={tc.id}
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -15, scale: 0.9 }}
              transition={{ duration: 0.25 }}
              className="pointer-events-auto w-full max-w-sm p-3.5 rounded-2xl glass-panel shadow-2xl flex items-center justify-between gap-3 text-white border border-pink-500/30"
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <div className="p-2 rounded-xl glass-panel shrink-0 border border-white/15 bg-white/5">
                  {icon}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] uppercase tracking-[0.15em] opacity-60 font-bold">
                      {title}
                    </span>
                    {tc.status === 'executed' ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-pink-400" />
                    ) : tc.status === 'failed' ? (
                      <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
                    ) : (
                      <span className="w-2 h-2 rounded-full bg-pink-400 animate-ping" />
                    )}
                  </div>
                  <p className="text-xs font-mono text-pink-300 truncate max-w-[180px] sm:max-w-[220px]">
                    {detail}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {actionBtn}
                <button
                  onClick={() => onDismiss(tc.id)}
                  className="p-1 rounded-lg text-white/50 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
