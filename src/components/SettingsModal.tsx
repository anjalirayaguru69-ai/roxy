import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { PersonaConfig, PreferredLanguage, VibeTheme, VoiceName } from '../types';
import { VIBE_THEMES } from '../utils/themeStyles';
import {
  X,
  Sliders,
  Volume2,
  Sparkles,
  Flame,
  Palette,
  Mic,
  KeyRound,
  BookUser,
  Smartphone,
  ShieldCheck,
  Languages,
  Download,
} from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: PersonaConfig;
  onChangeConfig: (newConfig: PersonaConfig) => void;
  onOpenApiKeyModal: () => void;
  onOpenContactsModal: () => void;
  onInstallPwa?: () => void;
  canInstallPwa?: boolean;
}

const VOICES: Array<{ id: VoiceName; name: string; tag: string; gender: string; isFemale: boolean }> = [
  { id: 'Aoede', name: 'Aoede (18yo Young Girl)', tag: 'Bright, energetic, sassy 18-year-old female tone', gender: 'Female (Default)', isFemale: true },
  { id: 'Kore', name: 'Kore (Sweet & Warm)', tag: 'Warm, charming, playful young female tone', gender: 'Female', isFemale: true },
  { id: 'Zephyr', name: 'Zephyr', tag: 'Crisp, smooth contemporary cadence', gender: 'Neutral', isFemale: false },
  { id: 'Puck', name: 'Puck', tag: 'Spirited, cheeky, humorous cadence', gender: 'Playful', isFemale: false },
  { id: 'Fenrir', name: 'Fenrir', tag: 'Deep, bold, resonant cadence', gender: 'Male', isFemale: false },
  { id: 'Charon', name: 'Charon', tag: 'Calm, steady, mature cadence', gender: 'Male', isFemale: false },
];

