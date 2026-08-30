import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  KeyRound,
  Sparkles,
  ShieldCheck,
  ExternalLink,
  Eye,
  EyeOff,
  CheckCircle2,
  Smartphone,
  Zap,
} from 'lucide-react';

interface ApiKeyModalProps {
  isOpen: boolean;
  onSaveApiKey: (key: string) => void;
  currentKey?: string;
  onClose?: () => void;
  canDismiss?: boolean;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({
  isOpen,
  onSaveApiKey,
  currentKey = '',
  onClose,
  canDismiss = false,
}) => {
  const [apiKeyInput, setApiKeyInput] = useState(currentKey);
  const [showKey, setShowKey] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handlePaste = async () => {
    try {
      if (navigator.clipboard?.readText) {
        const text = await navigator.clipboard.readText();
        if (text) {
          setApiKeyInput(text.trim());
          setError(null);
        }
      }
    } catch (e) {
      console.warn('Clipboard read failed', e);
    }
  };

  const handleSave = () => {
    const trimmed = apiKeyInput.trim();
    if (!trimmed) {
      setError('कृपया अपनी Gemini API Key दर्ज करें (Please enter your Gemini API Key)');
      return;
    }
    if (!trimmed.startsWith('AIzaSy') && trimmed.length < 20) {
      setError('कृपया सही Gemini API Key दर्ज करें (Key usually starts with AIzaSy...)');
      return;
    }
    setError(null);
    onSaveApiKey(trimmed);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-2xl">
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 20 }}
        transition={{ duration: 0.25 }}
        className="w-full max-w-md rounded-3xl glass-panel p-6 shadow-2xl text-white flex flex-col gap-5 border border-pink-500/40 relative overflow-hidden"
      >
        {/* Glow corner element */}
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-pink-500/25 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-purple-500/25 rounded-full blur-3xl pointer-events-none" />

        {/* Header Badge */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl glass-panel flex items-center justify-center border-pink-500/40 text-pink-400 bg-pink-500/10">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-base font-bold text-white tracking-wide">
                  Gemini API Key Setup
                </h2>
                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-full bg-pink-500/20 text-pink-300 border border-pink-500/30">
                  REQUIRED
                </span>
              </div>
              <p className="text-[11px] text-white/50">
                ऐप अनलॉक करने के लिए अपनी API Key पेस्ट करें
              </p>
            </div>
          </div>
        </div>

        {/* Feature Highlights */}
        <div className="p-3 rounded-2xl glass-panel border-white/10 bg-white/5 flex flex-col gap-1.5 text-xs text-white/80">
          <div className="flex items-center gap-2 text-pink-300 font-semibold text-[11px] uppercase tracking-wider">
            <Smartphone className="w-3.5 h-3.5" />
            <span>Android Assistant & Phone Control</span>
          </div>
          <p className="text-[11px] text-white/60 leading-relaxed">
            WhatsApp मैसेजिंग, ऑटो कॉलिंग, सभी ऐप्स ओपन करना और रियल-टाइम वॉइस कमांड्स के लिए अपनी Gemini API Key सुरक्षित रूप से दर्ज करें।
          </p>
        </div>

        {/* Input Field with Paste & Eye toggle */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs font-semibold text-white/80">
            <label htmlFor="api-key-input">Gemini API Key</label>
            <button
              type="button"
              onClick={handlePaste}
              className="text-[11px] font-mono text-pink-400 hover:text-pink-300 transition-colors flex items-center gap-1"
            >
              <Zap className="w-3 h-3" />
              <span>Paste from Clipboard</span>
            </button>
          </div>

          <div className="relative flex items-center">
            <input
              id="api-key-input"
              type={showKey ? 'text' : 'password'}
              value={apiKeyInput}
              onChange={(e) => {
                setApiKeyInput(e.target.value);
                setError(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSave();
              }}
              placeholder="AIzaSy..."
              className="w-full pl-3.5 pr-20 py-3 rounded-2xl glass-panel text-xs text-white placeholder-white/30 border-white/20 focus:outline-none focus:border-pink-500/80 transition-all font-mono"
            />
            <button
              type="button"
              onClick={() => setShowKey(!showKey)}
              className="absolute right-3 p-1.5 text-white/50 hover:text-white transition-colors rounded-lg"
              title={showKey ? 'Hide key' : 'Show key'}
            >
              {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {error && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-[11px] text-rose-400 font-medium px-1"
            >
              {error}
            </motion.p>
          )}
        </div>

        {/* Free API Key Link */}
        <a
          href="https://aistudio.google.com/app/apikey"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between p-3 rounded-2xl glass-panel hover:bg-white/5 transition-all text-xs text-white/70 hover:text-white"
        >
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="text-[11px]">Free Gemini API Key कहाँ से प्राप्त करें?</span>
          </div>
          <ExternalLink className="w-3.5 h-3.5 text-white/40" />
        </a>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 pt-1">
          {canDismiss && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-3 rounded-2xl glass-panel hover:bg-white/10 text-xs font-semibold text-white/70 transition-all"
            >
              Cancel
            </button>
          )}
          <button
            type="button"
            onClick={handleSave}
            className="flex-1 py-3.5 rounded-2xl bg-white text-[#050505] font-bold text-xs uppercase tracking-widest shadow-2xl active:scale-95 transition-all hover:bg-white/95 flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-pink-600" />
            <span>Unlock & Open App (ऐप खोलें)</span>
          </button>
        </div>

        <div className="text-center">
          <p className="text-[10px] text-white/40">
            आपकी API Key केवल आपके फ़ोन के ब्राउज़र (Local Storage) में सुरक्षित रहती है।
          </p>
        </div>
      </motion.div>
    </div>
  );
};
