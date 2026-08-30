import React, { useEffect, useState } from 'react';
import { useLiveSession } from './hooks/useLiveSession';
import { AIAvatarOrb } from './components/AIAvatarOrb';
import { AudioWaveform } from './components/AudioWaveform';
import { ControlDock } from './components/ControlDock';
import { ToolExecutionHUD } from './components/ToolExecutionHUD';
import { CelebrationEffects } from './components/CelebrationEffects';
import { SettingsModal } from './components/SettingsModal';
import { ApiKeyModal } from './components/ApiKeyModal';
import { ContactsModal } from './components/ContactsModal';
import { VibeAtmosphere } from './components/VibeAtmosphere';
import { VIBE_THEMES } from './utils/themeStyles';
import {
  Sparkles,
  Sliders,
  Radio,
  Flame,
  Volume2,
  AlertTriangle,
  Zap,
  KeyRound,
  BookUser,
  Smartphone,
  Download,
  PhoneCall,
  MessageSquare,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const {
    sessionState,
    errorMessage,
    isMuted,
    personaConfig,
    setPersonaConfig,
    toolCalls,
    activeCelebration,
    clearCelebration,
    inputVolume,
    outputVolume,
    startSession,
    stopSession,
    toggleMute,
    interrupt,
  } = useLiveSession();

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isContactsOpen, setIsContactsOpen] = useState(false);
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(() => {
    // Check if API key is already stored
    const key = localStorage.getItem('gemini_user_api_key');
    return !key;
  });
  const [pwaPrompt, setPwaPrompt] = useState<any>(null);

  const theme = VIBE_THEMES[personaConfig.vibe] || VIBE_THEMES.cyber_neon;

  // Listen for PWA beforeinstallprompt on Android
  useEffect(() => {
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setPwaPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
  }, []);

  const handleInstallPwa = async () => {
    if (pwaPrompt) {
      pwaPrompt.prompt();
      const choice = await pwaPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setPwaPrompt(null);
      }
    } else {
      // Show Android installation instruction toast or alert
      alert('Android Phone में इंस्टॉल करने के लिए:\n1. Chrome ब्राउज़र के तीन डॉट्स (⋮) पर टैप करें\n2. "Add to Home screen" या "Install app" चुनें।');
    }
  };

  const handleSaveApiKey = (newKey: string) => {
    localStorage.setItem('gemini_user_api_key', newKey);
    setPersonaConfig((prev) => ({ ...prev, apiKey: newKey }));
    setIsApiKeyModalOpen(false);
  };

  const handleTogglePower = () => {
    const hasKey = localStorage.getItem('gemini_user_api_key') || personaConfig.apiKey;
    if (!hasKey) {
      setIsApiKeyModalOpen(true);
      return;
    }

    if (sessionState === 'idle' || sessionState === 'error') {
      startSession();
    } else {
      stopSession();
    }
  };

  const handleOrbClick = () => {
    const hasKey = localStorage.getItem('gemini_user_api_key') || personaConfig.apiKey;
    if (!hasKey) {
      setIsApiKeyModalOpen(true);
      return;
    }

    if (sessionState === 'idle' || sessionState === 'error') {
      startSession();
    } else if (sessionState === 'speaking') {
      interrupt();
    }
  };

  const sampleVoicePrompts = [
    '📞 "Rahul ko call lagao"',
    '💬 "WhatsApp me Pooja ko message karo \'Kaha ho?\'"',
    '📱 "YouTube open karo"',
    '🔦 "Flashlight / Torch on karo"',
    '⚡ "Phone ki battery kitni hai check karo"',
  ];

  return (
    <div className="relative flex flex-col justify-between w-full h-screen h-[100dvh] overflow-hidden select-none font-['Plus_Jakarta_Sans',sans-serif]">
      {/* Dynamic Background Atmosphere */}
      <VibeAtmosphere vibe={personaConfig.vibe} />

      {/* Particle & Celebration Engine */}
      <CelebrationEffects
        celebration={activeCelebration}
        onComplete={clearCelebration}
      />

      {/* Holographic Tool Execution HUD */}
      <ToolExecutionHUD
        toolCalls={toolCalls}
        onDismiss={(id) => {
          // dismiss item
        }}
      />

      {/* Top Header Bar */}
      <header className="w-full max-w-4xl mx-auto px-4 pt-4 sm:pt-6 flex items-center justify-between z-20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 glass-panel flex items-center justify-center border-pink-500/30">
            <div
              className={`w-2 h-2 rounded-full transition-all ${
                sessionState !== 'idle'
                  ? 'bg-pink-500 animate-pulse shadow-lg shadow-pink-500/50'
                  : 'bg-white/40'
              }`}
            />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-[0.2em] opacity-50 font-bold flex items-center gap-1">
              <span>{sessionState !== 'idle' ? 'System Live' : 'System Standby'}</span>
              <span className="w-1 h-1 rounded-full bg-pink-400" />
              <span className="text-pink-400">ANDROID AI</span>
            </span>
            <span className="text-sm font-medium tracking-tight text-white flex items-center gap-1.5">
              ROXY.AI <span className="text-[10px] opacity-40 font-mono">// PHONE CONTROLLER</span>
            </span>
          </div>
        </div>

        {/* Header Right Actions / Session Glass Panel */}
        <div className="glass-panel px-3 py-1.5 sm:px-4 sm:py-2 flex items-center gap-2 sm:gap-3 text-xs">
          {/* Quick API Key Button */}
          <button
            onClick={() => setIsApiKeyModalOpen(true)}
            title="Gemini API Key"
            className="flex items-center gap-1 opacity-80 hover:opacity-100 transition-opacity font-mono text-[11px] text-pink-300"
          >
            <KeyRound className="w-3.5 h-3.5 text-pink-400" />
            <span className="hidden sm:inline">API Key</span>
          </button>

          <div className="h-3.5 w-[1px] bg-white/10" />

          {/* Quick Contacts Book */}
          <button
            onClick={() => setIsContactsOpen(true)}
            title="Phone Contacts Book"
            className="flex items-center gap-1 opacity-80 hover:opacity-100 transition-opacity font-mono text-[11px] text-emerald-300"
          >
            <BookUser className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">Contacts</span>
          </button>

          <div className="h-3.5 w-[1px] bg-white/10" />

          {/* Connect / Disconnect button */}
          <button
            onClick={handleTogglePower}
            className="text-[11px] font-semibold tracking-wider uppercase text-white/80 hover:text-pink-400 transition-colors"
          >
            {sessionState !== 'idle' ? 'DISCONNECT' : 'CONNECT'}
          </button>

          <div className="h-3.5 w-[1px] bg-white/10" />

          {/* Settings button */}
          <button
            id="header-settings-btn"
            onClick={() => setIsSettingsOpen(true)}
            className="text-white/60 hover:text-white transition-colors p-1"
            title="Settings"
          >
            <Sliders className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Main Center Stage */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 z-10 my-auto">
        {/* Error notification banner if any */}
        <AnimatePresence>
          {errorMessage && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-4 max-w-sm px-4 py-2 rounded-2xl glass-panel border-rose-500/40 text-rose-200 text-xs flex items-center gap-2 shadow-lg"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
              <span className="truncate">{errorMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Central Reactive Orb */}
        <AIAvatarOrb
          sessionState={sessionState}
          vibe={personaConfig.vibe}
          inputVolume={inputVolume}
          outputVolume={outputVolume}
          isMuted={isMuted}
          onOrbClick={handleOrbClick}
        />

        {/* Dynamic Kinetic Soundwave & Persona Catchphrase */}
        <div className="mt-4 flex flex-col items-center gap-3 w-full">
          <AudioWaveform
            sessionState={sessionState}
            vibe={personaConfig.vibe}
            inputVolume={inputVolume}
            outputVolume={outputVolume}
            isMuted={isMuted}
          />

          <h2 className="text-xl sm:text-2xl font-light tracking-tight italic text-center text-white/80 max-w-md px-4">
            {sessionState === 'speaking'
              ? 'Roxy is speaking...'
              : sessionState === 'listening'
              ? 'Roxy is tuned in. Speak anytime.'
              : '"Ready to control your phone. Call, WhatsApp, or launch any app!"'}
          </h2>
        </div>

        {/* Voice Starter Prompts when Idle */}
        {sessionState === 'idle' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-4 flex flex-wrap justify-center gap-2 max-w-md text-center px-2"
          >
            {sampleVoicePrompts.map((prompt, idx) => (
              <span
                key={idx}
                className="px-3 py-1 rounded-full glass-panel text-[11px] text-white/70 font-light border border-white/10"
              >
                {prompt}
              </span>
            ))}
          </motion.div>
        )}

        {/* 18yo Female Voice & Language Badge */}
        <div className="mt-3 flex items-center gap-1.5 opacity-70">
          <span className="text-[10px] font-mono tracking-wider uppercase px-2.5 py-0.5 rounded-full glass-panel text-pink-300 border border-pink-500/30">
            {personaConfig.voice === 'Aoede'
              ? '🌸 18yo Young Girl Voice (Aoede)'
              : `🌸 Female Voice (${personaConfig.voice})`}{' '}
            • {personaConfig.language === 'odia' ? 'ଓଡ଼ିଆ Active' : personaConfig.language === 'hindi' ? 'हिन्दी Active' : 'Odia & Hindi Fluent'}
          </span>
        </div>
      </main>

      {/* Floating Control Dock & Bottom Technical Tagline */}
      <footer className="z-20 w-full flex flex-col items-center">
        <ControlDock
          sessionState={sessionState}
          vibe={personaConfig.vibe}
          isMuted={isMuted}
          onTogglePower={handleTogglePower}
          onToggleMute={toggleMute}
          onInterrupt={interrupt}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />
        <div className="pb-2 text-[10px] opacity-35 uppercase tracking-[0.4em] font-mono select-none flex items-center gap-2">
          <span>Android Phone Voice Engine</span>
          <span>//</span>
          <span>16kHz PCM</span>
        </div>
      </footer>

      {/* Mandatory API Key Modal (Prompts first on open or when clicked) */}
      <AnimatePresence>
        {isApiKeyModalOpen && (
          <ApiKeyModal
            isOpen={isApiKeyModalOpen}
            currentKey={localStorage.getItem('gemini_user_api_key') || personaConfig.apiKey || ''}
            onSaveApiKey={handleSaveApiKey}
            onClose={() => setIsApiKeyModalOpen(false)}
            canDismiss={Boolean(localStorage.getItem('gemini_user_api_key') || personaConfig.apiKey)}
          />
        )}
      </AnimatePresence>

      {/* Phone Contacts Management Modal */}
      <AnimatePresence>
        {isContactsOpen && (
          <ContactsModal
            isOpen={isContactsOpen}
            onClose={() => setIsContactsOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Settings Modal */}
      <AnimatePresence>
        {isSettingsOpen && (
          <SettingsModal
            isOpen={isSettingsOpen}
            onClose={() => setIsSettingsOpen(false)}
            config={personaConfig}
            onChangeConfig={setPersonaConfig}
            onOpenApiKeyModal={() => setIsApiKeyModalOpen(true)}
            onOpenContactsModal={() => setIsContactsOpen(true)}
            onInstallPwa={handleInstallPwa}
            canInstallPwa={true}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