const SASS_LEVELS = [
  { level: 1, title: 'Subtle Charm', desc: 'Friendly, sweet, light witty remarks' },
  { level: 2, title: 'Playful Girlfriend', desc: 'Charming banter, casual fun, warm teasing' },
  { level: 3, title: 'Witty & Sassy', desc: 'Sharp wit, bold one-liners, delightfully teasing' },
  { level: 4, title: 'Feisty & Bold', desc: 'Sarcastic quips, cheeky roasts, hilarious energy' },
  { level: 5, title: 'Sassy Queen', desc: 'Peak queen energy, unapologetic sarcasm, irresistible charm' },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  config,
  onChangeConfig,
  onOpenApiKeyModal,
  onOpenContactsModal,
  onInstallPwa,
  canInstallPwa,
}) => {
  const [audioDevices, setAudioDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<string>('');

  useEffect(() => {
    if (isOpen && navigator.mediaDevices?.enumerateDevices) {
      navigator.mediaDevices.enumerateDevices().then((devices) => {
        const audioInputs = devices.filter((d) => d.kind === 'audioinput');
        setAudioDevices(audioInputs);
      });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xl">
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 16 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl glass-panel p-6 shadow-2xl text-white flex flex-col gap-6 border border-pink-500/30"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl glass-panel flex items-center justify-center border-pink-500/30 text-pink-400 bg-pink-500/10">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-wide">Assistant Settings</h2>
              <p className="text-[11px] text-white/50">18yo Female Voice • Full Android Control • Hindi/Odia</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-white/60 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Android Actions: API Key, Contacts & Install */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenApiKeyModal();
            }}
            className="p-3 rounded-2xl glass-panel glass-panel-hover border border-pink-500/30 flex items-center gap-2.5 text-left transition-all group"
          >
            <div className="p-2 rounded-xl bg-pink-500/20 text-pink-300 group-hover:scale-105 transition-transform">
              <KeyRound className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-white">Gemini API Key</p>
              <p className="text-[10px] text-pink-300/80 truncate">
                {config.apiKey ? 'Configured (बदलें)' : 'Set Key (दर्ज करें)'}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenContactsModal();
            }}
            className="p-3 rounded-2xl glass-panel glass-panel-hover border border-white/15 flex items-center gap-2.5 text-left transition-all group"
          >
            <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-300 group-hover:scale-105 transition-transform">
              <BookUser className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-white">Phone Contacts</p>
              <p className="text-[10px] text-white/50 truncate">Call / WhatsApp सूची</p>
            </div>
          </button>
        </div>

        {/* Android PWA Install button */}
        {onInstallPwa && (
          <div className="p-3 rounded-2xl glass-panel border border-cyan-500/30 bg-cyan-500/5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Smartphone className="w-4 h-4 text-cyan-400 shrink-0" />
              <div>
                <p className="text-xs font-bold text-white">Android Phone App</p>
                <p className="text-[10px] text-white/50">फ़ोन की होम स्क्रीन पर ऐप की तरह इंस्टॉल करें</p>
              </div>
            </div>
            <button
              onClick={onInstallPwa}
              className="px-3 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-600 text-black font-bold text-xs flex items-center gap-1 shadow-lg shadow-cyan-500/20 transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Install</span>
            </button>
          </div>
        )}

        {/* Voice Selection (Highlighting Female Voices) */}
        <div className="flex flex-col gap-3">
          <label className="flex items-center gap-2 text-xs font-semibold text-white tracking-wide uppercase">
            <Volume2 className="w-4 h-4 text-pink-400" />
            <span>Voice Tone (18-Year-Old Female Voice)</span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {VOICES.map((v) => {
              const isSelected = config.voice === v.id;
              return (
                <button
                  key={v.id}
                  onClick={() => onChangeConfig({ ...config, voice: v.id })}
                  className={`p-3 rounded-2xl text-left flex flex-col gap-1 transition-all ${
                    isSelected
                      ? 'glass-panel border-pink-500/60 bg-pink-500/15 shadow-lg shadow-pink-500/10'
                      : 'glass-panel glass-panel-hover opacity-80 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      {v.name}
                      {v.isFemale && (
                        <span className="w-1.5 h-1.5 rounded-full bg-pink-400 animate-pulse" />
                      )}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded glass-panel text-pink-300 font-mono">
                      {v.gender}
                    </span>
                  </div>
                  <span className="text-[11px] text-white/60 leading-tight">{v.tag}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Language Selection */}
        <div className="flex flex-col gap-3">
          <label className="flex items-center gap-2 text-xs font-semibold text-white tracking-wide uppercase">
            <Languages className="w-4 h-4 text-pink-400" />
            <span>Language Preference (Hindi, Odia, Hinglish, English)</span>
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { id: 'auto', name: 'Auto-Detect', sub: 'Multi-lingual' },
              { id: 'odia', name: 'Odia (ଓଡ଼ିଆ)', sub: 'କଥାବାର୍ତ୍ତା' },
              { id: 'hindi', name: 'Hindi (हिन्दी)', sub: 'देसी अंदाज़' },
              { id: 'english', name: 'English', sub: 'Fluent & Sassy' },
            ].map((lang) => {
              const isSelected = (config.language || 'auto') === lang.id;
              return (
                <button
                  key={lang.id}
                  onClick={() =>
                    onChangeConfig({ ...config, language: lang.id as PreferredLanguage })
                  }
                  className={`p-2.5 rounded-2xl border text-left flex flex-col gap-0.5 transition-all ${
                    isSelected
                      ? 'glass-panel border-pink-500/60 bg-pink-500/15 shadow-md shadow-pink-500/10'
                      : 'glass-panel glass-panel-hover'
                  }`}
                >
                  <span className="text-xs font-bold text-white truncate">{lang.name}</span>
                  <span className="text-[10px] text-white/50">{lang.sub}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sassometer / Personality Slider */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-xs font-semibold text-white tracking-wide uppercase">
              <Flame className="w-4 h-4 text-pink-400" />
              <span>Sass & Attitude Level</span>
            </label>
            <span className="px-2.5 py-0.5 rounded-full glass-panel text-pink-400 text-xs font-semibold">
              Level {config.sassLevel} / 5
            </span>
          </div>

          <input
            type="range"
            min="1"
            max="5"
            step="1"
            value={config.sassLevel}
            onChange={(e) =>
              onChangeConfig({ ...config, sassLevel: Number(e.target.value) })
            }
            className="w-full h-1.5 rounded-lg bg-white/10 accent-pink-500 cursor-pointer"
          />

          <div className="p-3 rounded-2xl glass-panel flex flex-col gap-0.5">
            <span className="text-xs font-bold text-pink-300">
              {SASS_LEVELS[config.sassLevel - 1]?.title}
            </span>
            <span className="text-xs text-white/60">
              {SASS_LEVELS[config.sassLevel - 1]?.desc}
            </span>
          </div>
        </div>

        {/* Vibe Atmosphere Theme */}
        <div className="flex flex-col gap-3">
          <label className="flex items-center gap-2 text-xs font-semibold text-white tracking-wide uppercase">
            <Palette className="w-4 h-4 text-pink-400" />
            <span>Visual Vibe Aura</span>
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {(Object.keys(VIBE_THEMES) as VibeTheme[]).map((vt) => {
              const item = VIBE_THEMES[vt];
              const isSelected = config.vibe === vt;
              return (
                <button
                  key={vt}
                  onClick={() => onChangeConfig({ ...config, vibe: vt })}
                  className={`p-2.5 rounded-2xl flex items-center gap-2 transition-all ${
                    isSelected
                      ? 'glass-panel border-white/40 bg-white/10 shadow-md'
                      : 'glass-panel glass-panel-hover'
                  }`}
                >
                  <div
                    className="w-3.5 h-3.5 rounded-full shrink-0 shadow-sm"
                    style={{ backgroundColor: item.primary }}
                  />
                  <span className="text-xs font-medium text-white/80 truncate">
                    {item.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Microphone Device */}
        {audioDevices.length > 0 && (
          <div className="flex flex-col gap-2">
            <label className="flex items-center gap-2 text-xs font-semibold text-white tracking-wide uppercase">
              <Mic className="w-4 h-4 text-pink-400" />
              <span>Microphone Input Device</span>
            </label>
            <select
              value={selectedDevice}
              onChange={(e) => setSelectedDevice(e.target.value)}
              className="w-full px-3 py-2 rounded-xl glass-panel text-xs text-white/90 focus:outline-none focus:border-pink-500"
            >
              {audioDevices.map((d) => (
                <option key={d.deviceId} value={d.deviceId} className="bg-[#0c0d14] text-white">
                  {d.label || `Microphone ${d.deviceId.slice(0, 5)}`}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Live Phone Tool Actions toggle */}
        <div className="flex items-center justify-between p-3.5 rounded-2xl glass-panel">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-pink-400" />
            <div>
              <p className="text-xs font-semibold text-white">Android Phone Controls</p>
              <p className="text-[11px] text-white/50">
                Allow Roxy to execute phone calls, WhatsApp chats, app launches & flashlight
              </p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={config.autoExecuteTools}
            onChange={(e) =>
              onChangeConfig({ ...config, autoExecuteTools: e.target.checked })
            }
            className="w-4 h-4 rounded text-pink-500 focus:ring-0 cursor-pointer accent-pink-500"
          />
        </div>

        {/* Save & Done */}
        <button
          onClick={onClose}
          className="w-full py-3 rounded-2xl bg-white text-[#050505] font-bold text-xs uppercase tracking-widest shadow-xl active:scale-95 transition-all hover:bg-white/90"
        >
          Save & Return
        </button>
      </motion.div>
    </div>
  );
};
